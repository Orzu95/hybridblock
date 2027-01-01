import bpy,sys,os,numpy as np,math
from mathutils import Vector,Matrix
import rig
from rig import n_
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.threads_mode='AUTO'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.0045,.0045,.0055,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
def mat(n,c,r=.5,m=0.,e=None,es=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*e,1);b.inputs['Emission Strength'].default_value=es
    return M
STEEL=mat('steel',(.42,.43,.46),.32,.85);DARK=mat('dark',(.045,.046,.052),.5,.1);FRAME=mat('frame',(.12,.122,.135),.45,.35);PAD=mat('pad',(.028,.028,.032),.62);BAND=mat('band',(.55,.53,.50),.5);FLOOR=mat('floor',(.016,.016,.018),.95);FLOOR.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.08;SHOE=mat('shoe',(.022,.022,.026),.5);ROPE=mat('rope',(.30,.29,.28),.7);WALL=mat('wall',(.05,.05,.056),.8)
B=bpy.data.materials.new('body');B.use_nodes=True;nt=B.node_tree;bs=nt.nodes['Principled BSDF']
at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='mus';sh=nt.nodes.new('ShaderNodeAttribute');sh.attribute_name='shorts'
mx1=nt.nodes.new('ShaderNodeMix');mx1.data_type='RGBA';mx1.inputs['A'].default_value=(.155,.152,.155,1);mx1.inputs['B'].default_value=(.030,.030,.034,1);nt.links.new(sh.outputs['Fac'],mx1.inputs['Factor'])
mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(mx1.outputs['Result'],mx.inputs['A']);mx.inputs['B'].default_value=(1.,.115,.004,1);nt.links.new(at.outputs['Fac'],mx.inputs['Factor'])
nt.links.new(mx.outputs['Result'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.46
bs.inputs['Emission Color'].default_value=(1.,.10,.002,1);mm=nt.nodes.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=.30;nt.links.new(at.outputs['Fac'],mm.inputs[0]);nt.links.new(mm.outputs[0],bs.inputs['Emission Strength'])
tmp=[]
def link(o,m):
    bpy.context.collection.objects.link(o);o.data.materials.append(m);tmp.append(o);return o
PTS=[]
def note(*p):
    for q in p: PTS.append(np.asarray(q,float))
def cyl(a,b,r,m=STEEL,r2=None,seg=40):
    a=np.asarray(a,float);b=np.asarray(b,float);L=np.linalg.norm(b-a)
    if L<1e-5: return
    import bmesh
    me=bpy.data.meshes.new('c');bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=L);bm.to_mesh(me);bm.free()
    o=bpy.data.objects.new('c',me);o.matrix_world=Matrix.Translation((a+b)/2)@Vector(b-a).to_track_quat('Z','Y').to_matrix().to_4x4();link(o,m)
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    if r>.012:
        md=o.modifiers.new('b','BEVEL');md.width=min(.008,r*.2,L*.3);md.segments=2;md.limit_method='ANGLE'
    d=n_(b-a);k=rig.fr(d,[0,0,1] if abs(d[2])<.9 else [1,0,0])
    for c in(a,b):
        for s in(1,-1): note(c+k[:,1]*r*s,c+k[:,2]*r*s)
    return o
def box(c,size,m=DARK,R=None,bev=.012,nt_=True):
    me=bpy.data.meshes.new('q');s=np.array(size)/2;v=[(x*s[0],y*s[1],z*s[2]) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=bpy.data.objects.new('q',me)
    R=np.eye(3) if R is None else np.asarray(R);M=Matrix([[*R[i],c[i]] for i in range(3)]+[[0,0,0,1]]);o.matrix_world=M;link(o,m)
    if bev: md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=3
    if nt_: note(*[np.asarray(c)+R@np.array(q) for q in v])
    return o
def ball(c,r,m=DARK,sc_=(1,1,1),R=None):
    import bmesh
    me=bpy.data.meshes.new('s');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r);bm.to_mesh(me);bm.free()
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new('s',me);R=np.eye(3) if R is None else R;M=R@np.diag(sc_);o.matrix_world=Matrix([[*M[i],c[i]] for i in range(3)]+[[0,0,0,1]]);link(o,m)
    for a in np.eye(3): note(np.asarray(c)+M@a*r,np.asarray(c)-M@a*r)
    return o
def tube(pts,r,m=BAND,cyc=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc;o=bpy.data.objects.new('t',cu);link(o,m);note(*pts);return o
def ring(c,ax,R_,r,m=STEEL):
    k=rig.fr(ax,[0,0,1] if abs(n_(ax)[2])<.9 else [1,0,0]);tube([np.asarray(c)+R_*(np.cos(t)*k[:,1]+np.sin(t)*k[:,2]) for t in np.linspace(0,2*np.pi,48,endpoint=False)],r,m,True)
# --- Geräte
def barbell(c,ax=(0,1,0),L=2.0,pl=.225,pw=.05,n=1,both=True,r=.0145):
    c=np.asarray(c,float);a=n_(ax);cyl(c-a*L/2,c+a*L/2,r)
    for s in((1,-1) if both else (1,)):
        cyl(c+a*s*(L/2-.34),c+a*s*(L/2),.024);p=L/2-.32
        cyl(c+a*s*p,c+a*s*(p+pw*n),pl,DARK);cyl(c+a*s*(p-.003),c+a*s*(p+pw*n+.003),pl*.30,STEEL);ring(c+a*s*(p+pw*n),a,pl*.86,.006,FRAME)
def dumbbell(c,ax=(1,0,0),L=.30,r=.062):
    c=np.asarray(c,float);a=n_(ax);cyl(c-a*L/2,c+a*L/2,.015)
    for s in(1,-1): cyl(c+a*s*.065,c+a*s*(L/2),r,DARK,seg=8 if 0 else 40);cyl(c+a*s*(L/2-.001),c+a*s*(L/2+.006),r*.55,STEEL)
def kettlebell(c,down=(0,0,-1),ax=(0,1,0),r=.098):
    c=np.asarray(c,float);d=n_(down);a=n_(np.asarray(ax,float)-d*(np.asarray(ax,float)@d));b=c+d*(.055+r)
    ball(b,r,DARK);h=.052;w=.062
    tube([b-d*r*.72+a*w*1.15,c+a*w+d*.02,c+a*w*.72-d*.004,c-a*w*.72-d*.004,c-a*w+d*.02,b-d*r*.72-a*w*1.15],.0165,STEEL)
def plate(c,ax,r=.2,w=.045): c=np.asarray(c,float);a=n_(ax);cyl(c-a*w/2,c+a*w/2,r,DARK);cyl(c-a*(w/2+.003),c+a*(w/2+.003),r*.28,STEEL);ring(c+a*w/2,a,r*.85,.006,FRAME);ring(c-a*w/2,a,r*.85,.006,FRAME)
def bench(x0,x1,z=.44,y=0,w=.28,ang=0,legs=True):
    c=np.array([(x0+x1)/2,y,z-.045]);box(c,(abs(x1-x0),w,.085),PAD,bev=.025)
    if legs:
        for x in(min(x0,x1)+.14,max(x0,x1)-.14): cyl((x,y,.03),(x,y,z-.09),.025,FRAME);cyl((x,y-.24,.025),(x,y+.24,.025),.025,FRAME)
        cyl((min(x0,x1)+.14,y,.10),(max(x0,x1)-.14,y,.10),.02,FRAME)
def pad(a,b,w=.28,t=.085,off=0,m=PAD):
    """Polster von a nach b (Oberkante), Breite in y"""
    a=np.asarray(a,float);b=np.asarray(b,float);u=n_(b-a);yv=np.array([0,1.,0]);n=n_(np.cross(u,yv));n=n if n[2]>0 or abs(n[2])<1e-6 else -n;R=np.stack([u,yv,np.cross(u,yv)],1);box((a+b)/2-n*t/2,(np.linalg.norm(b-a),w,t),m,R,.025)
def plybox(x0,x1,h,y=0,w=.6): box(((x0+x1)/2,y,h/2),(abs(x1-x0),w,h),FRAME,bev=.01)
def cablestack(x,y=0,h=2.15,zc=.3,hy=0):
    for dy in(-.16,.16): cyl((x,y+dy,0),(x,y+dy,h),.022,FRAME)
    cyl((x,y-.18,h),(x,y+.18,h),.026,FRAME);box((x,y,.03),(.42,.5,.05),FRAME);
    for i in range(7): box((x,y,.16+i*.055),(.11,.24,.046),DARK,bev=.005)
    cyl((x,y,.5),(x,y,h),.008,STEEL);cyl((x,y-.02,zc),(x,y+.02,zc),.045,STEEL)
def cable(a,b,r=.0055): cyl(a,b,r,ROPE,seg=12)
def floorplane():
    o=box((0,0,-.03),(60,60,.06),FLOOR,bev=0,nt_=False);return o
def figure(mus,**kw):
    Q,o=rig.pose(**kw);me=bpy.data.meshes.new('b');me.from_pydata(Q.tolist(),[],rig.F);ob=bpy.data.objects.new('b',me);link(ob,B)
    for p in me.polygons: p.use_smooth=True
    m=np.zeros(rig.nb)
    for k,v in mus.items():
        if k in rig.MU: m=np.maximum(m,rig.MU[k]*(1. if v>=.75 else .55 if v>=.5 else .0))
    for n,a in(('mus',m),('shorts',rig.shorts)): at=me.attributes.new(n,'FLOAT','POINT');at.data.foreach_set('value',a.astype(np.float32))
    md=ob.modifiers.new('cs','CORRECTIVE_SMOOTH') if 0 else None
    s=ob.modifiers.new('s','SUBSURF');s.levels=1;s.render_levels=1
    import bmesh
    for q in('.L','.R'):
        P=o['foot'+q];c=P.mean(0);P=c+(P-c)*1.05;bm=bmesh.new();vs=[bm.verts.new(p) for p in P];r=bmesh.ops.convex_hull(bm,input=vs);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
        me2=bpy.data.meshes.new('sh');bm.to_mesh(me2);bm.free();so=bpy.data.objects.new('sh',me2);link(so,SHOE)
        rm=so.modifiers.new('r','REMESH');rm.mode='VOXEL';rm.voxel_size=.006;rm.use_smooth_shade=True;sm=so.modifiers.new('m','SMOOTH');sm.iterations=14;sm.factor=.6
    note(*Q[::25]);return o
def light(p,t,size,e,c=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=c;o=bpy.data.objects.new('l',l);o.matrix_world=Matrix.Translation(Vector(p))@Vector(np.asarray(t)-np.asarray(p)).to_track_quat('-Z','Y').to_matrix().to_4x4();bpy.context.collection.objects.link(o);tmp.append(o)
def clear():
    for o in tmp:
        d=o.data;bpy.data.objects.remove(o,do_unlink=True)
        try:
            {'MESH':bpy.data.meshes,'CURVE':bpy.data.curves}.get(getattr(d,'id_type',''),None)
            if isinstance(d,bpy.types.Mesh): bpy.data.meshes.remove(d)
            elif isinstance(d,bpy.types.Curve): bpy.data.curves.remove(d)
            elif isinstance(d,bpy.types.Light): bpy.data.lights.remove(d)
        except Exception as e: pass
    tmp.clear();PTS.clear()
cam=bpy.data.cameras.new('cam');co=bpy.data.objects.new('cam',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.type='PERSP';cam.lens=90;cam.sensor_width=36
def view(pts,az,el=9,margin=1.07,minw=1.2):
    a=math.radians(az);e=math.radians(el);d=np.array([math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)])
    r=n_(np.cross([0,0,1],d));u=np.cross(d,r);P=np.array(pts);f=90/36;X=P@r;Y=P@u;Z=P@d;cx=(X.min()+X.max())/2;cy=(Y.min()+Y.max())/2;dist=5.
    for _ in range(25):
        q=1/(dist+Z.mean()-Z);sx=(X-cx)*q*f;sy=(Y-cy)*q*f;cx+=(sx.max()+sx.min())/2*dist/f;cy+=(sy.max()+sy.min())/2*dist/f
        m=max(sx.max()-sx.min(),sy.max()-sy.min())*margin;dist*=m
    dist=max(dist,minw*f);wd=dist/f;c=r*cx+u*cy+d*Z.mean()
    co.matrix_world=Matrix.Translation(Vector(c+d*dist))@Vector(-d).to_track_quat('-Z','Y').to_matrix().to_4x4()
    return c,d,r,u,wd
def lights(c,d,r,u,wd):
    k=wd*wd
    light(c+d*1.1*wd-r*1.3*wd+np.array([0,0,1.5*wd]),c,wd*1.1,70*k,(1,.97,.94))      # Hauptlicht
    light(c+d*1.6*wd+r*1.4*wd+np.array([0,0,.2*wd]),c,wd*1.6,9*k,(.85,.9,1))         # Aufhellung
    light(c-d*1.3*wd+r*1.0*wd+np.array([0,0,1.0*wd]),c,wd*.7,95*k,(1,.60,.34))       # Gegenlicht warm
    light(c-d*1.2*wd-r*1.2*wd+np.array([0,0,.8*wd]),c,wd*.6,45*k,(1,.80,.65))
def render(path,size=512,samples=40):
    sc.render.resolution_x=sc.render.resolution_y=size;sc.render.resolution_percentage=100;sc.cycles.samples=samples;sc.render.filepath=path;sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
