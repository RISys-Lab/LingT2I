# Image Generation

How to generate images for both LingT2I tasks. Install the requirements in the [README](../README.md#-getting-started) first.

## Content Generation

Set up a YAML file in **configs/**:

```yaml
name: "lingt2i-content"
dataset_name: "RISys-Lab/LingT2I"
split: "content_generation"
start_idx: 0
end_idx: 30000
output_dir: "outputs/content_generation"

generation:
  models: ["zimage"]
```

Run the shared content-generation pipeline:

```bash
python -m lingt2i.generation.content \
  --config configs/content_generation.yaml
```

For the multilingual FLUX adapter:

```bash
python -m lingt2i.generation.pea
```

## Text Rendering Generation

Prompt-only text-rendering models:

```bash
python -m lingt2i.generation.flux --start_idx 0 --end_idx 10
python -m lingt2i.generation.qwen --start_idx 0 --end_idx 10
python -m lingt2i.generation.seedream --start_idx 0 --end_idx 10
python -m lingt2i.generation.nano --start_idx 0 --end_idx 10
python -m lingt2i.generation.imagen4 --start_idx 0 --end_idx 10
```

Placement-aware text-rendering models:

```bash
python -m lingt2i.generation.anytext --max_samples 10
python -m lingt2i.generation.anytext2
python -m lingt2i.generation.easytext --max_samples 10
```

AnyText, AnyText2, and EasyText implementations are kept under
**lingt2i/third_party/**, while benchmark entry points remain under
**lingt2i/generation/**.
