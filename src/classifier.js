import vocabularyData from "./data/vocabulary.json";
import { GRAMMAR_PATTERNS } from "./grammar-patterns.js";

export const LEVELS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "HSK 7–9"];

const vocabularyMap = new Map(vocabularyData);
const wordsByFirstCharacter = new Map();
for (const entry of vocabularyData) {
  const [word] = entry;
  if (!wordsByFirstCharacter.has(word[0])) wordsByFirstCharacter.set(word[0], []);
  wordsByFirstCharacter.get(word[0]).push(entry);
}

const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
const containsHan = (text) => /\p{Script=Han}/u.test(text);
const levelLabel = (level) => LEVELS[level - 1];

function findVocabularyWord(text, index) {
  return wordsByFirstCharacter.get(text[index])?.find(([word]) => text.startsWith(word, index));
}

function tokenize(text) {
  const tokens = [];
  for (const item of segmenter.segment(text)) {
    const segment = item.segment;
    if (!item.isWordLike || !containsHan(segment)) continue;

    const exactLevel = vocabularyMap.get(segment);
    if (exactLevel) {
      tokens.push({ text: segment, level: exactLevel, unknown: false });
      continue;
    }

    let index = 0;
    let unknown = "";
    const flushUnknown = () => {
      if (!unknown) return;
      tokens.push({ text: unknown, level: 6, unknown: true });
      unknown = "";
    };

    while (index < segment.length) {
      const match = findVocabularyWord(segment, index);
      if (!match) {
        unknown += segment[index];
        index += 1;
        continue;
      }
      flushUnknown();
      tokens.push({ text: match[0], level: match[1], unknown: false });
      index += match[0].length;
    }
    flushUnknown();
  }
  return tokens;
}

function analyzeVocabulary(text) {
  const tokens = tokenize(text);
  const counts = Array(7).fill(0);
  tokens.forEach((token) => { counts[token.level - 1] += 1; });

  const target = Math.max(1, Math.ceil(tokens.length * 0.9));
  let cumulative = 0;
  let level = 1;
  for (let index = 0; index < counts.length; index += 1) {
    cumulative += counts[index];
    if (cumulative >= target) {
      level = index + 1;
      break;
    }
  }

  const seen = new Set();
  const hardest = [...tokens]
    .sort((a, b) => b.level - a.level || b.text.length - a.text.length)
    .filter((token) => {
      if (seen.has(token.text)) return false;
      seen.add(token.text);
      return true;
    })
    .slice(0, 7);
  const unknown = [...new Set(tokens.filter((token) => token.unknown).map((token) => token.text))];
  const total = tokens.length || 1;

  return {
    level,
    label: levelLabel(level),
    tokens: tokens.length,
    coverage: cumulative / total,
    distribution: counts.map((count, index) => ({
      label: LEVELS[index],
      proportion: count / total,
    })),
    hardest,
    unknown,
    detail: `${tokens.length} tokens · 90th-percentile rule`,
  };
}

function analyzeGrammar(text) {
  const matches = GRAMMAR_PATTERNS
    .filter((pattern) => pattern.regex.test(text))
    .map(({ level, label }) => ({ level, label }));
  const level = matches.reduce((maximum, match) => Math.max(maximum, match.level), 1);
  return {
    level,
    label: levelLabel(level),
    matches,
    detail: matches.length
      ? `${matches.length} syllabus ${matches.length === 1 ? "pattern" : "patterns"} matched`
      : "No listed patterns detected",
  };
}

function analyzeStructure(text) {
  const sentences = text.split(/[。！？!?；;]+/).filter(containsHan);
  const measurements = sentences.map((sentence) => ({
    characters: [...sentence].filter((character) => containsHan(character)).length,
    clauses: sentence.split(/[，,、：:]+/).filter(containsHan).length,
  }));
  const longest = Math.max(0, ...measurements.map((item) => item.characters));
  const clauses = Math.max(1, ...measurements.map((item) => item.clauses));

  let level = 7;
  if (longest <= 12 && clauses <= 1) level = 1;
  else if (longest <= 20 && clauses <= 2) level = 2;
  else if (longest <= 32 && clauses <= 3) level = 3;
  else if (longest <= 48 && clauses <= 4) level = 4;
  else if (longest <= 70 && clauses <= 6) level = 5;
  else if (longest <= 100 && clauses <= 8) level = 6;

  return {
    level,
    label: levelLabel(level),
    longest,
    clauses,
    sentences: sentences.length,
    detail: `${longest} characters · ${clauses} ${clauses === 1 ? "clause" : "clauses"}`,
  };
}

export function parseEntries(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^\d+\t/, ""))
    .map((line) => line.replace(/^\d+\s*[.)]\s+/, ""))
    .filter(Boolean);
}

export function analyzeEntry(text) {
  const aspects = {
    vocabulary: analyzeVocabulary(text),
    grammar: analyzeGrammar(text),
    structure: analyzeStructure(text),
  };
  const scores = Object.values(aspects).map((aspect) => aspect.level);
  const level = Math.max(...scores);
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const drivers = Object.entries(aspects)
    .filter(([, aspect]) => aspect.level === level)
    .map(([name]) => name);
  return {
    overall: { level, label: levelLabel(level), average, drivers },
    aspects,
  };
}

export function classifyText(text) {
  const entries = parseEntries(text);
  if (!entries.length) throw new Error("Add at least one Chinese entry to classify.");
  return entries.map((entry, index) => ({ id: index + 1, text: entry, ...analyzeEntry(entry) }));
}
