---
title: "Keeping names in German text out of LLM prompts: an independent test of 14 open models, and the pair I'd run"
description: "An independent test of 14 open PII and NER models on person names in German text, including vendor models on data their makers didn't tune for: which ones leak, which pair to run, what a staff list from HR adds, and how I'd roll the step out in front of an LLM."
canonical_url: "https://subodhdahal.com/blog/german-name-redaction-benchmark/"
---

> Index of every page on this site: [llms.txt](https://subodhdahal.com/llms.txt)

Every team that puts an LLM on top of internal notes, tickets or e-mail has to answer one question before launch: **does a person's name get through?** A summary of a planning meeting needs to know that one person pushed back on the deadline. It doesn't need that person's name.

I hit this question with my own work notes, which I query through an agent I've customized ([pi](https://pi.dev/)). Colleagues' names are the part I don't want to send to a model provider, so I wanted an open model that strips them locally, before any text leaves the machine. For names in German text, though, nearly every number I could find came from the people who sell the model, and a [German roundup from November](https://tokenstrom.de/posts/namen-raus-bevor-die-cloud-sie-sieht-sieben-schwarz-kis-fur-deutsch-im/) found that each model scores best on its maker's own data.

So I ran my own test, with no model or redaction product to sell: 14 open models on synthetic business documents, real German news text and two sets of hard cases I built.

Vendor numbers held up for some models and not for others. Three German PII models score 99.7% or higher on their maker's own benchmark. On real German news text, one of them stays level with the best model in the test, and the other two protect 89.1% and 49.7% of names.

The answer is two models and a list the company already has. The best-scoring pair, Flair's German tagger plus nobody-pii-de, leaks under half as many names as the best single model on real news text. Flair's license is unclear, though, so the pair to put into production first is the commercial pair, GLiNER2 plus nobody-pii-de, which comes close. Matching against a staff list from HR then cuts what's left by about a third, in under a millisecond per document. The [lessons that carry over](#what-carries-over-beyond-german-text) apply to other AI features, even if you never redact a name in German text.

I designed the evaluation: the models, the datasets, the scoring rule and the pass rule for every experiment. Claude Opus 5.5 wrote the code under those rules, about 4,500 lines of Python in four days. Keeping the agent from flattering the results needed [rules of its own](#how-i-kept-an-ai-agent-from-flattering-the-results). A [companion post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/) has the method and the detailed results.

## What redaction looks like on meeting-note text

These three lines are separate texts from my German test set, the kind of lines meeting notes and e-mails are full of:

```text
Anwesend waren Frau Kraft, Herr Stein und Herr Busch.
CC: Lea Hoffmann; Paul Graf; Eda Aydın
LG Katha
```

The best-scoring pair, Flair + nobody-pii-de, masks every name:

```text
Anwesend waren Frau █████, Herr █████ und Herr █████.
CC: ███ ████████; ████ ████; ███ █████
██ █████
```

Kraft, Stein and Busch are also ordinary German words (strength, stone, bush), and three of the weaker models let "Kraft" through. "Katha", short for Katharina, signing off after "LG" (liebe Grüße, best wishes), is the hard one. With nothing around it but a greeting, a nickname gives a model almost nothing to go on, and four of the 12 German models leaked it, Flair among them. nobody-pii-de caught it and took the "LG" along, which doesn't cost anything.

Before the text goes out, each masked name becomes a numbered placeholder, so the LLM can still tell the seven people apart:

```text
Anwesend waren Frau PERSON_1, Herr PERSON_2 und Herr PERSON_3.
CC: PERSON_4; PERSON_5; PERSON_6
PERSON_7
```

That's step 2 of the [pipeline further down](#how-id-run-redaction-before-the-llm-call). This post measures step 1, finding the names, because everything after it depends on it. A name the detector misses goes to the LLM as is, whatever the placeholder scheme.

### Why names in German text trip up PII models

A **PII** (personally identifiable information) model finds the pieces of text that point to a specific person, such as names, e-mail addresses or IBANs, so a pipeline can mask them. **NER** (named entity recognition) models are older and weren't built for privacy, but "person" is one of their standard labels, so they can redact names too.

Most PII models learn from English data and get scored on English benchmarks. German text breaks them in ways English benchmarks rarely test:

- Surnames that are ordinary nouns: Herr Koch, Frau Wolf, Herr Richter (cook, wolf, judge).
- Genitive forms glued to the name: "Müllers Antrag" (Müller's application), "Ahmeds Fahrrad" (Ahmed's bike).
- Titles stacked in front: "Frau Dr. rer. nat. Ingrid Wendt".
- Umlauts written out by systems that can't store them: Mueller, Schroeder, or just Muller.

Names in German workplaces aren't only traditionally German ones, and the grammar traps hit every one of them. The test also includes Turkish, Polish, Arabic, Vietnamese, Ukrainian and other names.

I score only names, because names are what fills meeting notes. And I count a name as protected only when the model masks every character of it. "Ayşe <span>

PER

</span>

" still hands the LLM a first name.

## The decision on one page

These models come up again and again below:

- **nobody-pii-de**: a German fine-tune of GLiNER multi from an [open-source redaction project](https://github.com/naeyn/nobody), trained on synthetic German documents. GLiNER models are zero-shot: you give them label names like "person" and they find matching spans.
- **Tarn**: Syntriq's three German PII models (base, large and a GLiNER version), trained on data from the same generators as Syntriq's own benchmark.
- **GLiNER2**: Fastino's multilingual zero-shot PII model.
- **Flair**: Flair's German NER tagger, a classic model trained on news text.

A **pair** means running two models and masking anything either one flags. The **best-scoring pair** is Flair + nobody-pii-de. The **commercial pair** is GLiNER2 + nobody-pii-de, whose licenses both allow commercial use.

<table>
<thead>
  <tr>
    <th>
      If you…
    </th>
    
    <th>
      Run
    </th>
    
    <th>
      Names leaked: business documents / real news
    </th>
    
    <th>
      Precision on real news
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Need licenses that allow commercial use
    </td>
    
    <td>
      Commercial pair: GLiNER2 + nobody-pii-de
    </td>
    
    <td>
      4 of 2,957 / 54 of 1,639
    </td>
    
    <td>
      38%
    </td>
  </tr>
  
  <tr>
    <td>
      Have the Flair team's OK for commercial use, or don't need it
    </td>
    
    <td>
      Best-scoring pair: Flair + nobody-pii-de
    </td>
    
    <td>
      2 / 46
    </td>
    
    <td>
      86%
    </td>
  </tr>
  
  <tr>
    <td>
      Can only run one model
    </td>
    
    <td>
      nobody-pii-de (or Tarn GLiNER)
    </td>
    
    <td>
      9 / 114
    </td>
    
    <td>
      87%
    </td>
  </tr>
</tbody>
</table>

*Precision is the share of masked spans that touch a real name. At 38%, most of what the first pair masks is harmless words.*

**Put the commercial pair into production first.** The best-scoring pair leaks fewer names on real news text and masks far less harmless text. But Flair's German model card states no license, and Flair lists the model in a collection marked "Noncommercial use only", so don't build a company feature on it without asking. Ask the Flair team, and switch if they say yes. Until then, the commercial pair costs 8 more leaked names in 1,639 and masks a lot more text, most of it pronouns.

Whichever row fits, the rest of the decision looks like this:

- **Staff list:** Add one. A staff-list matcher fed from the HR system or the identity provider cut leaks on real news text from 46 to 31 on top of the best-scoring pair, and from 54 to 31 on top of the commercial pair.
- **Build or buy.** The one commercial German option I found, InnoGE's deckname, comes as a licensed container with no public weights, so no one can test it before signing. The open models are free, but you own the vendor's work: pinning versions, re-running regression tests before each update and checking licenses. Start with the open models, because you can repeat this test on your own text first, and ask InnoGE for an evaluation license.
- **Running cost.** On one mid-range consumer GPU, the commercial pair takes about 100 ms per document and the best-scoring pair about 120 ms, roughly 30,000 documents an hour per card. On a laptop CPU, each model takes 0.8 to 1.3 seconds per document: fine for a nightly batch, too slow for chat. The staff list adds under a millisecond.
- **Remaining risk.** Either pair with the staff list still let 31 of 1,639 real names through. Redaction shrinks how many people the LLM sees, by a lot, but the text isn't anonymous, and the placeholder mapping makes it pseudonymized personal data under GDPR.
- **Who to involve.** The data protection officer, because redacted text is still personal data. In Germany, the works council, if the text comes from employees' meetings ([why](#meeting-transcripts-works-councils-and-gdpr)). And whoever runs the HR system or the identity provider, for the staff list.
- **Rollout:** In phases, starting with redaction on real text that goes nowhere, with an exit criterion agreed with the data protection officer before each step. Start with a limit of at most 2 leaked names per 100, in company text checked by hand. [The rollout plan](#how-id-roll-it-out) has the details.

A pair doubles the latency. When the output goes to an LLM, pay it, because nothing brings a leaked name back.

## What carries over beyond German text

The model names in this post will date quickly. These lessons won't, and they apply to any model that sits in front of an LLM, whether it filters PII, flags prompt injection or routes tickets.

- **Vendor models:** Test them on data the vendor didn't make. Tarn large is the example in this post. Before anything goes into production, the number that counts is the one from the company's own text, which is why the [rollout](#how-id-roll-it-out) starts there.
- **Metric:** Pick it from the failure you're afraid of. The LLM still reads a half-masked name, so this post counts a name as protected only when the model masks every character.
- **Pairs:** Combine models that miss different things. The top four models tie on real text but miss different names, and running two of them more than halved the leaks. A second model gets you further than tuning the first.
- **Existing data:** Use what the company already has. The cheapest gain in this post is a lookup against the staff list HR already keeps. Before training or buying something, check which systems already know the answer.
- **AI-written evaluations:** Put the rules in the process. An agent makes it cheap to rerun and re-pick until the numbers look good, so write the rules down before the runs. [The next section](#how-i-kept-an-ai-agent-from-flattering-the-results) has them.

## How I kept an AI agent from flattering the results

Building an evaluation with an AI agent is fast, and it has one obvious failure mode. When code is this cheap to change, it's easy to rerun and relabel until the numbers say what you hoped, and the agent will help with every step. Telling it not to isn't enough, so I put the rules where neither of us could drift past them:

- **Test data:** The agent generated it, and I reviewed every text. Claude Opus 5.5 wrote the two challenge sets as well as the code, and I checked every text and label in them.
- **Decision rules:** They came before the runs they applied to. The label-rewording test had its pass rule written down before the first run, and it failed. I picked pairs on a dev split, a slice of GermEval kept apart from the test data, before I saw their test numbers. I fixed the staff-list coverage levels before the matcher ran. The method post lists the few choices I made after seeing results.
- **Raw predictions:** Every run saves them. Pairs, thresholds and the staff list are all scored from those saved outputs. Every derived number comes from the same model runs.
- **One scoring module with hand-checked tests** produces every metric, so a definition can't drift between tables.
- **Surprising results:** I check them against a reference. When Tarn large leaked half the names in news text, I ran the model card's own `transformers` pipeline on 150 of the names my run missed before I believed it. It missed all 150 too.
- **I pin every model revision, and one command regenerates every number** in this post.

My post on [agent guardrails](https://subodhdahal.com/blog/agent-guardrails-environment-state/) came to the same conclusion: an agent drifts from a rule it only reads, and holds to a rule built into the setup.

On a team, these rules belong in the default process for any model change: the pass rule goes into the pull request before the run, the raw predictions get saved next to the report, and a surprising number needs a reference check before anyone acts on it. AI agents make it cheap for everyone on a team to produce numbers. The process has to make it as cheap to trust them.

## Results: single models, vendor claims, pairs and the staff list

### German text: the top models tie on news, and Syntriq flatters the synthetic-trained ones

Four datasets, in short. **Syntriq** is 687 synthetic German business documents with 2,957 names, built by the maker of the Tarn models from the same generators as their training data. **GermEval** is 5,100 real German Wikipedia and news sentences with 1,639 names, the only real text here. **The challenge sets** are two small sets of hard cases I built, one German (160 names) and one English (168). The [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#data) has the details.

**Leak-free recall** is the share of names with every character masked. **Precision** is the share of masked spans that touch a real name.

<table>
<thead>
  <tr>
    <th>
      Model
    </th>
    
    <th>
      Syntriq
    </th>
    
    <th>
      GermEval
    </th>
    
    <th>
      German challenge
    </th>
    
    <th>
      GermEval precision
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        flair-ner-german-large
      </code>
    </td>
    
    <td>
      97.6
    </td>
    
    <td>
      <strong>
        93.7
      </strong>
    </td>
    
    <td>
      95.6
    </td>
    
    <td>
      95.3
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        nobody-pii-de
      </code>
    </td>
    
    <td>
      99.7
    </td>
    
    <td>
      93.0
    </td>
    
    <td>
      96.2
    </td>
    
    <td>
      86.9
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        tarn-german-pii-gliner-base
      </code>
    </td>
    
    <td>
      99.9 🏠
    </td>
    
    <td>
      92.7
    </td>
    
    <td>
      <strong>
        99.4
      </strong>
    </td>
    
    <td>
      88.5
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        fastino-gliner2-pii-multi
      </code>
    </td>
    
    <td>
      97.8
    </td>
    
    <td>
      92.6
    </td>
    
    <td>
      <strong>
        99.4
      </strong>
    </td>
    
    <td>
      38.2
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        tarn-german-pii-base
      </code>
    </td>
    
    <td>
      99.7 🏠
    </td>
    
    <td>
      89.1
    </td>
    
    <td>
      97.5
    </td>
    
    <td>
      86.4
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        tarn-german-pii-large
      </code>
    </td>
    
    <td>
      99.7 🏠
    </td>
    
    <td>
      49.7
    </td>
    
    <td>
      90.0
    </td>
    
    <td>
      <strong>
        95.6
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        openai-privacy-filter
      </code>
    </td>
    
    <td>
      78.8
    </td>
    
    <td>
      30.3
    </td>
    
    <td>
      77.5
    </td>
    
    <td>
      60.5
    </td>
  </tr>
</tbody>
</table>

*Leak-free recall and precision in percent, sorted by GermEval. 🏠 marks a model on its maker's own benchmark. The method post has all 12 German models.*

**On real text, the top four protect the same share of names.** Flair, nobody-pii-de, Tarn GLiNER and GLiNER2 are within 1.1 points of each other on GermEval, and a name-by-name comparison can't separate any of them from Flair. They miss different names, though: GLiNER2 protects 56 names that Flair leaks, and Flair protects 74 that GLiNER2 leaks. That's what makes pairs work.

**Their precision differs a lot more.** GLiNER2 drops to 38% on GermEval. Most of what it masks by mistake is pronouns ("er", "sie") and words like "Mutter". That doesn't leak anything, but once "er" and "sie" disappear, an LLM summarizing a meeting loses track of who agreed to what. Don't run GLiNER2 as the only model before an LLM call.

**The classic German NER baseline is hard to beat.** Flair's German tagger is an older model trained on news, and it's first on GermEval, ahead of every PII model built for the job. I didn't expect that going in. The Flair library hasn't had a release since [February 2025](https://pypi.org/project/flair/), though, and it pins `transformers` below version 5. In a pair that's manageable: pin it, run it in its own container, and keep the commercial pair ready as the fallback.

**Skip the OpenAI Privacy Filter for German.** Its model card calls it "primarily English", and it protects 30% of names on GermEval.

### Vendor models on data their makers didn't tune for

<figure className="image">

![Dumbbell chart of leak-free recall on Syntriq and on GermEval for twelve German models, sorted by GermEval. Tarn large falls from 99.7 percent on Syntriq to 49.7 percent on GermEval.](https://subodhdahal.com/images/german-name-redaction-benchmark/vendor-models-home-vs-germeval.png)
  <figcaption>

Each row joins a model's Syntriq score (blue) and its GermEval score (orange). The longer the line, the more the model depends on Syntriq-like text.

</figcaption>
</figure>

Syntriq's [dataset card](https://huggingface.co/datasets/syntriq/german-pii-benchmark) says building the benchmark and the Tarn models from the same generators gives them "a home advantage on this set". All three Tarn models score 99.7 to 99.9% there. Off that home ground they split:

- **Tarn GLiNER holds up**: 92.7% on GermEval, level with Flair, and 99.4% on my German challenge set.
- **Tarn base drops to 89.1%**, about 1 leaked name in 9 on news text. It's the fastest transformer model in the test, but I wouldn't trade leaks for speed in front of an LLM.
- **Tarn large:** It leaks half the names. It misses plain news mentions like "so Hirsch", and all eight genitives in my challenge set ("Müllers", "Ahmeds", "Peter Wagners"). Syntriq's leaderboard ranks it first.

nobody-pii-de isn't Syntriq's, and it scores 99.7% on Syntriq anyway, then drops to 93.0% on GermEval like Tarn GLiNER. I think Syntriq rewards any model trained on synthetic business documents, whoever made it. So trust GermEval and the challenge sets more for real text, and ask any vendor for numbers on data they didn't generate.

nobody-pii-de also comes from a young project, started in July 2026, which would normally make me cautious. What tips it for me is its [model card](https://huggingface.co/naeyn/nobody-pii-de), which reports where the model loses and calls its own leakage result "a thin pass". I trust a card that reports its losses more than a leaderboard that reports only its best numbers.

### Running two models: under half the leaks on news text

The top models miss different names, so I tried running them in pairs, scored from each model's saved predictions. I chose the pairs on a dev split before looking at any test number. The [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#choosing-the-pair-on-the-germeval-dev-split) has the rules, including the one I wrote after seeing the dev table.

<table>
<thead>
  <tr>
    <th>
      Dataset
    </th>
    
    <th>
      Best single model
    </th>
    
    <th>
      Flair + nobody-pii-de
    </th>
    
    <th>
      Flair + GLiNER multi
    </th>
    
    <th>
      GLiNER2 + nobody-pii-de
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Syntriq (2,957 names)
    </td>
    
    <td>
      4 (Tarn GLiNER 🏠)
    </td>
    
    <td>
      <strong>
        2
      </strong>
    </td>
    
    <td>
      16
    </td>
    
    <td>
      4
    </td>
  </tr>
  
  <tr>
    <td>
      GermEval (1,639 names)
    </td>
    
    <td>
      103 (Flair)
    </td>
    
    <td>
      <strong>
        46
      </strong>
    </td>
    
    <td>
      49
    </td>
    
    <td>
      54
    </td>
  </tr>
  
  <tr>
    <td>
      German challenge (160)
    </td>
    
    <td>
      1 (GLiNER2, Tarn GLiNER)
    </td>
    
    <td>
      1
    </td>
    
    <td>
      1
    </td>
    
    <td>
      <strong>
        0
      </strong>
    </td>
  </tr>
  
  <tr>
    <td>
      GermEval precision
    </td>
    
    <td>
      95.3 (Flair)
    </td>
    
    <td>
      <strong>
        85.7
      </strong>
    </td>
    
    <td>
      55.4
    </td>
    
    <td>
      37.9
    </td>
  </tr>
</tbody>
</table>

*Leaked names, fewer is better. Last row in percent, higher is better.*

On GermEval, the best-scoring pair protects 57 names Flair alone leaks and loses none. It ties Flair + GLiNER multi on leaks and masks under a quarter as much harmless text. A pair inherits both members' false positives. GLiNER2's pronoun habit drags any pair it's in down to 38% precision. Pick the partner on precision as well as leaks.

I also tried to get one model to the pairs' leak counts, by rewording GLiNER2's labels and by lowering thresholds. Neither got there, and lowering a threshold masks far more harmless words than names. Both experiments are in the [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#tuning-one-model-gets-you-less-than-adding-a-second).

### A staff list cuts what's left by a third

A notes assistant has something no off-the-shelf model has: it can know who works at the company. So I added a staff-list matcher on top of the models. It masks every name in the staff list, ignores case, treats Müller, Mueller and Muller as the same name, and catches "Müllers", "H.-J. Wiese" and "Thies, Gerhardt".

I don't have a real staff list for these datasets, so I simulated one. Every dataset comes with an answer key that marks each person name (in benchmark jargon, the gold names), and I put 80% of those people in the staff list. The rest stand for customers and other outsiders the company doesn't know.

<table>
<thead>
  <tr>
    <th>
      Setup, GermEval
    </th>
    
    <th>
      Leaked without staff list
    </th>
    
    <th>
      Leaked with staff list
    </th>
    
    <th>
      Precision
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      GLiNER2
    </td>
    
    <td>
      121
    </td>
    
    <td>
      47
    </td>
    
    <td>
      38.2 → 28.0
    </td>
  </tr>
  
  <tr>
    <td>
      Flair + nobody-pii-de
    </td>
    
    <td>
      46
    </td>
    
    <td>
      31
    </td>
    
    <td>
      85.7 → 44.6
    </td>
  </tr>
  
  <tr>
    <td>
      GLiNER2 + nobody-pii-de
    </td>
    
    <td>
      54
    </td>
    
    <td>
      31
    </td>
    
    <td>
      37.9 → 27.6
    </td>
  </tr>
  
  <tr>
    <td>
      Flair + GLiNER multi
    </td>
    
    <td>
      49
    </td>
    
    <td>
      <strong>
        26
      </strong>
    </td>
    
    <td>
      55.4 → 35.0
    </td>
  </tr>
</tbody>
</table>

The cost is more masked harmless words, because the matcher ignores context. With a colleague called Koch on the list, it also masks "der Koch" (the cook). For meeting notes, take the trade. A masked "der Koch" costs the LLM one word, and no one can unsend a leaked name. Check in phase 1 of the rollout whether the summaries still read well, and drop the list for document types where it masks too much.

Read the commercial pair's summaries most closely. With the staff list, about three in four of its masked spans are harmless words. GLiNER2's [label descriptions](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#label-descriptions-cut-gliner2s-pronoun-habit-at-a-cost) are the first fix to try there: on the dev split they cut its over-redaction by 40%, at about one more leaked name in a hundred.

### Genitives, initials and ambiguous first names leak most

<figure className="image">

![Heatmap of leak-free recall per hard-case slice and model on the German challenge set, with the five pairs in the last five columns](https://subodhdahal.com/images/german-name-redaction-benchmark/german-challenge-set-heatmap.png)
  <figcaption>

German challenge set, leak-free recall per slice. Darker is better. Columns after the white gap are the pairs.

</figcaption>
</figure>

The weak spots weren't where I expected. Common-noun surnames (Koch, Wolf, Richter) were fine for most of the GLiNER models. Genitives were not: the OpenAI filter caught 1 of 8, and Tarn large none. Initials and lowercase or OCR-damaged text cost almost every model something. The best-scoring pair's one German leak is the sentence built for exactly this: "Herr Richter ist kein Richter, sondern unser Steuerberater" (Mr Richter isn't a judge, he's our tax adviser).

Plenty of companies in Germany also work in English, so I built an English set too. Code-switching ("Moin Jens, can you check the PR") turned out to be easy. Ambiguous first names were the hard part: "Jan is on holiday until Jan 15" and "ok kai merged it" leaked from 11 of 14 models, including the best-scoring pair. That's a case for the staff list, which would mask a colleague called Jan, and the month along with him. The [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#english-text-from-teams-in-germany) has the English results.

## Why I didn't stop at Presidio or a local LLM

Whenever I describe this setup, someone asks why I didn't use Microsoft's Presidio, or ask a local LLM to do the redaction.

**Presidio is the plumbing, and its name detector for German is spaCy.** [Presidio](https://github.com/data-privacy-stack/presidio) finds names with whichever NER model you plug into it, and its [German recipe](https://github.com/data-privacy-stack/presidio/blob/main/docs/recipes/german-language-support/README.md) uses spaCy, which it says hasn't been formally evaluated on German. spaCy's larger German model protects 85.5% of GermEval names, 8 points behind Flair. So use Presidio for its pattern recognizers and anonymizer, and swap in nobody-pii-de through its built-in `GLiNERRecognizer`. Its defaults differ from my runs (a 0.3 threshold and 250-character chunks, against 0.5 and 1,000), so re-run the challenge sets after the swap.

**A local LLM is a candidate for a third detector, and I didn't test one this round.** The closest study I found, [Herlt et al.](https://www.scitepress.org/Papers/2026/144903/144903.pdf), ran open LLMs over 100 real German customer e-mails. The best one needs 14 to 17 gigabytes of GPU memory, and my card has 8. Its models also corrected spelling while anonymizing, and a placeholder pipeline needs exact character positions. The authors got their headline 99% by rewriting the prompt to fix failures in the same 100 e-mails they then scored, which is the trap my [agent rules](#how-i-kept-an-ai-agent-from-flattering-the-results) exist to stop.

An LLM still belongs on the list, next to a pair rather than instead of one. [DeidSharp](https://arxiv.org/abs/2611.12709) found 95.6% of identifiers in English clinical notes with a local LLM alone, and 98.7% with an NER model added, the same effect as the pairs here. When it asked the LLM to double-check its own findings, the LLM threw away a quarter of the real ones. So let an LLM add spans to what the pair masks, and never let it veto one.

## How I'd run redaction before the LLM call

<figure className="image">

![Flow diagram. Inside the company, meeting notes, tickets and e-mail go through step 1, finding the names with a pair of models and the staff list, which is the step this benchmark tests. Step 2 swaps each name for a placeholder such as PERSON_1, and the mapping table stays inside the company. Step 3 is the hosted LLM outside the company, which sees PERSON_1 but never the name. Step 4 puts the real names back before the user sees the answer.](https://subodhdahal.com/images/german-name-redaction-benchmark/redaction-pipeline.svg)
  <figcaption>

Only step 3 happens outside the company, and it only ever sees placeholders.

</figcaption>
</figure>

A notes assistant that keeps the LLM useful while hiding names works in four steps:

1. Find the names locally, before anything leaves the company's systems.
2. Replace each person with a numbered placeholder (`PERSON_1`, `PERSON_2`), use the same placeholder for every mention of that person, and keep the mapping locally.
3. Send the redacted text to the LLM.
4. Put the real names back into the answer before showing it.

Numbered placeholders work better than one generic mask. A [study from Microsoft Germany](https://arxiv.org/abs/2609.11335) compared both on GPT-4o mini: on a reasoning benchmark, the score went from 0.73 on the original text to 0.70 with placeholders and 0.52 with plain redaction. Even with placeholders, retrieval-heavy tasks lost 30 to 60 points, so redaction always costs some answer quality, and that cost belongs in the decision too.

Steps 2 to 4 already have good production write-ups, such as Mehran Toosi's [Privacy Guard](https://mehran.dk/blog/privacy-guard) and Maxence Labbé's [gateway](https://maxence-labbe.fr/en/articles/anonymize-before-inference/). Both use an off-the-shelf detector for step 1, the part this benchmark measures.

An assistant that searches notes has one more decision to make: where to keep the names. Replace them before indexing, and "what did Jens say about the invoice?" finds nothing. Keeping names in a local search index and replacing them only right before the LLM call keeps name search working, as long as the index stays inside the company.

### How I'd roll it out

A benchmark says how models do on someone else's text. The rollout has to find out how they do on yours, before anyone depends on them. Go in three phases, each with an exit criterion agreed with the data protection officer before it starts.

Propose a limit of at most 2 leaked names per 100, measured by hand on the company's own text. That's about what either pair with the staff list leaked on GermEval. A sample of 1,000 names pins it down well enough to decide on: an observed 2% means the true rate is probably between 1.3% and 3.1% (a 95% interval). The data protection officer may well push the limit lower. Either way, the limit goes in writing before the first sample, so the result can't move the bar.

The limit applies to the last 1,000 hand-checked names, never to one week. At a true leak rate of 1.5%, comfortably under the limit, about one week of 250 names in five still goes over 5 leaks by chance. A rule that reacts to single weeks would roll back a working system every month or two, and people stop taking an alarm seriously once it goes off for nothing.

1. **Redact without calling the LLM.** Run the pair and the staff list over a sample of real documents, keep the LLM calls switched off, and have someone read the redacted output by hand. This gives the leak rate on the company's own text, which is the number the GermEval results can only estimate. Leaked names go into the regression set.
*Exit:* at least 1,000 hand-checked names, at most 20 of them leaked, and none of the leaks spelled exactly as in the staff list. The matcher should catch every one of those, so a leak there is a bug to fix first.
2. **One pilot team.** Turn on the LLM calls for one team that agreed to it, with a way to flag a name that got through and a hand-checked sample of at least 250 names a week. The challenge sets plus the pilot's leaks become the test that runs before any model or label change.
*Exit:* at least four weeks and 1,000 hand-checked names, at most 20 of them leaked, every flagged name triaged within the week, and logs showing that every document sent to the LLM had a completed redaction run.
3. **Default for everyone**, with the same weekly sample.
*Rollback:* if more than 20 of the last 1,000 hand-checked names leaked, if more than 10 of one week's 250 leaked, or if the number of masked names per document drops suddenly, switch the LLM calls back to the pilot team only until someone finds the cause. The weekly ceiling is twice the limit, so it catches a broken update within a week and fires by chance about once in 75 weeks at a true rate of 2%.

A few safeguards around the models matter as much as the models themselves once real notes go through it:

- **Fail closed.** If the detector crashes or times out, the text doesn't go to the LLM. A redaction step that skips itself under load without telling anyone is dangerous, because everyone downstream assumes it ran.
- **Logging:** Log counts, not names. Record how many spans each model and the staff list masked per document, and keep the mapping table out of the logs. A sudden drop in masked names per document is the cheapest alert for a broken model update or a new document format.
- **Model changes:** Pin the models and gate changes on the hard cases. The best-scoring pair gets through both challenge sets in about 15 seconds of GPU time, so the check can run in CI.
- **Nicknames:** Feed them into the staff list. The HR system knows Katharina, but people sign off as Katha. Display names from the chat tool or the identity provider would cover it whichever model you run.

Placeholder consistency is the next thing to get right. "Frau Wolf", "Wolf" and "Wolfs" all have to become the same `PERSON_n`, and I haven't measured how well that works yet.

### Meeting transcripts, works councils and GDPR

A meeting transcript is the hardest text to send out, because an assistant that can answer who said what and who disagreed turns a record of the meeting into an analysis of the people in it ([Boddenberg](https://www.boddenberg.de/teams-betriebsrat/)). In Germany, the works council co-determines any technical system suited to watching employees' behavior or performance (§ 87(1) No. 6 BetrVG), whatever the employer intends, and [Haufe](https://www.haufe.de/id/beitrag/ki-automatisierte-transkription-von-interviews-und-meetings-3-mitbestimmung-HI16235347.html) expects meeting transcription to fall under it. So bring the works council in at the start, with the redaction step as part of the proposal.

GDPR points the same way: process personal data only when the task needs it, and [Bitkom notes](https://www.bitkom.org/sites/main/files/2026-02/bitkom-leitfaden-kuenstliche-intelligenz-und-mitbestimmung.pdf) that an AI tool can often do the same job on pseudonymized data. That matters for adoption, too. Of the companies in Germany that considered AI and still don't use it, 61% name data protection as a reason ([Destatis, November 2026](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_408_52911.html)).

Removing names doesn't make text anonymous, though. The German data protection authorities [say so directly](https://datenschutzkonferenz-online.de/media/oh/20240506_DSK_Orientierungshilfe_KI_und_Datenschutz.pdf), and the [Hamburg authority's example](https://datenschutz-hamburg.de/fileadmin/user_upload/HmbBfDI/Datenschutz/Informationen/20231113_Checkliste_LLM_Chatbots.pdf) is a request for a reference letter for "a customer adviser at car dealer X", which doesn't mention anyone by name and still identifies one person. So I treat name redaction as one layer that cuts down what leaves the company, alongside the rest of the data protection work.

## Limitations

The full list is in the [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#limitations). The ones that matter most for the recommendation:

- **Challenge sets:** They're small, and I reviewed them myself. My German is at B2 level, so a native speaker might still find unnatural phrasing or labels I got wrong. With 160 to 170 names, one miss moves recall by about 0.6 points.
- **Synthetic data:** Syntriq and both challenge sets are synthetic. GermEval is real but isn't business text.
- **Best-scoring pair:** It came from a rule I wrote after seeing dev results, though before any test number. The rule I fixed in advance picks Flair + GLiNER multi, which leaks about as many names on news text and masks over four times as much harmless text.
- **Vendor models run as bare models**, without the rules and boundary fixes of their full pipelines. InnoGE's deckname isn't in the test at all.
- **Staff list:** I simulated it from the datasets' gold names. A real staff list wouldn't match them this neatly.
- **Peer review:** None yet. The code and raw predictions are public so anyone can check it.

## What I'd do with a team and a quarter

This benchmark is one person's work, with an AI agent writing the code. With a small team and a quarter, I'd spend the time on the gaps that limit where the recommendation applies, in this order:

1. **Real business text with real labels.** Mark the names in [CodE Alltag](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#what-others-have-measured), a public set of donated German e-mails, or better, in a sample of the company's own documents, with the data protection officer's approval. Every number behind the recommendation today comes from news text or synthetic documents.
2. **A native speaker reviewing the challenge sets**, and a second annotator on a sample so I can report agreement. Right now one person with B2-level German decided what counts as a name.
3. **A name-swap test across name origins.** Put the same sentences through every model with names from different backgrounds, the way published bias studies do. My challenge sets have only 13 international names each.
4. **A real staff list** from an identity provider, with display names and nicknames, in place of the one simulated from gold names.
5. **Step 2 of the pipeline**: measure whether "Frau Wolf", "Wolf" and "Wolfs" end up with the same placeholder, and what a wrong merge costs the LLM's answer.
6. **The full vendor pipelines**, not just the bare models, and deckname if InnoGE grants an evaluation license.
7. **A local LLM as a third detector**, scored on the same test with the prompt fixed before the first run.

The first two would change the most. A different winner on real business mail is the outcome I can't rule out with the data I have.

## Conclusion

I started with one question: which open model should strip names from German company notes before they go to an LLM. The answer is two models and a staff list. Run the commercial pair now, switch to the best-scoring pair if the Flair team clears its license, and roll out in phases that measure the leak rate on the company's own text before anyone relies on it. None of this gets to zero. It still cuts what the LLM sees from every name in every meeting to about 2 in 100, which is why a redaction step belongs in front of any LLM that reads customer or colleague names.

The second question came up along the way: do the vendors' numbers hold up on data they didn't tune for? Not for every model. Tarn GLiNER and nobody-pii-de stay level with Flair, a news tagger from years ago, while Tarn base drops to 89.1% and Tarn large leaks half the names. The leaderboard ranks Tarn large first, and it can't tell you which of these you're getting.

That's the part I'd take to any model that sits in front of an LLM. Test it on text its maker didn't produce. Pick the metric from the failure you're afraid of. Pair it with a model that misses different things, and check what the company already knows before training anything. And when an agent produces the numbers, write the rules down before it runs.

On my own, I'm starting with the first and fourth items on the [team-and-a-quarter list](#what-id-do-with-a-team-and-a-quarter): real German e-mail, and consistent placeholders. If InnoGE lets me test deckname, it goes on the same test.

The code, pinned model revisions, challenge sets and raw predictions are in the [german-name-redaction-bench repository](https://github.com/SubodhDahal/german-name-redaction-bench), under the MIT License. `piibench report` regenerates the numbers in this post, and the [method post](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/#reproducing-the-results) explains how to run it.

## Sitemap

See the full [sitemap](https://subodhdahal.com/sitemap.md) for all pages.
