---
title: "How I benchmarked name redaction in German text: models, data, scoring and detailed results"
description: "The method and detailed results behind my German name redaction benchmark: which 14 models and five datasets I used, how I scored a name as leaked, the full tables, what tuning one model bought, and where the numbers stop being reliable."
image: /images/german-name-redaction-benchmark/benchmark-workbench-cover.jpg
alt: "Retro illustration of a person at a workbench checking paper strips from a row of fourteen small machines against an answer sheet, with a checklist, a sealed envelope and a stack of index cards beside them"
postDate: 2026-12-07
topic: applied-ai
series: "German name redaction benchmark"
seriesPart: 2
seriesLabel: "Method and detailed results"
published: true
seo:
  title: "German name redaction benchmark: method, datasets, metrics and tuning"
tags:
  - applied ai
  - privacy
  - pii
  - ner
  - benchmark
---

The method matters as much as the numbers. A benchmark where the author chooses the setup after seeing the test results recommends a setup that looks better than its real performance, and the people who act on it can't tell. So this post marks every choice I made after seeing results, next to the ones I fixed in advance.

It covers which models and datasets I picked, how I decided whether a name leaked, the full result tables, what I tried to get more out of one model, and where the numbers stop being reliable. Start here if you want to check my results or run the same test on your own text. The recommendation and the rollout plan are in [the results post](/blog/german-name-redaction-benchmark/).

## How I tested

### Models

I picked open models that run on-premise and either claim German support or are the obvious baseline. After a German roundup compared the vendors' own claims, I added the vendors' German models too, to see how they do on data their makers didn't tune for.

| Model | Type | Licence | Why it's in |
|---|---|---|---|
| [OpenAI Privacy Filter](https://huggingface.co/openai/privacy-filter) | Token classifier | Apache-2.0 | PII model, described as "primarily English" |
| [OpenMed multilingual v2](https://huggingface.co/OpenMed/privacy-filter-multilingual-v2) | Token classifier | Apache-2.0 | Multilingual fine-tune of the OpenAI model |
| [Piiranha v1](https://huggingface.co/iiiorg/piiranha-v1-detect-personal-information) | Token classifier | CC BY-NC-ND 4.0 | Multilingual PII, incl. German |
| [Fastino GLiNER2 PII multi](https://huggingface.co/fastino/gliner2-privacy-filter-PII-multi) | Zero-shot span model | Apache-2.0 | Multilingual zero-shot PII |
| [NVIDIA GLiNER-PII](https://huggingface.co/nvidia/gliner-PII) | Zero-shot span model | NVIDIA Open Model License | English PII reference point |
| [GLiNER multi PII v1](https://huggingface.co/urchade/gliner_multi_pii-v1) | Zero-shot span model | Apache-2.0 | Strongest public result on the Syntriq leaderboard |
| [Flair NER German large](https://huggingface.co/flair/ner-german-large) | Sequence tagger | None stated, see below | Classic German NER baseline |
| `spaCy` `de_core_news_lg` 3.8.0 | Pipeline | MIT | Classic German NER baseline |
| [Flair NER English large](https://huggingface.co/flair/ner-english-large) | Sequence tagger | None stated, see below | English baseline, English set only |
| `spaCy` `en_core_web_lg` 3.8.0 | Pipeline | MIT | English baseline, English set only |
| [Tarn German PII base](https://huggingface.co/syntriq/tarn-german-pii-base) | Token classifier | Apache-2.0 | Syntriq's own model, first on its own benchmark |
| [Tarn German PII large](https://huggingface.co/syntriq/tarn-german-pii-large) | Token classifier | Apache-2.0 | Syntriq's own model, larger encoder |
| [Tarn German PII GLiNER](https://huggingface.co/syntriq/tarn-german-pii-gliner-base) | Zero-shot span model | Apache-2.0 | Syntriq's German fine-tune of GLiNER multi |
| [nobody-pii-de](https://huggingface.co/naeyn/nobody-pii-de) | Zero-shot span model | Apache-2.0 | German fine-tune of GLiNER multi from an open-source redaction project |

The Flair library is MIT-licensed, but the two Flair model cards state no licence of their own, and Flair lists both models in its [Flair 1.0 collection](https://huggingface.co/collections/flair/flair-10-all-classic-models-6ab4f54320e275364f404780). Flair marks that collection "Noncommercial use only". If you want to use them at work, check with the Flair team first. NVIDIA's model card says the model is ready for commercial use under its own licence.

I pinned each Hugging Face model to a commit hash. If someone updates a model repo later, the numbers here don't change. For nobody-pii-de I pinned the revision its card names as the verified binary.

I left InnoGE's deckname out. InnoGE licenses it as a container, and without public weights there's nothing I can pin or rerun. Its published results are on GermEval and German legal text, so GermEval wouldn't be neutral ground for it anyway.

The GLiNER models are zero-shot<sup><a href="#ref-1">1</a></sup>: you hand them a list of labels and they find spans for each. I asked them for a realistic redaction label set (person, organization, address, email, phone), not just "person". If you only ask for people, a model has nowhere to put "Müller GmbH" except under person. Tarn GLiNER and nobody-pii-de get exactly the labels their makers fine-tuned them on: Tarn GLiNER its 19 prompts, nobody-pii-de its four (person, address, date of birth, organization). Tarn's card says other prompts fall back to the base model's behaviour.

I fixed the label sets and thresholds before running anything and didn't tune them on test data. GLiNER thresholds sit at 0.5, the value the Fastino, NVIDIA, Tarn GLiNER and nobody-pii-de model cards use. Later I tried other label wordings, on a separate dev split only (see the tuning section below).

### Data

| Dataset | Text | Documents | Names |
|---|---|---|---|
| [Syntriq German PII benchmark](https://huggingface.co/datasets/syntriq/german-pii-benchmark)<sup><a href="#ref-2">2</a></sup> | Synthetic German business documents, incl. OCR, Austrian and Swiss styles | 687 | 2,957 |
| [GermEval 2014](https://sites.google.com/site/germeval2014ner/data)<sup><a href="#ref-3">3</a></sup> test split | Real Wikipedia and news sentences | 5,100 | 1,639 |
| [ai4privacy pii-masking-400k](https://huggingface.co/datasets/ai4privacy/pii-masking-400k)<sup><a href="#ref-4">4</a></sup>, German validation, 2,000-document sample | Synthetic template text | 2,000 | 517 |
| German challenge set (mine) | E-mails, letters, tickets, forms | 173 | 160 |
| English challenge set (mine) | English e-mails, chat, tickets in a company based in Germany | 175 | 168 |

Syntriq is the largest business-text dataset. An LLM wrote its templates and generators filled in the names, which means it's clean and consistent, but Syntriq trained its Tarn models on data from the same value generators, and its dataset card says that gives them "a home advantage on this set". So the report marks Tarn's Syntriq scores as home data, and I weigh GermEval and the challenge sets more for the vendor comparison. GermEval is the only real text here, though it's news, not business mail. Flair's model card lists only CoNLL-03 as training data, and none of the Tarn or nobody-pii-de cards mention GermEval, so I have no sign that any of these models has seen it before.

GermEval also tags words derived from names, such as "Goethes" used like an adjective (`PERderiv`) or "Kohl-Ära" (`PERpart`). I score only full names (`PER`), so a model doesn't lose recall for missing "Kohl-Ära". If it masks one, though, that counts as a false positive and lowers its precision.

**OpenMed and Piiranha have probably seen ai4privacy before.** OpenMed v2 used it as training data. Piiranha uses the same 17-label scheme, which points the same way. I report those numbers with a warning and don't compare them. nobody-pii-de trained on a different ai4privacy release (OpenPII-1M). The report marks it as home data there, and it leaks 2 of the 517 names (99.6%).

Tarn base, large and GLiNER have no known link to ai4privacy, and they still protect 98.3 to 98.8% of its names, ahead of every model without a warning. Next come GLiNER multi and nvidia-gliner at 94.4%, then Flair at 93.6%. Tarn large, which leaks half the names in real news, leaks 6 of 517 here. That fits what Syntriq shows: models trained on synthetic documents do well on synthetic text, whoever generated it.

Public datasets tell you the average. I wanted to know where models break, so I built two small challenge sets where every text targets one known hard case. The German set has 17 slices: common-noun surnames, stacked titles, hyphenated names and particles ("Hans-Peter von der Heide"), genitives, initials, OCR errors, lowercase chat, international names, and negative slices where the same words appear with no person at all ("Der Koch hat heute frei").

Names in German workplaces aren't only traditionally German ones. About a quarter of people in Germany have an immigration history<sup><a href="#ref-15">15</a></sup>, so both sets have a slice of Turkish, Polish, Arabic, Vietnamese, Greek, Ukrainian, Italian, Indian and Portuguese names (Ayşe Demir, Grzegorz Wiśniewski, Nguyễn Thị Lan), and the English set adds names like Oluwaseun Adeyemi and Wei Zhang. Most models protected every one.

The English set keeps the same slices where they make sense and adds five that only show up in English workplace text:

- German surnames that are English words: Ms. Frost, Stern, Kraft, Mr. Hertz.
- The same words as ordinary English ("the winter release", "a stern reminder", "kraft paper envelopes").
- Possessives: "Jürgen's laptop", "Hans' approval".
- Code-switching: "Moin Jens, can you check the Rechnung", "Liebe Grüße, Anja".
- Chat: `cc @Lukas @Mehmet`, "ok kai merged it".

German first names that are English words get their own slice too: "Till will send the report till Friday" and "Jan is on holiday until Jan 15".

**Claude Opus 5.5 generated both sets, and I reviewed every text and label myself** (see the limitations below). With only 160 to 170 names per set, one miss moves recall by about 0.6 points, and the confidence intervals of the top models overlap.

### Scoring

Every dataset comes with an answer key: the names it labels as person names, with their exact position in the text. These are the **gold names**. In GermEval, native German speakers marked them by hand: at least two annotators per sentence, and a third who resolved disagreements<sup><a href="#ref-3">3</a></sup>. In Syntriq, an LLM wrote document templates with placeholders, and the labels record where the generators filled in each name. Syntriq then ran an LLM audit over every document and checked the flagged ones by hand<sup><a href="#ref-2">2</a></sup>. ai4privacy includes labels with its synthetic text, but its card doesn't say how its makers produced them. In my challenge sets, Claude Opus 5.5 proposed them and I reviewed every label. Every score below compares a model's masked spans with the gold names.

All metrics come from one scoring module with hand-checked tests. The rules, briefly:

1. **Leak-free recall (headline).** A gold name counts as protected only if predictions mask each of its non-whitespace characters. "Ayşe [PER]" is a leak.
2. **Overlap precision.** A prediction is correct if it overlaps any gold name. Masking "Herrn Dr." along with "Özdemir" harms nothing, so it isn't penalized.
3. **F2**, from leak-free recall and overlap precision. F2 weighs recall twice as much as precision. A leaked name costs more than a masked pronoun.
4. **Strict F1** with exact boundaries, for comparison with NER papers. Before comparing, I strip titles, English honorifics, possessive `'s` and surrounding punctuation from predictions.
5. **Over-redaction**: false-positive characters per 1,000 characters of input, as a measure of how much harmless text gets destroyed.
6. **Per-person recall.** If "Frau Wolf" appears three times and one mention leaks, the person leaks. I took this rule from the Text Anonymization Benchmark<sup><a href="#ref-5">5</a></sup>, but none of my datasets say which mentions belong to the same person, so I approximate it by grouping mentions by name within a document ("Anna Müller", "Müller", "Müllers").
7. **F5** next to F2, to check whether a ranking depends on how much more recall counts than precision. The [Kaggle PII Data Detection competition](https://www.kaggle.com/competitions/pii-detection-removal-from-educational-data/overview) scored with F5.

Annotation follows the same idea. Titles stay outside the name ("Herrn Dr. **Özdemir**"). Names inside e-mail addresses, company names and street names aren't person names here ("Müller GmbH", "Goethestraße"), because a redaction pipeline would catch them as other PII types.

Every score comes with a 95% bootstrap confidence interval that resamples whole documents.

Overlapping intervals don't prove two models are equal, though. Hard names tend to trip up every model, and a test that compares both models name by name cancels that out, so it's much sharper. So I also compare each model with the best one on the same documents (a paired bootstrap, 10,000 samples) and count the names that only one of the two protects. I didn't correct the p-values for the number of comparisons, so I treat anything near 0.05 as a hint.

### Hardware and timing

I timed each model one document at a time on 200 Syntriq documents, on the GPU and on the CPU of the same machine, after a warm-up:

| Part | Details |
|---|---|
| GPU | NVIDIA GeForce RTX 3060 Ti with 8 gigabytes of memory, an external GPU connected over Thunderbolt 3 |
| CPU | Intel Core i7-8750H (laptop, 6 cores) |
| OS | NixOS 27.05, Linux 6.18.65 |
| Software | NVIDIA driver 580.196.07, PyTorch 2.15.0 with CUDA 13.2. Python 3.15 for all runs |

A Thunderbolt 3 link gives the GPU four PCIe lanes instead of the sixteen of a desktop slot, so the same card in a desktop may be a little faster. I didn't time the pairs directly: their throughput comes from the members' runs, assuming the two models run one after the other. I timed the staff-list matcher with a staff list of all 1,545 Syntriq people.

The vendor models first ran on the CPU by accident, because PyTorch couldn't find the NVIDIA driver library. I reran them on the GPU and kept a CPU run of each next to it. On all five datasets plus the GermEval dev split, 10,335 documents, the two runs give the same spans at every model's threshold, so the device doesn't change any score here. The full CPU pass took 7 to 14 times as long as the GPU one.

## Detailed results

The results post keeps the numbers the decision depends on. These are the rest.

### German text, all metrics

<figure class="image">
  <img src="/images/german-name-redaction-benchmark/german-business-text-leak-free-recall.png" alt="Dot plot of leak-free recall with 95% confidence intervals for twelve models and five pairs on the Syntriq dataset" />
  <figcaption>Leak-free recall on Syntriq. Tarn on its home data, nobody-pii-de and the two pairs that include it all reach 99.7 to 99.9%.</figcaption>
</figure>

| Model | Syntriq | GermEval | German challenge | Syntriq precision | GermEval precision |
|---|---|---|---|---|---|
| `flair-ner-german-large` | 97.6 | **93.7** | 95.6 | 84.1 | 95.3 |
| `nobody-pii-de` | 99.7 | 93.0 | 96.2 | 99.4 | 86.9 |
| `tarn-german-pii-gliner-base` | 99.9&nbsp;🏠 | 92.7 | **99.4** | 99.7 | 88.5 |
| `fastino-gliner2-pii-multi` | 97.8 | 92.6 | **99.4** | 89.8 | 38.2 |
| `gliner-multi-pii-v1` | 87.8 | 91.6 | 97.5 | 83.9 | 54.6 |
| `tarn-german-pii-base` | 99.7&nbsp;🏠 | 89.1 | 97.5 | 99.7 | 86.4 |
| `nvidia-gliner-pii` | 94.6 | 87.5 | 94.4 | 93.2 | 81.7 |
| `spacy-de-core-news-lg` | 83.6 | 85.5 | 79.4 | 78.0 | 85.5 |
| `openmed-multilingual-v2` | 84.3 | 58.5 | 81.2 | 79.9 | 45.5 |
| `tarn-german-pii-large` | 99.7&nbsp;🏠 | 49.7 | 90.0 | 99.7 | **95.6** |
| `piiranha-v1` | 59.1 | 40.8 | 18.8 | 99.3 | 85.3 |
| `openai-privacy-filter` | 78.8 | 30.3 | 77.5 | 83.2 | 60.5 |

*Leak-free recall and overlap precision in percent, sorted by GermEval. 🏠 marks a model on its maker's own benchmark. Syntriq intervals are ±1 to 2 points for the models below 99%.*

**The paired test can't separate the top four on GermEval.** Flair against nobody-pii-de, Tarn GLiNER and GLiNER2 gives p between 0.13 and 0.36.

**GLiNER2's false positives.** Most of them on GermEval were pronouns ("er", "sie", "ich") and generic person nouns ("Menschen", "Mutter"), because I query it with a plain `person` label. That's 45.5 false-positive characters per 1,000. [Label descriptions](#label-descriptions-cut-gliner2s-pronoun-habit-at-a-cost) cut it by 40%.

**The OpenAI Privacy Filter may be slightly understated.** I decode it with a plain per-token argmax. OpenAI provides an optional Viterbi decoder with calibrated biases that I didn't use.

**Piiranha barely finds names outside ai4privacy-style text.** It reaches 97.9% on ai4privacy, the data it probably trained on, and 18.8% on my challenge set. I suspected a bug in my adapter, so I checked it against the reference `transformers` pipeline. The pipeline gave the same predictions.

**Tarn large's misses are the model's, not my adapter's.** I ran the model card's own `transformers` pipeline on 150 of the GermEval names my run missed, and it missed all 150 too.

**Tarn GLiNER masks far less harmless text than its base model, GLiNER multi**: 3.2 false-positive characters per 1,000 on GermEval, against 17.6. Tarn base is the fastest transformer model in the test, at 19 ms per document on the GPU.

**nobody-pii-de's training data.** Its author trained it on synthetic German documents filled in with Faker, plus a synthetic ai4privacy release. None of that is Syntriq's, and it still scores 99.7% there.

**Counting people instead of mentions hurts the weak models most.** About half the people in Syntriq appear more than once in their document, so one missed "Herr Rizzo" leaks the whole person. Per-person recall costs GLiNER2 and Flair about 1 point (96.7% and 96.6%). It costs nvidia-gliner 2.5 points, and the OpenAI filter, `spaCy` and GLiNER multi about 7 points each (OpenAI ends up at 71.6%). The ranking doesn't change.

### All five pairs

| Dataset | Best single model | Flair + nobody-pii-de | Flair + GLiNER multi | GLiNER2 + nobody-pii-de | GLiNER2 + nvidia-gliner |
|---|---|---|---|---|---|
| Syntriq (2,957 names) | 4 (Tarn GLiNER 🏠) | **2** | 16 | 4 | 44 |
| GermEval (1,639 names) | 103 (Flair) | **46** | 49 | 54 | 80 |
| German challenge (160) | 1 (GLiNER2, Tarn GLiNER) | 1 | 1 | **0** | **0** |
| English challenge (168) | 1 (nvidia-gliner) | 2 | 3 | 3 | **0** |

*Leaked names, fewer is better.*

On GermEval, Flair + nobody-pii-de protects 57 names Flair leaks and loses none (p < 0.001). It ties Flair + GLiNER multi there (11 names to 8, p = 0.57), and leaks fewer on Syntriq (14 names to 0, p < 0.001). On the challenge sets, every pair is within three names of the others, too few to rank them.

| Dataset | Flair + nobody-pii-de | Flair + GLiNER multi | GLiNER2 + nobody-pii-de | Most precise single model |
|---|---|---|---|---|
| Syntriq | 83.8 / 5.7 | 73.6 / 12.4 | 89.4 / 5.6 | 99.4 / 0.2 (nobody-pii-de) |
| GermEval | 85.7 / 4.3 | 55.4 / 19.6 | 37.9 / 47.0 | 95.3 / 1.3 (Flair) |

*Overlap precision in percent / over-redaction per 1,000 characters.*

The German challenge set has sentences about cooks, foxes and judges with no person in them. Flair + nobody-pii-de didn't flag any span there, where Flair + GLiNER multi flagged 7. On those negative slices, GLiNER2 alone flagged 10 spans, OpenMed 9 and GLiNER multi 7, while Flair, nobody-pii-de and `spaCy` flagged none.

Flair + nobody-pii-de is also the first pair that beats Flair alone on F2 (94.6 against 94.0 on GermEval). Every earlier pair lost to Flair on F2, because the leaks they saved didn't make up for the harmless words they masked.

### Staff list, both datasets

Each person in the gold data becomes one staff-list entry, and a fixed random draw puts 50%, 80% or 100% of them in the staff list. I fixed those levels before the first run. I did fix two gaps in the matcher after looking at what a full staff list still missed: the comma in "Surname, Firstname" and lone particles like "van Gaal".

With 80% of people in the staff list:

| Dataset | Setup | Leaked without staff list | Leaked with staff list | Precision |
|---|---|---|---|---|
| Syntriq | GLiNER2 | 65 | 3 | 89.8 → 72.4 |
| Syntriq | Flair + nobody-pii-de | 2 | **0** | 83.8 → 74.3 |
| Syntriq | GLiNER2 + nobody-pii-de | 4 | **0** | 89.4 → 72.3 |
| Syntriq | Flair + GLiNER multi | 16 | 1 | 73.6 → 66.1 |
| GermEval | GLiNER2 | 121 | 47 | 38.2 → 28.0 |
| GermEval | Flair + nobody-pii-de | 46 | 31 | 85.7 → 44.6 |
| GermEval | GLiNER2 + nobody-pii-de | 54 | 31 | 37.9 → 27.6 |
| GermEval | Flair + GLiNER multi | 49 | **26** | 55.4 → 35.0 |

*Leaked names, and overlap precision in percent.*

The Syntriq numbers look better than they would in a real company. The matcher works on single name parts, so a known "Mehmet Yılmaz" also protects an unknown "Mehmet Kaya". Syntriq's 1,545 people share only 1,231 distinct name parts, and a staff list with half of them already protects 837 of 1,467 mentions of everyone else by accident. On GermEval, where names repeat much less, the same staff list protects only 62 of 815.

For the best-scoring pair (Flair + nobody-pii-de), the false-positive spans across the German challenge set go from 4 to 26 with the staff list.

### Speed

Setup details are in [Hardware and timing](#hardware-and-timing).

| Model | GPU chars/s | GPU p50 ms/doc | CPU chars/s | CPU p50 ms/doc |
|---|---|---|---|---|
| `tarn-german-pii-base` | 77,909 | 19 | 4,333 | 341 |
| `spacy-de-core-news-lg` | 54,667 | 29 | 50,332 | 31 |
| `fastino-gliner2-pii-multi` | 32,254 | 45 | 1,709 | 866 |
| `tarn-german-pii-large` | 29,909 | 50 | 1,177 | 1,239 |
| `gliner-multi-pii-v1` | 26,102 | 55 | 2,149 | 687 |
| `nobody-pii-de` | 26,008 | 55 | 1,906 | 780 |
| `tarn-german-pii-gliner-base` | 24,304 | 60 | 1,531 | 982 |
| `flair-ner-german-large` | 22,862 | 66 | 1,202 | 1,254 |
| `piiranha-v1` | 20,186 | 70 | 1,884 | 803 |
| `nvidia-gliner-pii` | 12,433 | 118 | 589 | 2,472 |
| `openmed-multilingual-v2` | 4,848 | 360 | 522 | 2,217 |
| `openai-privacy-filter` | 2,641 | 670 | 528 | 2,295 |
| Flair + nobody-pii-de (pair) | 12,167 | n/a | 737 | n/a |
| GLiNER2 + nobody-pii-de (pair) | 14,398 | n/a | 901 | n/a |
| Flair + GLiNER multi (pair) | 12,187 | n/a | 771 | n/a |
| Staff-list matcher | n/a | n/a | 2,535,112 | 0.6 |

`spaCy` is the only model that's fast without a GPU, and Tarn base is the fastest of the transformer models on both. The staff-list matcher ran with a staff list of all 1,545 Syntriq people. The pair figures assume the two models run one after the other. Adding the per-document medians gives about 120 ms per document for Flair + nobody-pii-de on the GPU.

### English text from teams in Germany

| Model | Leak-free recall | Precision | Over-redaction /1k | Leaked names |
|---|---|---|---|---|
| `nvidia-gliner-pii` | **99.4** | 94.4 | 18.6 | 1 |
| `fastino-gliner2-pii-multi` | 97.6 | 96.0 | 22.5 | 4 |
| `tarn-german-pii-base` | 97.6 | 98.2 | 2.0 | 4 |
| `flair-ner-german-large` | 96.4 | 97.6 | 4.6 | 6 |
| `flair-ner-english-large` | 95.8 | **100.0** | 0.4 | 7 |
| `tarn-german-pii-gliner-base` | 95.8 | **100.0** | 1.4 | 7 |
| `gliner-multi-pii-v1` | 95.2 | 97.5 | 24.5 | 8 |
| `nobody-pii-de` | 95.2 | 99.4 | 3.1 | 8 |
| `spacy-en-core-web-lg` | 91.7 | 94.0 | 23.8 | 14 |
| `tarn-german-pii-large` | 87.5 | **100.0** | 0.4 | 21 |
| `openmed-multilingual-v2` | 85.1 | 92.9 | 9.9 | 25 |
| `openai-privacy-filter` | 84.5 | 99.3 | 22.6 | 26 |
| `spacy-de-core-news-lg` | 53.6 | 85.8 | 37.6 | 78 |
| `piiranha-v1` | 32.7 | 100.0 | 0.0 | 113 |

*168 names in 175 texts.*

The confidence intervals of the top models overlap, but the paired test separates some of them. nvidia-gliner protects 5 to 8 names that Flair German, Flair English, GLiNER multi or nobody-pii-de leak, and loses at most one the other way (p between 0.003 and 0.045). Against GLiNER2 and Tarn base, though, it's 4 names to 1 (p = 0.35 and 0.24). So on this set I can't say nvidia-gliner beats those two, and I'd want a bigger English test before switching to it. Tarn base, a German-only model, holding up this well on English text surprised me.

nvidia-gliner's one leak is the kind of sign-off that tripped the German models: "Katha" alone on the line after "BR". Four of its ten false positives are name parts inside e-mail addresses (`jana.schulz@…`). The rest are words like "winter", "till" and "Feierabend".

**A stock English NER model isn't enough for German names.** `spaCy`'s English model leaked Svenja, Uwe, Jürgen, Stern, Kraft, "SABINE KLEIN" and "MÜLLER", among others. Flair's English model did much better (7 leaks, zero false positives), which makes me think the gap is `spaCy`'s, not English NER's in general.

The OpenAI filter leaked 26 names, and most of them are plain German names in ordinary English sentences: Uwe, Gudrun, Seidel, Ziegler, "Anna's notes". So the model struggles with the German names themselves, even with English grammar around them.

<figure class="image">
  <img src="/images/german-name-redaction-benchmark/english-challenge-set-heatmap.png" alt="Heatmap of leak-free recall per hard-case slice and model on the English challenge set, with the five pairs in the last five columns" />
  <figcaption>English challenge set, leak-free recall per slice. Ambiguous first names and chat text are the weakest rows. Columns after the white gap are the pairs.</figcaption>
</figure>

A few names got past almost every model:

- "**Jan** is on holiday until Jan 15" leaked from 11 of 14 models.
- "ok **kai** merged it" leaked from 11.
- "The escalation went straight to **Vogt**, as usual" leaked from 7. A bare surname gives a model little context to go on.

The best-scoring pair's two English leaks are the first two.

One line from the chat slice stood out: in "cc @Lukas @Mehmet", GLiNER2 and nobody-pii-de, the two models in the commercial pair, both masked Lukas and missed Mehmet. One line is too little to call it a bias. A name-swap test (see the limitations) would show whether it's a pattern. Code-switching, the case I worried about most, turned out to be easy: 10 of the 14 models caught all 10 names in it.

## Choosing the pair on the GermEval dev split

Picking a pair after seeing test results fits the test data, so I chose pairs on GermEval's dev split (2,200 sentences, 711 names), which the benchmark uses only for choices like this one and the label experiments below. Before the first run I fixed the rule: pick the pair that leaks the fewest names. When I added the vendor models, I ran them on the dev split as well and scored all 28 pairs of the eight candidates again.

| Models, GermEval dev | Leaked names | Precision | Over-redaction /1k |
|---|---|---|---|
| Flair + GLiNER multi | **13** | 55.9 | 18.1 |
| GLiNER2 + Flair | 14 | 39.3 | 42.8 |
| GLiNER2 + Tarn base | 15 | 37.9 | 45.0 |
| GLiNER2 + nobody-pii-de | 15 | 38.4 | 44.2 |
| Flair + nobody-pii-de | 16 | 85.4 | 4.3 |
| GLiNER2 + Tarn GLiNER | 17 | 39.0 | 43.4 |
| Flair + Tarn base | 18 | 83.1 | 4.7 |
| Flair + Tarn GLiNER | 18 | **86.9** | **3.5** |
| GLiNER2 alone | 36 | 38.8 | 42.4 |
| Flair alone | 36 | 94.3 | 1.2 |

*Pairs with up to 18 leaks, and the two best single models. The full table of 28 pairs and eight single models is in the repository's [label report](https://github.com/SubodhDahal/german-name-redaction-bench/blob/main/results/labels/report.md).*

The rule picked Flair + GLiNER multi again. Looking at this table, though, it leaks 3 fewer names than Flair + nobody-pii-de and masks four times as much harmless text. So I wrote a second rule after seeing it: the most precise pair within 3 leaks of the winner. That picked Flair + nobody-pii-de, and it's the pair the results post calls the best-scoring pair. **That second rule came after the dev results**, which is a looser standard than the first one, but no test number existed yet when I wrote it.

For licences that allow commercial use, which rules out Flair, the fewest dev leaks went to GLiNER2 + Tarn base and GLiNER2 + nobody-pii-de, 15 each. I broke the tie on over-redaction, which picked GLiNER2 + nobody-pii-de, the commercial pair in the results post.

## Tuning one model gets you less than adding a second

Before settling on two models, I tried to get more out of one. The comparison point is the pairs from the [results post](/blog/german-name-redaction-benchmark/#running-two-models-under-half-the-leaks-on-news-text), which mask a span if either model flags it. The pairs still leaked fewer names than either tuned model.

### Label descriptions cut GLiNER2's pronoun habit, at a cost

GLiNER2 lets you describe each label in plain words, so I tried telling it what a person name is ("not a pronoun and not a word for a group or role such as mother, people or customer"). I also tried dropping its generic `person` label and keeping only `full_name`, `first_name` and `last_name`.

To keep the test sets clean, I ran these variants only on GermEval's dev split, the same one I chose the pairs on. I also fixed the rule before the first run: switch only if precision goes up and leak-free recall drops by at most 0.5 points.

| GLiNER2 labels, GermEval dev | Leak-free recall | Precision | Over-redaction /1k |
|---|---|---|---|
| Current (`person` plus three name labels) | **94.9** | 38.8 | 42.4 |
| With descriptions | 93.7 | 51.3 | 25.6 |
| Without `person` | 91.7 | 46.8 | 30.5 |
| Without `person`, with descriptions | 90.0 | **61.7** | **15.7** |

The descriptions cut over-redaction by 40%, but recall fell by 1.2 points, more than my rule allowed. So the benchmark keeps the original labels.

They're still a better fix than the threshold. Raising GLiNER2's threshold to reach the same 52% precision drops recall to 91.8%, against 93.7% with descriptions. If over-redaction bothers you more than about one extra leaked name in a hundred, I'd use the descriptions.

GLiNER multi was more fragile. Every wording I tried other than `person` ("person name", "full name", "name of a specific person") dropped its recall to between 1% and 6%. It needs the exact label from its training data.

### What it costs to hit a recall target

<figure class="image">
  <img src="/images/german-name-redaction-benchmark/germeval-threshold-tradeoff.png" alt="Precision versus leak-free recall curves on GermEval as the confidence threshold changes, with a dot at each model's default threshold and a diamond for each of the five pairs" />
  <figcaption>Threshold trade-off on GermEval. GLiNER2 can trade recall for precision, but its recall falls off fast once precision passes about 65%. The diamonds are the two-model pairs, which have no threshold of their own. Models outside the top eight by recall are grey, because the palette has eight colours.</figcaption>
</figure>

Each run stores the spans above a 0.1 score floor, so I can rescore at any threshold without rerunning a model. Of the zero-shot models, only nvidia-gliner gets to 90% precision on GermEval, and only by dropping recall to 81.6%. `spaCy` doesn't give confidence scores, so it's one dot.

A product team usually starts from a target, such as "leak at most 1 name in 100", not from a threshold. So for each model I looked up the threshold that reaches 95, 98 and 99% leak-free recall with the highest precision. I picked those thresholds on the same data I scored, so treat them as a best case.

On Syntriq, all four vendor models reach 99% on their own, and keep over 99% precision. They get there even with their thresholds raised, which says more about how close Syntriq is to their training data than about the threshold. Of the other models, only GLiNER2 reaches 98%, if I lower its threshold from 0.5 to 0.45, and keeps 88.8% precision. On GermEval, nothing reaches 98%, and no vendor model gets to 95% at any threshold. For 95%, you need one of the pairs or GLiNER2 at its lowest threshold, where its precision falls to 23%.

So a strict target pushes you toward a pair. Lowering one model's threshold adds far more masked harmless words than caught names.

## What others have measured

I didn't find an independent benchmark that tests current zero-shot PII models on person names in German business text. Here's the closest work I found.

**Vendors publish German numbers on their own data.** Syntriq's [Tarn model card](https://huggingface.co/syntriq/tarn-german-pii-large) reports 0.999 masked recall on the Syntriq benchmark, which Syntriq also built, and says real documents will score lower. InnoGE [reports](https://innoge.de/en/blog/deckname-on-premises-text-anonymization) 86.5 entity F1 on GermEval for its deckname model, and Dimitri Pisarev [fine-tuned GLiNER2 for German](https://dimitripisarev.com/de/blog/nobody-benchmarks-german-pii-detection), combined it with regex rules for structured identifiers, and reports F1 0.916 across all PII types on a 188-example benchmark from the same project. It's a different model from nobody-pii-de, and its weights aren't public. Tokenstrom's [German roundup](https://tokenstrom.de/posts/namen-raus-bevor-die-cloud-sie-sieht-sieben-schwarz-kis-fur-deutsch-im/) compared these vendor claims, found that each model leads on its own data, and couldn't run its own test. So I scored the vendor models I could download (Tarn and nobody-pii-de) on the same data with the same code as everything else. Neither deckname nor Pisarev's model has public weights, so I couldn't test either.

The [nobody-pii-de card](https://huggingface.co/naeyn/nobody-pii-de) shows the same effect from the inside. Against Piiranha, nobody-pii-de loses by 0.045 F1 on the ai4privacy release Piiranha probably trained on, and wins by 0.067 on the ai4privacy release nobody-pii-de trained on. The card concludes that synthetic benchmarks "measure generator and annotation conventions as well as PII detection capability". My Syntriq results point the same way.

One useful check: Syntriq's card puts GLiNER multi at 0.892 masked recall on its benchmark, across all PII types and counting any overlap as protected. My stricter names-only, every-character score for the same model on the same data is 87.8%. The numbers land within 1.4 points of each other, which suggests my adapter and scoring aren't off. Tarn's card reports a strict PERSON F1 of 0.990 to 0.992 on Syntriq, and my leak-free recall for the Tarn models there is 99.7 to 99.9%, so those agree too.

**English-language redaction benchmarks score leaks too.** [Shadow's benchmark](https://getshadow.dev/benchmarks/), from a vendor, also ranks tools by leak rate across six tools and ten locales, and its German scenario shows every tool leaking 21% to 92% of values. Jack Senechal [tested local redaction on meeting transcripts](https://jacksenechal.com/2026/06/10/benchmarking-local-pii-redaction.html) with 21 English person mentions. Neither tests German names specifically or compares models name by name.

**How to score anonymization.** The Text Anonymization Benchmark, or TAB<sup><a href="#ref-5">5</a></sup>, annotates 1,268 English court cases from the European Court of Human Rights and counts a person as protected only if a model masks every mention. My per-person recall borrows that rule. TAB marks which mentions refer to the same person, so it doesn't need my name-matching shortcut.

**Most German de-identification research is clinical.** GraSCCo<sup><a href="#ref-6">6</a></sup> is a synthetic German clinical corpus with about 1,400 human annotations of personal data, and its annotators agreed at Krippendorff's α ≈ 0.97. SPARCLING<sup><a href="#ref-7">7</a></sup> uses an LLM to generate German discharge letters with exact labels. VESTIGE<sup><a href="#ref-8">8</a></sup> covers German, French and English healthcare text, and Meddies-PII<sup><a href="#ref-9">9</a></sup> tests public PII systems on GraSCCo among other sets. Meddies-PII also ran GLiNER2 and the OpenAI Privacy Filter. Across all identifier types, the OpenAI filter came out ahead (exact F1 0.497 against 0.419), but on person names alone GLiNER2 led (0.49 against 0.19), the same order as on my data. On GraSCCo, GPT-4o reached F1 0.93 and the open-weight GPT-OSS 0.90 after prompt tuning<sup><a href="#ref-10">10</a></sup>. Discharge letters read nothing like business e-mail, and these studies score every kind of identifier together, so I can't compare their numbers with mine.

**Real German e-mails exist, but no one has tested current models on them.** CodE Alltag<sup><a href="#ref-11">11</a>,<a href="#ref-12">12</a></sup> collected 1,390 donated German e-mails, and its public pseudonymized small release has 800 of them. The authors marked the names by hand and replaced them with realistic stand-ins. Eder et al.<sup><a href="#ref-12">12</a></sup> trained a tagger with the Flair library, and Eder et al.<sup><a href="#ref-13">13</a></sup> released a tagger for privacy-sensitive information in German e-mails. The repository for the small release contains only the e-mail text files, not the annotations, so using it here means marking the names myself. It's on my list, and so is running their [privacy tagger](https://github.com/codealltag/privacy_tagger) as an extra baseline, since its authors trained it on exactly this kind of text.

The challenge sets follow the idea behind CheckList<sup><a href="#ref-14">14</a></sup>: small test suites that each target one behaviour, with negative cases next to the positive ones.

## Limitations

- **No one has peer-reviewed it.** Claude Opus 5.5 wrote the code under my direction, and the method and results haven't had an outside review.
- **I reviewed the challenge sets myself, with B2-level German.** Claude Opus 5.5 generated them, and no native speaker has checked them yet.
- **Most data is synthetic.** Syntriq, ai4privacy and both challenge sets are synthetic. GermEval is real but isn't business text.
- **Decoding.** OpenAI, OpenMed, Piiranha and the two Tarn token classifiers use plain argmax decoding, which may understate them slightly. For Tarn large I checked the misses against the model card's own pipeline, and it missed the same names.
- **Vendor models run as bare models.** nobody-pii-de's card reports its numbers for the full pipeline around the model, which adds rules and fixes name boundaries. I scored only the model, the way it plugs into a GLiNER-based setup.
- **Not every vendor model is in.** InnoGE's deckname has no public weights, so I couldn't test it.
- **Labels and thresholds follow the model cards.** I tried other GLiNER label wordings on the GermEval dev split only, and none met the rule I set in advance.
- **The dev split is news text.** I made the label and pair choices on GermEval sentences, and they may not carry over to business mail.
- **The name-origin check is small.** The international slices have 13 names per set, too few to compare groups. Published studies found that NER and PII models miss names from minority backgrounds more often than majority names<sup><a href="#ref-16">16</a>,<a href="#ref-17">17</a></sup>, and a name-swap test with the same sentences and names from different backgrounds would show whether that holds for these models.
- **Names only.** A model that misses names may still find IBANs reliably. I didn't measure that.
- **Speed is single-document latency** on one machine. Batched throughput will look different, and I derived the pair timings from the members' runs.
- **Per-person recall groups mentions by name.** It can't tell apart two people with the same name, and it doesn't link mentions across documents.
- **I simulated the staff list from the gold names.** It knows each person by their longest mention, including some nicknames a real staff list wouldn't store, and I fixed two matcher gaps after seeing what it missed. Syntriq repeats names a lot, which inflates the gain there.
- **I picked the recall-target thresholds on the test data**, so they're a best case.
- **I picked two of the five pairs after seeing results.** GLiNER2 + Flair and GLiNER2 + nvidia-gliner came from the single-model ranking, so their numbers are a little optimistic. I chose the other three on the dev split before I saw their test numbers: Flair + GLiNER multi by the rule fixed in advance, and Flair + nobody-pii-de (the best-scoring pair) and GLiNER2 + nobody-pii-de (the commercial pair) by rules I wrote after seeing the dev table.

[The results post](/blog/german-name-redaction-benchmark/#what-id-do-with-a-team-and-a-quarter) has what I'd do about these gaps with a team and more time.

## Reproducing the results

The code is in the [german-name-redaction-bench repository](https://github.com/SubodhDahal/german-name-redaction-bench), and it uses `uv`. Flair needs its own environment because it requires `transformers<5`.

```bash
uv sync --extra all
uv run --extra all piibench fetch
uv run --extra all piibench run --datasets challenge,challenge-en,syntriq,germeval
uv run --extra all piibench run --datasets ai4privacy --limit 2000   # non-commercial licence

export UV_PROJECT_ENVIRONMENT=.venv-flair
uv run --extra flair piibench run --models flair-ner-german-large --datasets challenge,challenge-en,syntriq,germeval
uv run --extra flair piibench run --models flair-ner-german-large --datasets ai4privacy --limit 2000
uv run --extra flair piibench run --models flair-ner-english-large --datasets challenge-en
unset UV_PROJECT_ENVIRONMENT

# Dev split, for the pair choice
uv run --extra all piibench run --models fastino-gliner2-pii-multi,nvidia-gliner-pii,gliner-multi-pii-v1,tarn-german-pii-base,tarn-german-pii-large,tarn-german-pii-gliner-base,nobody-pii-de --datasets germeval-dev
UV_PROJECT_ENVIRONMENT=.venv-flair uv run --extra flair piibench run --models flair-ner-german-large --datasets germeval-dev
uv run --extra all piibench labels --score-only

uv run --extra all piibench report
```

`piibench labels` writes the dev-split pair table to `results/labels/report.md`. On NixOS, PyTorch only finds the GPU with `LD_LIBRARY_PATH=/run/opengl-driver/lib`; without it every run falls back to the CPU, with the same predictions.

The report goes to `results/report.md`, with the charts from this post in `results/charts/`.

## References

<!-- vale off -->

1. <span id="ref-1"></span>Zaratiana, U., Pasternak, G., Boyd, O., Hurn-Maloney, G., Lewis, A. (2025). [*GLiNER2: Schema-Driven Multi-Task Learning for Structured Information Extraction.*](https://aclanthology.org/2025.emnlp-demos.10/) EMNLP 2025 System Demonstrations.
2. <span id="ref-2"></span>Syntriq GmbH (2026). [german-pii-benchmark](https://huggingface.co/datasets/syntriq/german-pii-benchmark). Hugging Face, revision `f8e92ba`.
3. <span id="ref-3"></span>Benikova, D., Biemann, C., Reznicek, M. (2014). *NoSta-D Named Entity Annotation for German: Guidelines and Dataset.* LREC 2014. (GermEval 2014)
4. <span id="ref-4"></span>AI4Privacy. [PII Masking 400k](https://huggingface.co/datasets/ai4privacy/pii-masking-400k). Hugging Face. Non-commercial licence.
5. <span id="ref-5"></span>Pilán, I., Lison, P., Øvrelid, L., Papadopoulou, A., Sánchez, D., Batet, M. (2022). [*The Text Anonymization Benchmark (TAB): A Dedicated Corpus and Evaluation Framework for Text Anonymization.*](https://aclanthology.org/2022.cl-4.19/) Computational Linguistics 48(4).
6. <span id="ref-6"></span>Lohr, C., Matthies, F., Faller, J., et al. (2024). [*De-Identifying GRASCCO: A Pilot Study for the De-Identification of the German Medical Text Project (GeMTeX) Corpus.*](https://pubmed.ncbi.nlm.nih.gov/39234720/) Studies in Health Technology and Informatics.
7. <span id="ref-7"></span>Lehmann, M., Werthebach, M., et al. (2026). [*Generating Diverse and Verified Synthetic Clinical Notes with Labels by Construction*](https://arxiv.org/abs/2611.10789) (SPARCLING). arXiv.
8. <span id="ref-8"></span>Otto, C., Meyer, A., Czehmann, V., et al. (2026). [*VESTIGE: What De-identification Leaves Behind in Multilingual Healthcare Communication.*](https://arxiv.org/abs/2611.37235) arXiv.
9. <span id="ref-9"></span>Le, L. U., et al. (2026). [*Meddies-PII: A Multilingual Framework for Personally Identifiable Information Extraction in Clinical De-identification.*](https://arxiv.org/abs/2611.29491) arXiv.
10. <span id="ref-10"></span>Teschner, F., Nguyen, H. M., Sedlmayr, M., Wolfien, M. (2026). [*Evaluating Prompt Strategies for LLM-Based De-Identification of German Discharge Letters: A Feasibility Study Using GraSCCo.*](https://pubmed.ncbi.nlm.nih.gov/42393951/) Studies in Health Technology and Informatics.
11. <span id="ref-11"></span>Krieg-Holz, U., Schuschnig, C., Matthies, F., Redling, B., Hahn, U. (2016). [*CodE Alltag: A German-Language E-Mail Corpus.*](https://aclanthology.org/L16-1404/) LREC 2016.
12. <span id="ref-12"></span>Eder, E., Krieg-Holz, U., Hahn, U. (2020). [*CodE Alltag 2.0: A Pseudonymized German-Language Email Corpus.*](https://aclanthology.org/2020.lrec-1.550/) LREC 2020.
13. <span id="ref-13"></span>Eder, E., Wiegand, M., Krieg-Holz, U., Hahn, U. (2022). [*"Beste Grüße, Maria Meyer": Pseudonymization of Privacy-Sensitive Information in Emails.*](https://aclanthology.org/2022.lrec-1.79/) LREC 2022.
14. <span id="ref-14"></span>Ribeiro, M. T., Wu, T., Guestrin, C., Singh, S. (2020). [*Beyond Accuracy: Behavioral Testing of NLP Models with CheckList.*](https://aclanthology.org/2020.acl-main.442/) ACL 2020.
15. <span id="ref-15"></span>Statistisches Bundesamt (2025). [*Gut jede vierte Person in Deutschland hat eine Einwanderungsgeschichte.*](https://www.destatis.de/DE/Presse/Pressemitteilungen/2025/05/PD25_181_125.html) Press release 181, Mikrozensus 2024.
16. <span id="ref-16"></span>Mansfield, C., Paullada, A., Howell, K. (2022). [*Behind the Mask: Demographic bias in name detection for PII masking.*](https://aclanthology.org/2022.ltedi-1.10/) LT-EDI 2022.
17. <span id="ref-17"></span>Lassen, I. M. S., Almasi, M., Enevoldsen, K., Kristensen-McLachlan, R. D. (2023). [*Detecting intersectionality in NER models: A data-driven approach.*](https://aclanthology.org/2023.latechclfl-1.13/) LaTeCH-CLfL 2023.

The model cards are linked in the table in the models section.

<!-- vale on -->
