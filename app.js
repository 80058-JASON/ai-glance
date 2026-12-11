"use strict";
/* AI Glance — one free AI tool + one prompt per glance.
   No camera, microphone, location, accounts or network calls.
   Favorites live in localStorage only. */

var CARDS = [
  { chip: "FREE API", tool: "Gemini",
    tagline: "Google's multimodal model with a generous free tier for chat, images and long documents.",
    prompt: "\u201CSummarize this document in 5 bullets, then list 3 questions it does not answer.\u201D",
    note: "Free tier available. Check current limits before building on it." },
  { chip: "FAST INFERENCE", tool: "Groq",
    tagline: "Open models served at very high speed, handy for real-time chat and voice agents.",
    prompt: "\u201CAnswer in under 40 words, then give one example.\u201D",
    note: "Free tier available with rate limits." },
  { chip: "MODEL ROUTER", tool: "OpenRouter",
    tagline: "One API key that routes to many models, including a rotating set of free ones.",
    prompt: "\u201CCompare these two answers and pick the clearer one. Explain why.\u201D",
    note: "Free models exist; failed requests may still count toward limits." },
  { chip: "EDGE AI", tool: "Cloudflare Workers AI",
    tagline: "Run open models on Cloudflare's edge network, close to your users.",
    prompt: "\u201CClassify this support ticket: billing, bug, or feature request.\u201D",
    note: "Daily free allocation; some models need a paid plan." },
  { chip: "EMBEDDINGS", tool: "Cohere",
    tagline: "Embeddings and reranking that make search over your own documents actually work.",
    prompt: "\u201CRank these passages by relevance to the question, best first.\u201D",
    note: "Trial keys available for prototyping." },
  { chip: "OPEN MODELS", tool: "Hugging Face",
    tagline: "The home of open models and datasets, with free Spaces to try them in the browser.",
    prompt: "Try a Space first. If it works, read its model card before you build.",
    note: "Many models are free to download and self-host." },
  { chip: "RUN LOCALLY", tool: "Ollama",
    tagline: "Run open language models on your own computer. Private, offline, no API bill.",
    prompt: "\u201CRewrite this paragraph so a busy manager gets it in 10 seconds.\u201D",
    note: "Free and open source. Bigger models need more RAM." },
  { chip: "LOCAL CHAT", tool: "LM Studio",
    tagline: "A friendly desktop app for downloading and chatting with local models.",
    prompt: "Load a small model, paste your notes, ask for a one-page brief.",
    note: "Free for personal use; your data stays on your machine." },
  { chip: "RESEARCH", tool: "NotebookLM",
    tagline: "Upload sources and ask questions grounded in them, with citations back to the text.",
    prompt: "\u201CWhat do these sources agree on, and where do they conflict?\u201D",
    note: "Free tier available from Google." },
  { chip: "ANSWER ENGINE", tool: "Perplexity",
    tagline: "Search that answers with sources attached, good for quick fact checks.",
    prompt: "\u201CWhat changed this week? Cite a primary source for each claim.\u201D",
    note: "Free tier available; always open the citations." },
  { chip: "SLIDES FAST", tool: "Gamma",
    tagline: "Turn an outline into a presentable deck or document in minutes.",
    prompt: "Paste your outline, pick a theme, then cut every slide to one idea.",
    note: "Free credits to start; export options vary by plan." },
  { chip: "AI MUSIC", tool: "Suno",
    tagline: "Generate full songs from a text description, vocals included.",
    prompt: "\u201CUpbeat indie pop about shipping a side project at 2 a.m.\u201D",
    note: "Free tier available; check commercial-use terms per plan." }
];

var els = {
  counter: document.getElementById("counter"),
  card: document.getElementById("card"),
  saved: document.getElementById("saved"),
  chip: document.getElementById("chip"),
  tool: document.getElementById("tool"),
  tagline: document.getElementById("tagline"),
  prompt: document.getElementById("prompt"),
  note: document.getElementById("note"),
  savedList: document.getElementById("saved-list"),
  save: document.getElementById("btn-save"),
  read: document.getElementById("btn-read")
};

function dayOfYear(d) {
  var start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}
var index = dayOfYear(new Date()) % CARDS.length; /* a fresh card each day */
var showingSaved = false;

function loadSaved() {
  try { return JSON.parse(localStorage.getItem("ai-glance-saved") || "[]"); }
  catch (e) { return []; }
}
function storeSaved(list) {
  try { localStorage.setItem("ai-glance-saved", JSON.stringify(list)); } catch (e) {}
}
function isSaved() { return loadSaved().indexOf(CARDS[index].tool) !== -1; }

function render() {
  var c = CARDS[index];
  els.counter.textContent = (index + 1) + " / " + CARDS.length;
  els.chip.textContent = c.chip;
  els.tool.textContent = c.tool;
  els.tool.classList.toggle("long", c.tool.length > 14);
  els.tagline.textContent = c.tagline;
  els.prompt.textContent = c.prompt;
  els.note.textContent = c.note;
  els.save.textContent = isSaved() ? "★ Saved" : "☆ Save";
  els.card.classList.toggle("hidden", showingSaved);
  els.saved.classList.toggle("hidden", !showingSaved);
  if (showingSaved) {
    var list = loadSaved();
    els.savedList.textContent = list.length
      ? list.join("  ·  ")
      : "Nothing saved yet. Press Save on any card to keep it here.";
  }
}

function stopReading() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  els.read.textContent = "▶ Read";
}
function readCard() {
  if (!window.speechSynthesis) return;
  if (window.speechSynthesis.speaking) { stopReading(); return; }
  var c = CARDS[index];
  var u = new SpeechSynthesisUtterance(
    c.tool + ". " + c.tagline + " Try this prompt. " + c.prompt + " " + c.note);
  u.lang = "en-US";
  u.onend = stopReading;
  u.onerror = stopReading;
  els.read.textContent = "■ Stop";
  window.speechSynthesis.speak(u);
}

document.getElementById("btn-prev").addEventListener("click", function () {
  stopReading(); showingSaved = false;
  index = (index - 1 + CARDS.length) % CARDS.length; render();
});
document.getElementById("btn-next").addEventListener("click", function () {
  stopReading(); showingSaved = false;
  index = (index + 1) % CARDS.length; render();
});
els.save.addEventListener("click", function () {
  var list = loadSaved(), name = CARDS[index].tool, at = list.indexOf(name);
  if (at === -1) list.push(name); else list.splice(at, 1);
  storeSaved(list); render();
});
els.read.addEventListener("click", readCard);

/* D-pad: Neural Band / temple touch arrive as arrow keys + Enter. */
function focusables() {
  return Array.prototype.slice.call(document.querySelectorAll(".focusable"));
}
function moveFocus(dir) {
  var items = focusables();
  var at = items.indexOf(document.activeElement);
  if (at === -1) { items[0].focus(); return; }
  var next = (dir === "up" || dir === "left")
    ? (at - 1 + items.length) % items.length
    : (at + 1) % items.length;
  items[next].focus();
}
document.addEventListener("keydown", function (e) {
  switch (e.key) {
    case "ArrowUp": moveFocus("up"); break;
    case "ArrowDown": moveFocus("down"); break;
    case "ArrowLeft": moveFocus("left"); break;
    case "ArrowRight": moveFocus("right"); break;
    case "Enter":
      if (document.activeElement &&
          document.activeElement.classList.contains("focusable")) {
        document.activeElement.click();
      }
      break;
    case "Escape":
    case "Backspace":
      stopReading();
      if (showingSaved) { showingSaved = false; render(); }
      else { showingSaved = true; render(); }
      break;
    default: return;
  }
  e.preventDefault();
});

render();
var first = document.getElementById("btn-next");
if (first) first.focus();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function () {});
}
