# Reference

## Dataset

> [!NOTE]
> Legacy JSON is still supported for reproducing earlier experiments. Parquet
> splits from Hugging Face are the default data source.

```python
from datasets import load_dataset

ds_cg = load_dataset(
    "RISys-Lab/LingT2I",
    split="content_generation",
)
ds_tr = load_dataset(
    "RISys-Lab/LingT2I",
    split="text_rendering",
)

sample_cg = ds_cg[0]
sample_tr = ds_tr[0]

print(sample_cg["prompt"])
print(sample_cg["dimension"], sample_cg["lang"])

print(sample_tr["prompt"])
print(sample_tr["render_text"])
print(sample_tr["condition_image"])
```

The benchmark contains two tasks:

- **content_generation** evaluates cross-lingual consistency for multilingual
  text-to-image prompts.
- **text_rendering** evaluates multilingual rendering with render text, layout
  metadata, and an embedded condition image.

Content-generation scoring uses
**lingt2i/evaluation/metaclip2_score.py**. Text-rendering evaluation uses
**lingt2i/evaluation/ocr.py**.

## Repository Structure

- **configs/**: experiment and model-path configuration.
- **lingt2i/data.py**: Hugging Face and legacy JSON data loaders.
- **lingt2i/generation/**: content-generation and text-rendering entry points.
- **lingt2i/evaluation/**: content, OCR, bias, cultural, and safety evaluation.
- **lingt2i/models/**: the copied text-to-image model layer shared with TRIG.
- **lingt2i/analysis/**: dataset and result analysis helpers.
- **lingt2i/tools/**: data-preparation and X2I projection utilities.
- **lingt2i/third_party/**: AnyText, AnyText2, and EasyText implementations.
- **assets/fonts/**: multilingual font resources.
