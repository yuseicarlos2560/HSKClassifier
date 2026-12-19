# HSK Lens

HSK Lens is a free, browser-based tool for estimating the HSK 3.0 difficulty of Chinese texts. It is designed for Chinese-as-a-second-language teaching, materials preparation, and research.

The analyzer uses vocabulary lists, level-tagged grammar patterns, sentence length, and clause complexity. Every estimate includes the linguistic evidence behind it, so results are easy to inspect and explain.

## Features

- Separate HSK estimates for **vocabulary**, **grammar**, and **sentence structure**
- An overall estimate based on the highest component, plus the arithmetic mean of all three component scores
- Vocabulary distribution and advanced-token evidence
- Matched HSK grammar patterns
- Paste text or upload a `.txt` file
- Fully local analysis with no API key, account, model download, or usage fees
- HSK 1–6 output and a shared HSK 7–9 advanced band, following the syllabus

HSK Lens uses deterministic rules rather than a generative AI model. The same input always produces the same output.

## Quick start

Node.js 24 or newer is recommended.

```bash
npm install
npm run dev
```

Open the local address printed by Vite, normally [http://localhost:5173](http://localhost:5173).

### Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Usage

1. Paste Chinese text into the input area or select **Upload .txt**.
2. Use one numbered or unnumbered entry per non-empty line. Numeric prefixes such as `1.` are removed automatically.
3. Select **Analyze entries**.
4. Review the maximum level, the average component score, and the three component estimates.
5. Expand **Vocabulary & grammar evidence** to inspect the words, distribution, and grammar matches.

Select **Restore example** to reload the nine entries from [`example.txt`](example.txt).

## Example results

The included examples currently produce:

| Entry | Maximum | Average | Vocabulary | Grammar | Structure |
| --- | --- | --- | --- | --- | --- |
| 1 | HSK 6 | HSK 3.0 | HSK 6 | HSK 1 | HSK 2 |
| 2 | HSK 6 | HSK 4.0 | HSK 6 | HSK 3 | HSK 3 |
| 3 | HSK 5 | HSK 2.7 | HSK 5 | HSK 1 | HSK 2 |
| 4 | HSK 5 | HSK 3.7 | HSK 5 | HSK 3 | HSK 3 |
| 5 | HSK 4 | HSK 3.0 | HSK 4 | HSK 2 | HSK 3 |
| 6 | HSK 5 | HSK 3.7 | HSK 5 | HSK 1 | HSK 5 |
| 7 | HSK 5 | HSK 4.0 | HSK 5 | HSK 4 | HSK 3 |
| 8 | HSK 6 | HSK 3.3 | HSK 6 | HSK 1 | HSK 3 |
| 9 | HSK 6 | HSK 3.7 | HSK 6 | HSK 1 | HSK 4 |

These are rule-based estimates, not reference labels.

## How the analysis works

### Vocabulary

The text is segmented into Chinese words using the browser's language segmentation support and longest matches from the HSK vocabulary. The November 2025 syllabus contains 11,000 entries, represented by 10,896 distinct written forms in the app.

The vocabulary estimate is the level covering the 90th percentile of analysed tokens. Tokens absent from the syllabus are marked as **unlisted** and conservatively assigned HSK 6 for scoring.

### Grammar

High-confidence regular expressions detect selected patterns from the level-tagged HSK grammar outlines. Examples include `虽然……但是……`, `把` sentences, passive constructions, `随着`, `即使……也……`, and `除非……才……`.

The grammar estimate is the highest level among the matched patterns. The current rules cover a curated subset of the full grammar outline.

### Sentence structure

The structure estimate considers the longest sentence and its number of clauses, using Chinese punctuation and character counts. Longer sentences with more clauses receive higher estimates.

### Maximum and average levels

The overall estimate is the highest of the vocabulary, grammar, and structure estimates. This conservative rule highlights the component that may require the most advanced knowledge.

The app also reports the arithmetic mean of the three numeric component scores, rounded to one decimal place for display. For this calculation only, the shared HSK 7–9 band has the numeric value 7. For example, component scores of 6, 3, and 7–9 give an average of HSK 5.3.

HSK 7, 8, and 9 share one official vocabulary and grammar band, so the app reports **HSK 7–9** rather than inventing separate advanced word lists.

## Data sources

- [November 2025 HSK 3.0 vocabulary dataset](https://github.com/uranbekanarbaev/hsk-3.0-vocabulary-dataset)
- [Level-tagged HSK grammar outlines](https://github.com/krmanik/HSK-3.0)

Additional attribution and file details are recorded in [`src/data/SOURCES.txt`](src/data/SOURCES.txt). Source syllabus rights remain with their respective rights holders.

## Research and teaching use

A methods section could describe the tool as follows:

> Chinese texts were analysed using HSK Lens, a syllabus-based tool that estimates text difficulty from vocabulary, grammar patterns, sentence length, and clause complexity. For each text, the tool reports the three component estimates, their arithmetic mean, and the maximum component level, together with the supporting linguistic evidence. The shared HSK 7–9 band is counted as 7 when calculating the mean. All classifications were treated as approximate indicators of text difficulty rather than measures of individual learners' language proficiency.

## Limitations

- Results are **approximate difficulty estimates**, not official HSK ratings or measures of learner proficiency.
- The 90th-percentile vocabulary rule and structure thresholds are heuristic and require validation for a particular research corpus.
- Only a curated subset of grammar patterns is detected. A missing match does not establish that a text is simple.
- Word-segmentation ambiguity, proper names, idioms, and unlisted words can affect estimates.
- Levels 7–9 cannot be distinguished with the shared syllabus data.

Validate the classifications against labelled texts or human judgements before using them for assessment or research conclusions.

## Project structure

```text
src/classifier.js          Vocabulary, grammar, structure, and overall scoring
src/grammar-patterns.js    Level-tagged grammar regular expressions
src/main.js                Browser interface
src/style.css              Interface styling
src/data/                  Vocabulary and grammar reference data
example.txt                Nine sample entries
CITATION.cff               GitHub citation metadata
```

## Citation

If you use HSK Lens in research or teaching, please cite it as:

> cgsalas. (2026). *HSK Lens: HSK 3.0 text-difficulty analyzer* (Version 1.0.0) [Computer software]. https://github.com/yuseicarlos2560/HSKClassifier

GitHub can also generate APA and BibTeX citations from [`CITATION.cff`](CITATION.cff) using the **Cite this repository** button.
