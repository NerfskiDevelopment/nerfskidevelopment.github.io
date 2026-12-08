"use strict";
const el = id => document.getElementById(id);
const scale = el("scale");
const stats = el("stats");
const reading = el("reading");
const statusText = el("status");
let frame, build, sample, sampleTime;
let lastFrame = 0, start = 0, frames = 0, worst = 0, frameText = "";
scale.value = localStorage.getItem("desktopScale") === ".75" ? ".75" : "1";
window.ghoulDesktopStats = localStorage.getItem("desktopStats") === "true";

function layout() {
  if (!frame) return;
  const ratio = Number(scale.value);
  frame.style.width = (ratio * 100) + "%";
  frame.style.height = (ratio * 100) + "%";
  frame.style.transform = "scale(" + (1 / ratio) + ")";
}
function networkText() {
  return sample && performance.now() - sampleTime < 6000 ? sample : (location.protocol === "file:" ? "Ping available in game settings → Diagnostics" : "Ping and client queue pending");
}
function renderStats() {
  reading.textContent = window.ghoulDesktopStats ? [frameText, networkText()].filter(Boolean).join(" · ") : "";
}
window.ghoulDesktopSample = function (ping, queue) {
  if (!window.ghoulDesktopStats) return;
  sample = ping.toFixed(0) + " ms ping · " + queue.toFixed(1) + " ms client queue";
  sampleTime = performance.now();
};
function measure(now) {
  if (!window.ghoulDesktopStats || document.hidden || !frame) return;
  if (lastFrame) {
    frames++;
    worst = Math.max(worst, now - lastFrame);
  } else start = now;
  lastFrame = now;
  if (now - start >= 1000) {
    frameText = Math.round(frames * 1000 / (now - start)) + " FPS (display) · " + worst.toFixed(1) + " ms worst frame";
    start = now;
    worst = frames = 0;
    renderStats();
  }
  raf = requestAnimationFrame(measure);
}
let raf;
function refreshStats() {
  cancelAnimationFrame(raf);
  lastFrame = frames = worst = 0;
  frameText = "";
  sample = null;
  stats.textContent = window.ghoulDesktopStats ? "Hide stats" : "Show stats";
  stats.setAttribute("aria-pressed", String(window.ghoulDesktopStats));
  el("copy").hidden = !window.ghoulDesktopStats;
  renderStats();
  if (window.ghoulDesktopStats && !document.hidden && frame) raf = requestAnimationFrame(measure);
}
stats.onclick = () => {
  window.ghoulDesktopStats = !window.ghoulDesktopStats;
  localStorage.setItem("desktopStats", window.ghoulDesktopStats);
  refreshStats();
};
document.addEventListener("visibilitychange", refreshStats);
scale.onchange = () => {
  localStorage.setItem("desktopScale", scale.value);
  layout();
  frame?.focus();
};
el("fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    frame?.focus();
  } catch { reading.textContent = "Fullscreen unavailable. Try F11."; }
};
document.addEventListener("fullscreenchange", () => {
  el("fullscreen").textContent = document.fullscreenElement ? "Exit fullscreen" : "Fullscreen";
});
el("copy").onclick = async () => {
  const canvas = frame?.contentDocument?.querySelector("canvas");
  const report = ["Ghoul Valley " + (build || "(loading)"), "Resolution " + Math.round(Number(scale.value) * 100) + "%",
    canvas ? canvas.width + " × " + canvas.height + " render pixels" : "Canvas pending", frameText, networkText()].join("\n");
  try { await navigator.clipboard.writeText(report); el("copy").textContent = "Copied"; }
  catch { window.prompt("Copy diagnostics", report); }
  setTimeout(() => { el("copy").textContent = "Copy diagnostics"; }, 1500);
};
async function launch() {
  el("retry").hidden = true;
  statusText.textContent = "Checking game version…";
  try {
    if (location.protocol === "file:" && window.previewBuild) build = window.previewBuild;
    else {
      const response = await fetch("https://server.ghoulvalley.com:4505/api/game/version", {cache: "no-store", signal: AbortSignal.timeout(6000)});
      if (response.status === 503) throw new Error("The game is temporarily unavailable.");
      if (!response.ok) throw new Error();
      build = (await response.text()).trim();
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(build)) throw new Error("Invalid game version.");
    frame = document.createElement("iframe");
    frame.title = "Ghoul Valley game";
    frame.allowFullscreen = true;
    layout();
    const area = document.querySelector("main");
    const url = new URL("./Game/" + build + "/index.html", "https://ghoulvalley.com/");
    url.searchParams.set("gameWidth", Math.round(area.clientWidth * Number(scale.value)));
    url.searchParams.set("gameHeight", Math.round(area.clientHeight * Number(scale.value)));
    url.searchParams.set("desktop", "1");
    frame.src = url.href;
    area.append(frame);
    frame.focus();
    statusText.hidden = true;
    refreshStats();
  } catch (error) {
    statusText.textContent = error.message === "The game is temporarily unavailable." || error.message === "Invalid game version." ? error.message : "Cannot reach the game server.";
    el("retry").hidden = false;
  }
}
el("retry").onclick = launch;
refreshStats();
launch();
