"""Rechnet aus den Ansichten der Athletenfigur ein 3D-Netz mit TripoSG (MIT) auf dem Prozessor.
Ohne RMBG (Hintergrund wird selbst freigestellt) und ohne FlashVDM-Decoder (Lizenz gilt nicht in der EU).
Aufruf: python figur.py <name> <bilder,komma> <seed> <tokens> <schritte> <aus-ordner> [test]"""
import sys, os, time, types
import numpy as np, torch, cv2
from PIL import Image
T0 = time.time()
def log(*a): print(f'[{time.time()-T0:7.0f}s]', *a, flush=True)

def maske(pfad):
    b = cv2.imread(pfad); h, w = b.shape[:2]
    g = cv2.GaussianBlur(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), (3, 3), 0)
    bg = np.median(np.r_[g[:20].ravel(), g[-20:].ravel()])
    hell = (g > bg - 14).astype(np.uint8)
    n, lab = cv2.connectedComponents(hell, connectivity=4)
    rand = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fig = (~np.isin(lab, list(rand))).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fig, connectivity=4)
    return b[:, :, ::-1], (lab == 1 + np.argmax(st[1:, 4])).astype(np.float32)

def bild(pfad):
    b, m = maske(pfad)
    a = cv2.GaussianBlur(m, (3, 3), 0)[..., None]
    c = b * a + 255 * (1 - a)
    ys, xs = np.where(m > 0); c = c[ys.min():ys.max()+1, xs.min():xs.max()+1]
    h, w = c.shape[:2]; s = int(max(h, w) * 1.2)
    q = np.full((s, s, 3), 255.0); y, x = (s-h)//2, (s-w)//2
    q[y:y+h, x:x+w] = c
    return Image.fromarray(q.astype(np.uint8))

@torch.no_grad()
def netz(vae, z, stufen=(128, 256, 512), R=1.005):
    """Nur nahe der Oberfläche verfeinern, sonst rechnet der Prozessor stundenlang."""
    from scipy.ndimage import zoom, binary_dilation
    from skimage.measure import marching_cubes
    h = vae.post_quant(z)
    for bl in vae.decoder.blocks[:-1]: h = bl(h)
    d = vae.decoder
    def f(p):
        o = []
        for q in torch.from_numpy(p).float().split(20000):
            q = d.proj_query(vae.embedder(q[None]))
            o.append(-d.proj_out(d.norm_out(d.blocks[-1](q, encoder_hidden_states=h)))[0, :, 0])
        return torch.cat(o).numpy()
    n = stufen[0]; ax = np.linspace(-R, R, n+1, dtype=np.float32)
    v = f(np.stack(np.meshgrid(ax, ax, ax, indexing='ij'), -1).reshape(-1, 3)).reshape((n+1,)*3).astype(np.float32)
    log('grob', n, 'min/max', v.min(), v.max(), 'innen', (v > 0).sum())
    for n2 in stufen[1:]:
        s = v > 0; k = np.zeros_like(s); diffs = []
        for a in range(3):
            A = [slice(None)]*3; B = [slice(None)]*3; A[a] = slice(1, None); B[a] = slice(None, -1); A, B = tuple(A), tuple(B)
            w = s[A] != s[B]; k[A] |= w; k[B] |= w; diffs.append(np.abs(v[A]-v[B])[w])
        g = np.median(np.concatenate(diffs)) if k.any() else 1.0
        k = binary_dilation(k, iterations=2) | (np.abs(v) < 1.5*g)
        k2 = np.zeros((n2+1,)*3, bool); i = np.argwhere(k)*2
        for o in np.ndindex(3, 3, 3):
            j = np.clip(i + np.array(o) - 1, 0, n2); k2[j[:, 0], j[:, 1], j[:, 2]] = True
        v2 = zoom(v, (n2+1)/(v.shape[0]), order=1, grid_mode=False).astype(np.float32)
        i = np.argwhere(k2); log('Stufe', n2, 'Punkte', len(i))
        v2[k2] = f((i/n2*2*R - R).astype(np.float32)); v = v2
    vv, ff, _, _ = marching_cubes(v, 0)
    return vv/stufen[-1]*2*R - R, ff

def main():
    name, bilder, seed, tok, steps, aus = sys.argv[1:7]; test = len(sys.argv) > 7
    seed, tok, steps = int(seed), int(tok), int(steps); os.makedirs(aus, exist_ok=True)
    import trimesh, fast_simplification
    hier = os.path.dirname(os.path.abspath(__file__))
    ims = [bild(f'{hier}/{b}.png') for b in bilder.split(',')]
    for b, i in zip(bilder.split(','), ims): i.save(f'{aus}/{name}_ein_{b}.png')
    from triposg.pipelines.pipeline_triposg import TripoSGPipeline
    if test:
        from modelle_test import pipe_test; pipe = pipe_test()
    else:
        from huggingface_hub import snapshot_download
        pipe = TripoSGPipeline.from_pretrained(snapshot_download('VAST-AI/TripoSG'), torch_dtype=torch.float32)
    log('Modell geladen', torch.get_num_threads(), 'Kerne')
    with torch.no_grad():
        conds = [pipe.encode_image(i, 'cpu', 1) for i in ims]
        cond = torch.cat([conds[0][1]] + [c[0] for c in conds]); pipe.image_encoder_dinov2 = None
        lat = torch.randn((1, tok, pipe.transformer.config.in_channels), generator=torch.Generator().manual_seed(seed))
        netz(pipe.vae, lat, (16, 32)) if lat is not None and test else None
        log('Decoder-Probe'); pipe.vae.decoder  # Schnittstelle früh prüfen, bevor lange gerechnet wird
        try: netz(pipe.vae, lat, (32, 64))
        except (ValueError, RuntimeError) as e: log('Probe ohne Oberfläche:', e)
        pipe.scheduler.set_timesteps(steps, device='cpu')
        for i, t in enumerate(pipe.scheduler.timesteps):
            k = cond.shape[0]
            p = torch.cat([pipe.transformer(lat, t.expand(1), encoder_hidden_states=cond[j:j+1], return_dict=False)[0] for j in range(k)])
            p = p[:1] + 7.0*(p[1:].mean(0, keepdim=True) - p[:1])
            lat = pipe.scheduler.step(p, t, lat, return_dict=False)[0]
            if i % 5 == 0 or i == steps-1: log('Schritt', i+1, '/', steps); torch.save(lat.half(), f'{aus}/{name}_lat.pt')
    v, f = netz(pipe.vae, lat, (32, 64, 128) if test else (128, 256, 512))
    log('Netz', len(v), len(f))
    if len(f) > 400000: v, f = fast_simplification.simplify(v.astype(np.float32), f, target_count=400000)
    m = trimesh.Trimesh(v, f, process=True); m.export(f'{aus}/{name}.ply'); log('fertig', m.is_watertight, m.extents)
if __name__ == '__main__': main()
