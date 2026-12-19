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
  <a href="#-acknowledgements">Acknowledgements</a> &nbsp;•&nbsp;
  <a href="#-citation">Citation</a> &nbsp;•&nbsp;
  <a href="#-license">License</a>
</p>

<p><img src="website/assets/divider.svg" alt="" width="100%" height="3"></p>

</div>

## 📰 News

- **2026-12-18:** The [project page](https://risys-lab.github.io/LingT2I/) is online.
- **2026-08-11:** The LingT2I paper is available on [arXiv](https://arxiv.org/abs/2608.11002).
- **2026-07-11:** Released the LingT2I code and [dataset](#-data).

## 🔍 Overview

LingT2I tests how well text-to-image models work across languages, with **33K prompts** in **10 widely used languages**. It covers two tasks: creating the right content and rendering text correctly inside the image.

### Start Here

| I want to… | Go to |
| --- | --- |
| Load the benchmark | [Data](#-data) |
| Generate images with a model | [Generation guide](docs/generation.md) |
| Score generated images | [Evaluation guide](docs/evaluation.md) |
| Look up the data fields or code layout | [Reference](docs/reference.md) |

## 📂 Data

The dataset is on Hugging Face: [LingT2I](https://huggingface.co/datasets/RISys-Lab/LingT2I).

| Split | What it tests |
| --- | --- |
| `content_generation` | Whether the image matches the prompt in every language |
| `text_rendering` | Whether text in each language is drawn correctly and in the right place |

```python
from datasets import load_dataset

dataset = load_dataset("RISys-Lab/LingT2I", split="content_generation")
print(dataset[0]["lang"], dataset[0]["prompt"])
```

## 🚀 Getting Started

```bash
conda create -n lingt2i python=3.10 -y
conda activate lingt2i
conda install pytorch torchvision torchaudio pytorch-cuda=12.1 -c pytorch -c nvidia
pip install -r requirements.txt
```

Generate images for the content task:

```bash
python -m lingt2i.generation.content --config configs/content_generation.yaml
```

See the [generation guide](docs/generation.md) for other models and the text-rendering task.

## 🧪 Evaluation

Score the generated images with MetaCLIP2:

```bash
python -m lingt2i.evaluation.metaclip2_score \
  --image_folder outputs/content_generation/zimage \
  --dataset_name RISys-Lab/LingT2I \
  --split content_generation \
  --out_csv results/metaclip2_zimage.csv
```

See the [evaluation guide](docs/evaluation.md) for text rendering, bias, culture and safety.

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
@inproceedings{zhang2026lingt2i,
  title     = {On the Limitations of Cross-Lingual Consistency in Multilingual Text-to-image Generation},
  author    = {Zhang, Sicheng and Yan, Zhonghao and Xie, Binzhu and Qiu, Shi and Naseer, Muzammal and Akhtar, Naveed and Shah, Mubarak},
  booktitle = {Proceedings of the 34th ACM International Conference on Multimedia},
  pages     = {14751--14760},
  year      = {2026},
  doi       = {10.1145/3767308.3835058}
}
```

## 📜 License

This work is licensed under a [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-nc-sa/4.0/).

---

<p align="center">
  <a href="https://github.com/RISys-Lab"><img src="https://github.com/RISys-Lab.png?size=200" alt="RISys-Lab" width="40"></a><br>
  <sub>Developed at <a href="https://github.com/RISys-Lab"><b>Robust Intelligent Systems Lab (RISys-Lab)</b></a>, Khalifa University</sub>
</p>
