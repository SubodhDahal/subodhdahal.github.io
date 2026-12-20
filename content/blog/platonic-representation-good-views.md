---
title: "Why a 109M text JEPA aligns with vision models better than a 72B LLM"
description: "A summary and critical read of Balestriero and LeCun's paper that turns the Platonic Representation Hypothesis into a theorem for JEPAs: good and bad views, why next-token prediction counts as a bad-view method, the 42× sample-efficiency result, and what holds up after the critiques."
image: /images/platonic-representation-good-views/rotated-constellations-cover.jpg
alt: "A rose constellation of dots on the left and a blue one on the right, the second a rotated copy of the first, with a curved arrow between them on a dark background"
postDate: 2026-12-20
topic: ai-research
published: false
seo:
  title: "The Platonic Representation Theorem explained: good views, JEPAs and next-token prediction"
tags:
  - paper explainer
  - machine learning
  - representation learning
  - jepa
---

A text model with 109 million parameters, trained only on text, agrees with a vision model about which scenes are similar more than Qwen2.5-72B does. It never saw an image (with one asterisk I'll get to), and it's 660 times smaller.

That's the main result of [Proving and Improving the Platonic Representation Hypothesis with JEPAs](https://arxiv.org/abs/2610.39302) by Randall Balestriero and Yann LeCun, posted at the end of October. Their claim is that the gap comes from which pairs of inputs a model learns to treat as the same thing, and that next-token prediction picks those pairs badly.

I read it because I work with LLMs every day and keep going back and forth on how far next-token prediction can go. My [own bet](#would-i-bet-on-jepas-replacing-llms) is near the end. I haven't trained any of these models: the numbers come from the paper, the 2024 paper it builds on, and the November responses, linked where they appear.

**TL;DR:** The paper proves that separately trained vision and text JEPAs learn the same embedding map up to one rotation if their training pairs describe the same scenes, and it recasts next-token prediction as a JEPA trained on bad pairs that needs far more samples. My read: the theorem is weaker than the title, since it assumes an idealized world and a follow-up finds a hole in its uniqueness step. The practical lesson holds up better: the pairs you train on shape what an embedding model keeps, though a replication suggests the credit belongs more to the paired data than to the JEPA loss. The [scorecard](#where-id-be-careful-with-the-headline) sums up each claim.

## The hypothesis: different models, one map of the world

In 2024, Huh, Cheung, Wang and Isola at MIT published [The Platonic Representation Hypothesis](https://arxiv.org/abs/2405.07987). They noticed that as vision models and language models get bigger, their internal representations agree more, even though they're trained on different data for different jobs.

The name comes from Plato's cave, where prisoners see only shadows of real objects. A photo and a caption are two shadows of the same scene, and the hypothesis says a model trained on either one slowly reconstructs the scene behind them.

<figure class="image">
  <img src="/images/platonic-representation-good-views/one-world-two-models.svg" alt="Diagram. A camera turns one scene, a dog leaping for a frisbee in a park, into a photo, while a person turns it into a caption. A vision model trained on images only and a language model trained on text only each place dog, puppy, cat, frisbee, ball, car and truck in their own embedding space. The maps have matching layouts, and one is the other rotated." />
  <figcaption>Two models that never see each other's data end up with the same map, turned differently.</figcaption>
</figure>

Each model turns its input into a vector, an embedding. The exact coordinates are arbitrary, so only the arrangement counts: dog near puppy, frisbee near ball, car far from both. If two arrangements match after you rotate one, the models have learned the same thing in different coordinates. NLP saw this in 2018, when [English and French word embeddings turned out to differ by a rotation](https://arxiv.org/abs/1710.04087) you could find without any translated pairs.

## The theorem, without the math

Balestriero and LeCun prove the hypothesis for one family of models: JEPAs, short for Joint-Embedding Predictive Architectures. A JEPA's encoder sees two **views** that you declare to be the same thing, a "positive pair", and the loss pulls their embeddings together. A second anti-collapse term keeps the encoder from mapping every input to the same point.

The proof builds on an older spectral result from the same authors. Picture a graph where every input is a dot and every positive pair is an edge. Training with the JEPA loss lays those dots out along the graph's top eigenvectors so well-connected dots sit close together. Because the anti-collapse term whitens the embeddings (equal variance in every direction, zero correlation between axes), the cloud forms a sphere, and the only transformations that keep both the graph's distances and a sphere intact are rotations and reflections.

So a JEPA's map depends only on the graph that its positive pairs build over the world, whether the inputs are pixels or words. If a vision JEPA and a text JEPA get positive pairs that link the same scenes, they solve the same spectral problem in different coordinates, and their answers match up to a rotation.

If some scenes aren't linked at all, each island can rotate independently, a catch that returns in the critiques below. Training doesn't need image-caption pairs: pairs only line up the coordinates afterwards.

## Good views and bad views

Self-supervised learning has circled this question since SimCLR and InfoMin: your augmentations decide what a model throws away. The paper splits positive pairs into two kinds:

- **Good views** are two different observations of the same scene. Two different captions of one photo. Two frames of one video clip.
- **Bad views** are two corruptions of one observation. Two crops of one photo. Two masked copies of one sentence.

<figure class="image">
  <img src="/images/platonic-representation-good-views/good-vs-bad-views.svg" alt="One photo with five illustrative captions. Good views pair a trimmed piece of caption 3 with a trimmed piece of caption 5, which share only the scene. Bad views pair two masked copies of caption 1, which share the scene plus caption 1's wording. Next-token prediction pairs a prefix of caption 1 with its next word, which share the scene plus one writer's style." />
  <figcaption>The same photo, three ways to build positive pairs. Only good views share nothing but the scene.</figcaption>
</figure>

Two masked copies of one caption share the scene and that caption's exact wording. The paper calls that extra shared stuff **nuisance**. The encoder spends embedding dimensions on it, and a rotation can't match those dimensions to anything in image space.

<figure class="image">
  <img src="/images/platonic-representation-good-views/positive-pair-graphs.svg" alt="Three panels of eight dots, four rose captions from scene A and four blue captions from scene B. Good views connect every caption of a scene to every other caption of that scene and never cross scenes. Bad views connect each caption to a copy of itself, with only two links between captions. Next-token prediction makes narrow links inside scenes plus dashed links across scenes." />
  <figcaption>The graph each training method builds over eight captions of two scenes, after Figure 3 of the paper.</figcaption>
</figure>

In graph terms, good views connect every description of a scene in one step. Bad views link different captions only when their corrupted pieces happen to overlap, which takes a lot of data and is why they need scale.

The authors measured the nuisance directly. Flickr30k has five human captions per photo, so you can check how much of a text embedding the photo it describes accounts for:

<figure class="image">
  <img src="/images/platonic-representation-good-views/scene-explained-share.svg" alt="Stacked bar chart. The share of the text embedding that the scene explains is 80 percent for the good-view JEPA, 66 percent for the bad-view JEPA and 61 percent for next-token prediction. The rest encodes the wording of the caption." />
  <figcaption>The three encoders differ only in their positive pairs. The good-view model spends the least room on wording.</figcaption>
</figure>

## Next-token prediction is a bad-view JEPA

This is the claim that got the paper its attention. Split the standard language-model loss into two terms: one pulls the context toward its next token, the other pushes it away from every other token, which does the anti-collapse work. Read that way, next-token prediction is a JEPA whose positive pairs are a prefix and its continuation inside one document.

The analogy is loose, but a prefix and its continuation share their author's style and wording, so a language model should spend dimensions on that nuisance and match vision only slowly, through scale. The authors call this a heuristic prediction and test it.

## Testing it: same model, same data, different pairs

The paper scores agreement two ways. **Mutual nearest neighbors** takes each photo, compares its 10 nearest photos in the vision model's space with its caption's 10 nearest captions in the language model's space, and counts the overlap. Two random models score about 0.01 and the best language model in 2024 reached about 0.16. **Recall@1** (R@1) fits one rotation on about 1,000 image-caption pairs, rotates the image embeddings into text space, and checks how often the nearest of 1,000 captions is the right one, where guessing gets 0.1%.

They train three 33M-parameter BERT-style text encoders on Flickr30k captions (29k photos, five captions each), identical except for their positive pairs, and score each against a frozen DINOv2 vision model:

| Text encoder (33M, Flickr captions) | Mutual 10-NN | R@1 through one rotation |
| --- | --- | --- |
| Good-view JEPA | .232 | 24.6% |
| Bad-view JEPA | .132 | 13.3% |
| Next-token prediction | .122 | 11.8% |

Good views roughly double the retrieval score. The authors also give next-token prediction two captions of one photo glued together, and it only climbs to the bad-view JEPA's level. They read that as "the training method matters, not the data", which is the claim the replication below goes after.

### 42 times fewer samples, and the scoreboard

Scaled up to a 109M BERT-base model on web data, the good-view JEPA needs 21.6 million samples to match what next-token prediction reaches at 900 million: 42× fewer samples, or about 14× fewer tokens. The 42 is looser than it looks, since the authors scored the next-token model only at the end of its run and the two runs used different learning rates and batch sizes. Trained on all 940M images' texts, the JEPA scores higher than every language model the authors tested on the 2024 paper's benchmark:

<figure class="image">
  <img src="/images/platonic-representation-good-views/alignment-scoreboard.svg" alt="Horizontal bar chart of alignment with DINOv2 ViT-B on WIT-1024. Good-view JEPA, 109M parameters: .184. Qwen2.5-72B: .154. Llama-3-70B: .151. CLIP ViT-B/32 text encoder: .124. all-mpnet-base-v2: .118. Next-token prediction on the same encoder and texts: .111. Bad-view JEPA on the same encoder and texts: .088." />
  <figcaption>Alignment with DINOv2 on the 2024 paper's own benchmark.</figcaption>
</figure>

Look at the bottom two rows first. They differ from the top row only in the positive pairs, while the other models differ in architecture and training data as well as size, and they land below everything else. One caveat: .184 is the first seed. A fourth seed, trained with twice the anti-collapse weight, reached only .121, and the mean over all four seeds is .168, still above every language model on the chart.

## Where I'd be careful with the headline

The paper's own limitations section is unusually candid and concedes most of these points. The table sums up each main claim, and the two critiques that matter most get a closer look.

| Claim | What critics found | My read |
| --- | --- | --- |
| JEPAs with good views learn the same map up to one rotation | Li: if pairs only link a scene to itself, the proof says nothing. The experiments don't meet its assumptions | Weaker than the title |
| Spending embedding room on wording costs alignment | The one formal result Li's note leaves unaffected | Holds |
| Good views beat next-token prediction on the same texts | Bernwald: read out differently, paired next-token closes most of the gap | Holds for the data, doubtful for the loss |
| A 109M JEPA beats 72B language models | Two of each image's three web texts came from a captioner that saw images, and the score drops from .107 to .060 without them. One seed scored .121 | Holds on this benchmark, with an asterisk |

### The proof covers an idealized world

The theorem assumes a finite world and infinite data, with observations that each pin down exactly one world state. The authors say no experiment meets these assumptions exactly. A [follow-up paper by Xin Li](https://arxiv.org/abs/2611.16182) finds a sharper problem. In the "good views" graph above, Scene A and Scene B have no edges between them. If pairs only ever link a scene to itself, the graph splits into disconnected islands. The model has no signal that a dog photo is closer to a puppy than to a car, so uniqueness fails. The proof needs positives that link different but related scenes, which real data supplies through partial overlap. The nuisance bound behind the 80/66/61 chart still holds, so the ranking of the three encoders stands while the "same map up to one rotation" guarantee stays in doubt.

### The paper may read out the next-token baseline badly

A [replication by Thomas Bernwald](https://thomasaas.github.io/good-views.html) targets the control behind "the training method matters more than the data". The paper reads the JEPA at its `[CLS]` summary token but averages the next-token model's hidden states across every token, although only the state at the `[SEP]` between the two captions has seen the whole first caption. Reading that one state raised the baseline's R@1 from 13.2% to 24.5%, against 24.6% for the good-view JEPA, and a later update brought paired next-token prediction level with the JEPA on mutual nearest neighbors. These are single-seed runs on the small Flickr setup, but much of the 42× gain may come from the good-view data rather than the JEPA loss: as far as I can tell, the web-scale next-token baseline reads each text on its own and never learns which texts describe the same image.

## Would I bet on JEPAs replacing LLMs?

For language work, no. Code assistants work well enough that I use them, and LLMs draft and translate at a level that was impossible three years ago. The paper's own measure is narrower than that: it checks whether two models agree about which scenes are similar, which says nothing about writing code or following a complex prompt. What counts as nuisance depends on the task. Writing code depends on exact wording, so next-token prediction has good reason to keep those dimensions.

I'm still not convinced that useful means intelligent. LeCun's version is ["don't confuse the superhuman knowledge accumulation and retrieval abilities of current LLMs with actual intelligence"](https://www.linkedin.com/posts/yann-lecun_it-seems-to-me-that-before-urgently-figuring-activity-7197705946201030657-q51E), and to me the missing part is predicting consequences and planning around them.

One number of his stuck with me. By [his estimate](https://www.youtube.com/watch?v=yUmDRxV0krg), a four-year-old has taken in about 10^14 bytes through their eyes, roughly the size of a big LLM's training text. The kid works out gravity from that. LLMs still trip over physics a toddler gets right by accident.

LeCun wants to fix that with a world model, a system that learns an internal simulation of how things behave. JEPA is his way of building one: if you can't predict everything, predict what matters.

Matching captions to photos doesn't require planning, so this paper leaves that bigger idea untested. But for robotics or factory automation, I doubt token prediction is enough on its own. I'd bet on some kind of world model there, and I'm much less sure it will be a JEPA.

## What I take from it

If you build with embeddings, two practical habits jump out of this paper and its replications.

First, decide which texts you call "the same thing" before you tune anything else. Training an embedding model means telling it which pairs of inputs should end up close together, and the paper shows that choice outweighs the usual knobs. Pairing two different captions of one photo, instead of two masked copies of one caption, roughly doubled alignment with the vision model, while changing the width or the masking rate barely moved it. For a search or RAG embedding model, my reading is to pair different phrasings of the same thing, such as two descriptions of one product, and not two corrupted copies of one sentence. The paper tests this only on captions and photos.

Second, inspect the readout before you trust any embedding benchmark. Bernwald only changed which hidden state he pulled from a checkpoint, and the baseline's retrieval score nearly doubled.

The real bottleneck is still where good views come from at web scale. Next-token prediction works on any pile of raw text, while good views need to know which texts describe the same scene. This paper borrowed that grouping from human captions or an image-captioning model. Video frames and parallel translations come with good views built in, and the paper tests neither.
