import "./style.css";
import sampleText from "../example.txt?raw";
import { classifyText, parseEntries } from "./classifier.js";

const elements = {
  text: document.querySelector("#source-text"),
  file: document.querySelector("#file-input"),
  sample: document.querySelector("#load-sample"),
  classify: document.querySelector("#classify-button"),
  count: document.querySelector("#entry-count"),
  status: document.querySelector("#status-message"),
  resultsSection: document.querySelector("#results-section"),
  results: document.querySelector("#results"),
  runtime: document.querySelector("#runtime-label"),
};

let busy = false;

function updateCount() {
  const count = parseEntries(elements.text.value).length;
  elements.count.textContent = `${count} ${count === 1 ? "entry" : "entries"}`;
}

function setBusy(value) {
  busy = value;
  elements.classify.disabled = value;
  elements.sample.disabled = value;
  elements.file.disabled = value;
  elements.text.readOnly = value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function aspectCard(label, answer) {
  return `
    <div class="aspect-card">
      <span>${label}</span>
      <strong>${answer.label}</strong>
      <small>${escapeHtml(answer.detail)}</small>
    </div>`;
}

function distributionRows(vocabulary) {
  return vocabulary.distribution.map((item) => `
    <div class="probability-row ${item.label === vocabulary.label ? "selected" : ""}">
      <span>${item.label}</span>
      <div class="probability-track"><div style="width: ${(item.proportion * 100).toFixed(2)}%"></div></div>
      <span>${(item.proportion * 100).toFixed(1)}%</span>
    </div>`).join("");
}

function vocabularyEvidence(vocabulary) {
  const words = vocabulary.hardest.map((token) => `
    <span class="evidence-chip ${token.unknown ? "unlisted" : ""}">
      ${escapeHtml(token.text)} <small>${token.unknown ? "unlisted" : token.level === 7 ? "HSK 7–9" : `HSK ${token.level}`}</small>
    </span>`).join("");
  return `
    <div class="evidence-section">
      <h3>Vocabulary distribution</h3>
      <div class="probability-list">${distributionRows(vocabulary)}</div>
      <h3>Most advanced analysed tokens</h3>
      <div class="evidence-chips">${words || "No Chinese words detected"}</div>
    </div>`;
}

function grammarEvidence(grammar) {
  const matches = grammar.matches.map((match) => `
    <span class="evidence-chip">${escapeHtml(match.label)} <small>${match.level === 7 ? "HSK 7–9" : `HSK ${match.level}`}</small></span>`).join("");
  return `
    <div class="evidence-section grammar-evidence">
      <h3>Matched HSK grammar patterns</h3>
      <div class="evidence-chips">${matches || "No listed grammar patterns detected"}</div>
    </div>`;
}

function renderResults(results) {
  elements.results.innerHTML = results.map((result) => `
    <article class="result-card">
      <div class="result-topline">
        <span class="entry-number">ENTRY ${String(result.id).padStart(2, "0")}</span>
        <div class="level-result">
          <div class="average-result">
            <strong>HSK ${result.overall.average.toFixed(1)}</strong>
            <small>average of components</small>
          </div>
          <div class="maximum-result">
            <strong>${result.overall.label}</strong>
            <small>maximum</small>
          </div>
        </div>
      </div>
      <p class="chinese-text">${escapeHtml(result.text)}</p>
      <div class="aspect-grid">
        ${aspectCard("Vocabulary", result.aspects.vocabulary)}
        ${aspectCard("Grammar", result.aspects.grammar)}
        ${aspectCard("Sentence structure", result.aspects.structure)}
      </div>
      <details class="probability-details">
        <summary>Vocabulary & grammar evidence <span>⌄</span></summary>
        <div class="analysis-details">
          ${vocabularyEvidence(result.aspects.vocabulary)}
          ${grammarEvidence(result.aspects.grammar)}
        </div>
      </details>
    </article>`).join("");
  elements.resultsSection.classList.remove("hidden");
}

function classify() {
  if (busy) return;
  setBusy(true);
  elements.status.className = "status-message";
  elements.status.textContent = "";
  elements.resultsSection.classList.add("hidden");

  try {
    const results = classifyText(elements.text.value);
    renderResults(results);
    elements.status.textContent = `Analyzed ${results.length} entries locally.`;
    elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    elements.status.className = "status-message error";
    elements.status.textContent = error instanceof Error ? error.message : "Analysis failed.";
  } finally {
    setBusy(false);
  }
}

elements.text.value = sampleText;
elements.runtime.textContent = "10,896 word forms · 2025 HSK 3.0";
updateCount();
elements.text.addEventListener("input", updateCount);
elements.classify.addEventListener("click", classify);
elements.sample.addEventListener("click", () => {
  elements.text.value = sampleText;
  elements.file.value = "";
  updateCount();
});
elements.file.addEventListener("change", async () => {
  const file = elements.file.files?.[0];
  if (!file) return;
  elements.text.value = await file.text();
  updateCount();
});
