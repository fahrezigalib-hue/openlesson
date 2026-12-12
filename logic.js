// OpenLesson pure logic — no DOM, testable in Node.
(function (root) {
  "use strict";
  function words(text) { return (String(text || "").trim().match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) || []); }
  function sentences(text) {
    return String(text || "").split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  }
  function syllables(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return 1;
    const groups = w.replace(/e$/, "").match(/[aeiouy]+/g);
    return Math.max(1, groups ? groups.length : 1);
  }
  // Flesch reading ease (English heuristic; labelled as estimate in UI).
  function readingEase(text) {
    const ws = words(text), ss = sentences(text);
    if (!ws.length || !ss.length) return 0;
    const syl = ws.reduce((a, w) => a + syllables(w), 0);
    const score = 206.835 - 1.015 * (ws.length / ss.length) - 84.6 * (syl / ws.length);
    return Math.round(Math.max(0, Math.min(100, score)));
  }
  function levelLabel(score) {
    if (score >= 80) return "Very easy — grade ~5";
    if (score >= 60) return "Plain language — grade ~8";
    if (score >= 40) return "Hard — grade ~12";
    return "Very hard — academic";
  }
  // Split a lesson into short chunks for low-bandwidth / low-vision reading.
  function chunk(text, maxWords) {
    const limit = maxWords || 60, out = [];
    let cur = [], count = 0;
    for (const s of sentences(text)) {
      const n = words(s).length;
      if (count && count + n > limit) { out.push(cur.join(" ")); cur = []; count = 0; }
      cur.push(s); count += n;
    }
    if (cur.length) out.push(cur.join(" "));
    return out;
  }
  // Hard words = long / many syllables, with frequency — for a glossary checklist.
  function hardWords(text, limit) {
    const freq = {};
    words(text).forEach(w => { const k = w.toLowerCase(); if (k.length >= 9 || syllables(k) >= 4) freq[k] = (freq[k] || 0) + 1; });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, limit || 12)
      .map(([word, count]) => ({ word, count }));
  }
  function stats(text) {
    const ws = words(text), ss = sentences(text);
    const longSentences = ss.filter(s => words(s).length > 25).length;
    return {
      words: ws.length, sentences: ss.length,
      avgSentenceWords: ss.length ? Math.round((ws.length / ss.length) * 10) / 10 : 0,
      longSentences, readingMinutes: Math.max(1, Math.ceil(ws.length / 150)),
      ease: readingEase(text)
    };
  }
  function accessChecklist(text) {
    const s = stats(text), items = [];
    items.push({ ok: s.ease >= 60, label: "Plain language (reading ease ≥ 60)", detail: "Now " + s.ease });
    items.push({ ok: s.longSentences === 0, label: "No sentences over 25 words", detail: s.longSentences + " long" });
    items.push({ ok: s.words <= 1200, label: "Fits one low-bandwidth page (≤1,200 words)", detail: s.words + " words" });
    items.push({ ok: hardWords(text).length <= 8, label: "Few hard words to gloss (≤8)", detail: hardWords(text).length + " found" });
    return items;
  }
  // Plain-text export: works on any phone, printable, tiny file.
  function toPlainText(title, text) {
    const parts = chunk(text, 60).map((c, i) => "[Part " + (i + 1) + "]\n" + c);
    return (title || "Lesson") + "\n" + "=".repeat(24) + "\n\n" + parts.join("\n\n") +
      "\n\n--\nMade with OpenLesson (offline, free). Reading ease estimate: " + readingEase(text) + "/100.";
  }
  const api = { words, sentences, syllables, readingEase, levelLabel, chunk, hardWords, stats, accessChecklist, toPlainText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.OpenLessonLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
