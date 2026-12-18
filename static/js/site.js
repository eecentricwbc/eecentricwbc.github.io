"use strict";
const video = document.querySelector("#research-video");
const cover = document.querySelector("#play-video");
const chapters = [...document.querySelectorAll(".chapters button")];
const cache = new Map();
let manifestPromise;
let videoReady;
let lastAction = 0;

function report(name, message) {
  document.querySelectorAll('[data-status="' + name + '"]').forEach((node) => {
    node.textContent = message;
  });
}

function getManifest() {
  if (!manifestPromise)
    manifestPromise = fetch("./static/media/manifest.json")
      .then((response) => {
        if (!response.ok) throw new Error("Cannot load resource information.");
        return response.json();
      })
      .catch((error) => {
        manifestPromise = undefined;
        throw error;
      });
  return manifestPromise;
}

// The hosted assets are split into numbered parts. Local previews may use intact files.
function loadAsset(name) {
  if (cache.has(name)) return cache.get(name);
  const pending = (async () => {
    report(name, "Preparing file…");
    const asset = (await getManifest())[name];
    let loaded = 0;
    const buffers = await Promise.all(
      asset.chunks.map(async (chunk) => {
        const response = await fetch(chunk.url);
        if (!response.ok) throw new Error("Download interrupted. Please try again.");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength !== chunk.bytes) throw new Error("Incomplete file. Please try again.");
        loaded += buffer.byteLength;
        report(name, "Loading " + Math.round((loaded / asset.bytes) * 100) + "%");
        return buffer;
      }),
    );
    const blob = new Blob(buffers, { type: asset.type });
    if (blob.size !== asset.bytes) throw new Error("Incomplete file. Please try again.");
    if (crypto.subtle && asset.sha256) {
      const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
      const hex = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
      if (hex !== asset.sha256) throw new Error("File verification failed. Please try again.");
    }
    report(name, "");
    return { url: URL.createObjectURL(blob), filename: asset.filename };
  })().catch((error) => {
    cache.delete(name);
    report(name, error.message);
    throw error;
  });
  cache.set(name, pending);
  return pending;
}

function prepareVideo() {
  if (!videoReady)
    videoReady = (async () => {
      cover.disabled = true;
      const source = (await loadAsset("video")).url;
      await new Promise((resolve, reject) => {
        const cleanup = () => {
          video.removeEventListener("loadedmetadata", ready);
          video.removeEventListener("error", failed);
        };
        function ready() {
          cleanup();
          resolve();
        }
        function failed() {
          cleanup();
          reject(new Error("Cannot play this video in this browser. Try Download MP4."));
        }
        video.addEventListener("loadedmetadata", ready);
        video.addEventListener("error", failed);
        video.src = source;
        video.load();
      });
      report("video", "");
      video.controls = true;
      cover.hidden = true;
    })().catch((error) => {
      videoReady = undefined;
      cover.disabled = false;
      report("video", error.message);
      throw error;
    });
  return videoReady;
}

async function playAt(time, bringIntoView) {
  const action = ++lastAction;
  if (bringIntoView) video.scrollIntoView({ block: "center" });
  try {
    await prepareVideo();
    if (action !== lastAction) return;
    if (time !== undefined) video.currentTime = time;
    await video.play();
  } catch {
    if (video.readyState >= 1) {
      cover.hidden = true;
      video.focus({ preventScroll: true });
    }
  }
}
cover.addEventListener("click", () => playAt());
document.querySelector("#watch").addEventListener("click", () => playAt(undefined, false));
document.querySelectorAll("[data-time]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    playAt(Number(button.dataset.time), true);
  });
});
function highlightChapter() {
  const active = chapters.filter((button) => Number(button.dataset.time) <= video.currentTime).pop();
  chapters.forEach((button) => {
    if (button === active) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
}
video.addEventListener("timeupdate", highlightChapter);
video.addEventListener("seeked", highlightChapter);
document.querySelectorAll("[data-download]").forEach((button) => {
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const asset = await loadAsset(button.dataset.download);
      const link = document.createElement("a");
      link.href = asset.url;
      link.download = asset.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      report(button.dataset.download, error.message);
    } finally {
      button.disabled = false;
    }
  });
});

// Read numerical values from the original Table II, keeping a single data source.
const compare = document.querySelector(".compare");
const environments = [...document.querySelectorAll("[data-mode]")];
const rows = Array.from(document.querySelectorAll(".results-table tbody tr"), (row) => {
  const [mode, task, , baseline, ours] = [...row.cells].map((cell) => cell.textContent.trim());
  return { mode: mode.toLowerCase(), task, baseline: parseFloat(baseline), ours: parseFloat(ours) };
});
function choose(mode) {
  const trials = rows.filter((row) => row.mode === mode);
  const max = Math.ceil(Math.max(...trials.map((r) => r.baseline)) / 5) * 5;
  const plots = document.querySelector(".plots");
  plots.replaceChildren();
  for (const trial of trials) {
    const chart = document.createElement("div");
    chart.className = "chart";
    const label = document.createElement("h4");
    label.textContent = trial.task;
    const gain = document.createElement("span");
    gain.textContent = ((1 - trial.ours / trial.baseline) * 100).toFixed(1) + "% lower";
    label.append(gain);
    chart.append(label);
    [trial.baseline, trial.ours].forEach((value, index) => {
      const row = document.createElement("div");
      row.className = "row";
      const bar = document.createElement("i");
      bar.style.width = (100 * value) / max + "%";
      const text = document.createElement("span");
      text.textContent = value.toFixed(2);
      const label = document.createElement("span");
      label.className = "sr";
      label.textContent = index ? "Full-dynamics MPC, mm" : "Arm-kinematic MPC, mm";
      row.append(label, bar, text);
      chart.append(row);
    });
    plots.append(chart);
  }
  document.querySelector("#plot-note").textContent =
    (mode === "hardware"
      ? "Mean of three flights per task and controller."
      : "Simulated tracking with the same reference paths.") +
    " Both plots use a 0–" +
    max +
    " mm scale.";
  environments.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
}
if (rows.length === 4 && rows.every((r) => r.baseline > 0 && r.ours > 0)) {
  choose("hardware");
  compare.hidden = false;
  environments.forEach((button) => button.addEventListener("click", () => choose(button.dataset.mode)));
  document
    .querySelectorAll(".highlights a[href='#results']")
    .forEach((link) => link.addEventListener("click", () => choose(link.dataset.view || "hardware")));
} else {
  document.getElementById("table").open = true;
}

const viewer = document.getElementById("viewer");
const frame = viewer.querySelector(".viewer-frame");
if (typeof viewer.showModal === "function") {
  document.querySelectorAll(".inspect").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = new Image();
      image.alt = link.closest("figure").querySelector("img").alt;
      image.src = link.href;
      viewer.querySelector("a").href = link.href;
      frame.replaceChildren(image);
      viewer.showModal();
    }),
  );
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}
const links = [...document.querySelectorAll("nav a")];
function markSection() {
  const current = links.filter((a) => document.querySelector(a.hash).getBoundingClientRect().top <= 110).pop();
  links.forEach((a) => {
    if (a === current) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
document.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();
if (location.hash === "#abstract" || location.hash === "#table") document.querySelector(location.hash).open = true;
