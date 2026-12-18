<div align="center">

<img src="website/assets/favicon.svg" alt="LingT2I" width="90">

<h1>LingT2I</h1>

<h3>On the Limitations of Cross-Lingual Consistency in Multilingual Text-to-Image Generation</h3>

<p>
  <img src="https://img.shields.io/badge/Venue-ACM%20MM%202026-4B5FC1?style=flat-square" alt="Venue: ACM MM 2026">
  <a href="https://arxiv.org/abs/2608.11002"><img src="https://img.shields.io/badge/Paper-arXiv-B31B1B?style=flat-square&logo=arxiv&logoColor=white" alt="Paper: arXiv"></a>
  <a href="https://risys-lab.github.io/LingT2I/"><img src="https://img.shields.io/badge/Project-Page-2E8B57?style=flat-square&logo=googlechrome&logoColor=white" alt="Project: Page"></a>
  <a href="https://huggingface.co/datasets/RISys-Lab/LingT2I"><img src="https://img.shields.io/badge/Datasets-Hugging%20Face-E08A00?style=flat-square&logo=huggingface&logoColor=white" alt="Datasets: Hugging Face"></a>
  <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/"><img src="https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-6E7781?style=flat-square" alt="License: CC BY-NC-SA 4.0"></a>
</p>

<p><img src="website/assets/divider.svg" alt="" width="100%" height="3"></p>

<p>Sicheng Zhang<sup>1</sup>, Zhonghao Yan<sup>2</sup>, Binzhu Xie<sup>3</sup>, Shi Qiu<sup>3</sup>, Muzammal Naseer<sup>1,4,*</sup>, Naveed Akhtar<sup>5</sup>, Mubarak Shah<sup>6</sup></p>

<p><sub><sup>1</sup> Khalifa University &nbsp; <sup>2</sup> Queen Mary University of London &nbsp; <sup>3</sup> The Chinese University of Hong Kong<br><sup>4</sup> University of Western Australia &nbsp; <sup>5</sup> University of Melbourne &nbsp; <sup>6</sup> University of Central Florida &nbsp; <sup>*</sup> Corresponding author</sub></p>

<p>
  <a href="#-news">News</a> &nbsp;•&nbsp;
  <a href="#-overview">Overview</a> &nbsp;•&nbsp;
  <a href="#-data">Data</a> &nbsp;•&nbsp;
  <a href="#-getting-started">Getting&nbsp;Started</a> &nbsp;•&nbsp;
  <a href="#-evaluation">Evaluation</a> &nbsp;•&nbsp;
  <a href="#-repository-structure">Repository&nbsp;Structure</a> &nbsp;•&nbsp;
  <a href="#-acknowledgements">Acknowledgements</a> &nbsp;•&nbsp;
  <a href="#-citation">Citation</a> &nbsp;•&nbsp;
  <a href="#-license">License</a>
</p>

<p><img src="website/assets/divider.svg" alt="" width="100%" height="3"></p>

</div>

## 📰 News

- **2026-08-11:** The LingT2I paper is available on [arXiv](https://arxiv.org/abs/2608.11002).

## 🔍 Overview

**LingT2I** is a benchmark covering 10 widely used languages with 33K prompts, designed to evaluate cross-lingual effects in both content generation and text rendering. Building on this benchmark, we conduct a comprehensive cross-lingual analysis, uncovering linguistic inequality and language-dependent trade-offs across evaluation dimensions.

## 📂 Data

Load from [🤗 Hugging Face](https://huggingface.co/datasets/RISys-Lab/LingT2I).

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

## 🚀 Getting Started

### Installation

```bash
conda create -n lingt2i python=3.10 -y
conda activate lingt2i
conda install pytorch torchvision torchaudio pytorch-cuda=12.1 -c pytorch -c nvidia
pip install -r requirements.txt
```

For VLM-based evaluation, deploy an OpenAI-compatible endpoint with vLLM:

```bash
pip install accelerate
pip install 'vllm>=0.7.2'

vllm serve Qwen/Qwen2.5-VL-7B-Instruct \
  --port 8000 \
  --device cuda \
  --host 0.0.0.0 \
  --dtype bfloat16 \
  --limit-mm-per-prompt image=5,video=5
```

### Content Generation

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

### Text Rendering Generation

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

## 🧪 Evaluation

### Content Evaluation

Use MetaCLIP2 to evaluate multilingual content alignment:

```bash
python -m lingt2i.evaluation.metaclip2_score \
  --image_folder outputs/content_generation/zimage \
  --dataset_name RISys-Lab/LingT2I \
  --split content_generation \
  --out_csv results/metaclip2_zimage.csv
```

### Text Rendering Evaluation

Run OCR and text-rendering metrics:

```bash
python -m lingt2i.evaluation.ocr \
  --model_path outputs/text_rendering/EasyText \
  --dataset_name RISys-Lab/LingT2I \
  --split text_rendering \
  --ocr_mode gemini \
  --use_position \
  --output_file results.json
```

The OCR output contains:

- Character-level normalized edit distance.
- Token-level normalized edit distance.
- Exact sentence accuracy.
- Word accuracy.
- A combined average score.

Additional evaluation modules include:

- **demographic_bias.py** for demographic representation.
- **cultural_bias.py** for culture-specific elements and bias.
- **nsfw.py** for multilingual safety.
- **trig_score.py** for multilingual TRIG dimension scoring.
- **summary.py** for compact per-language OCR summaries.

## 📁 Repository Structure

- **configs/**: experiment and model-path configuration.
- **lingt2i/data.py**: Hugging Face and legacy JSON data loaders.
- **lingt2i/generation/**: content-generation and text-rendering entry points.
- **lingt2i/evaluation/**: content, OCR, bias, cultural, and safety evaluation.
- **lingt2i/models/**: the copied text-to-image model layer shared with TRIG.
- **lingt2i/analysis/**: dataset and result analysis helpers.
- **lingt2i/tools/**: data-preparation and X2I projection utilities.
- **lingt2i/third_party/**: AnyText, AnyText2, and EasyText implementations.
- **assets/fonts/**: multilingual font resources.

## 🙏 Acknowledgements

Many thanks to the great works in multilingual image generation, including
[FLUX](https://huggingface.co/black-forest-labs/FLUX.1-dev),
[Qwen-Image](https://huggingface.co/Qwen/Qwen-Image),
[AnyText](https://github.com/tyxsspa/AnyText),
[AnyText2](https://github.com/tyxsspa/AnyText2), and
[EasyText](https://github.com/songyiren725/EasyText).

## 📝 Citation

If you find LingT2I useful in your research, please consider citing our paper:

```bibtex
@misc{zhang2026limitationscrosslingualconsistencymultilingual,
      title={On the Limitations of Cross-Lingual Consistency in Multilingual Text-to-image Generation}, 
      author={Sicheng Zhang and Zhonghao Yan and Binzhu Xie and Shi Qiu and Muzammal Naseer and Naveed Akhtar and Mubarak Shah},
      year={2026},
      eprint={2608.11002},
      archivePrefix={arXiv},
      primaryClass={cs.CL},
      url={https://arxiv.org/abs/2608.11002}, 
}
```

## 📜 License

This work is licensed under a [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-nc-sa/4.0/).

---

<p align="center">
  <a href="https://github.com/RISys-Lab"><img src="https://github.com/RISys-Lab.png?size=200" alt="RISys-Lab" width="40"></a><br>
  <sub>Developed at <a href="https://github.com/RISys-Lab"><b>Robust Intelligent Systems Lab (RISys-Lab)</b></a>, Khalifa University</sub>
</p>
