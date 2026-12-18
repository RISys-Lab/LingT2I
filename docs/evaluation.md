# Evaluation

How to score generated images.

## Content Evaluation

Use MetaCLIP2 to evaluate multilingual content alignment:

```bash
python -m lingt2i.evaluation.metaclip2_score \
  --image_folder outputs/content_generation/zimage \
  --dataset_name RISys-Lab/LingT2I \
  --split content_generation \
  --out_csv results/metaclip2_zimage.csv
```

## Text Rendering Evaluation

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

## VLM-Based Evaluation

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
