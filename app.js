"use strict";
const L = window.OpenLessonLogic, $ = id => document.getElementById(id);
let fontSize = 20;
const HARD = "The epistemological ramifications of phenomenological intersubjectivity necessitate a comprehensive re-evaluation of the hermeneutical presuppositions underlying contemporary pedagogical methodologies, particularly insofar as institutional frameworks perpetuate disproportionate accessibility barriers for socioeconomically disadvantaged populations in geographically isolated communities.";
function render() {
  const text = $("text").value, s = L.stats(text);
  $("stEase").textContent = s.ease; $("stWords").textContent = s.words;
  $("stSent").textContent = s.avgSentenceWords; $("stMin").textContent = s.readingMinutes;
  $("level").textContent = L.levelLabel(s.ease);
  $("checklist").innerHTML = L.accessChecklist(text).map(i =>
    "<li class='" + (i.ok ? "ok" : "bad") + "'>" + (i.ok ? "✓" : "⚠") + " " + i.label + " — " + i.detail + "</li>").join("");
  const hard = L.hardWords(text);
  $("hard").innerHTML = hard.length ? hard.map(h => "<span>" + h.word + " ×" + h.count + "</span>").join("") : "None — plain language ✓";
  $("reader").innerHTML = L.chunk(text, 60).map((c, i) =>
    "<p class='part'>Part " + (i + 1) + "</p><p>" + c + "</p>").join("");
}
$("analyze").onclick = render;
$("loadHard").onclick = () => { $("title").value = "Academic sample"; $("text").value = HARD; render(); };
$("fontUp").onclick = () => { fontSize = Math.min(34, fontSize + 2); $("reader").style.fontSize = fontSize + "px"; };
$("fontDown").onclick = () => { fontSize = Math.max(14, fontSize - 2); $("reader").style.fontSize = fontSize + "px"; };
$("contrast").onclick = () => $("reader").classList.toggle("contrast");
$("spacing").onclick = () => $("reader").classList.toggle("wide");
$("speak").onclick = () => { speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance($("text").value); u.rate = 0.92; speechSynthesis.speak(u); };
$("stop").onclick = () => speechSynthesis.cancel();
$("exportBtn").onclick = () => { const blob = new Blob([L.toPlainText($("title").value, $("text").value)], {type:"text/plain"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "openlesson.txt"; a.click(); };
$("printBtn").onclick = () => window.print();
if (new URLSearchParams(location.search).has("hard")) { $("text").value = HARD; }
render();
