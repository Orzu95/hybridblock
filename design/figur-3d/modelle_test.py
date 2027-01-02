import torch
def pipe_test():
    from triposg.pipelines.pipeline_triposg import TripoSGPipeline
    from triposg.models.autoencoders import TripoSGVAEModel
    from triposg.models.transformers import TripoSGDiTModel
    from triposg.schedulers import RectifiedFlowScheduler
    from transformers import BitImageProcessor, Dinov2Model, Dinov2Config
    return TripoSGPipeline(TripoSGVAEModel(width_encoder=64, width_decoder=64, num_layers_encoder=1, num_layers_decoder=2).eval(),
        TripoSGDiTModel(num_attention_heads=4, width=128, num_layers=3, cross_attention_dim=64).eval(), RectifiedFlowScheduler(),
        Dinov2Model(Dinov2Config(hidden_size=64, num_hidden_layers=1, num_attention_heads=4)).eval(), BitImageProcessor())
