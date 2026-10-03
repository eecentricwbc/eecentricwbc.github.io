const video = document.getElementById('research-video');
const cover = document.getElementById('video-cover');
const playButton = document.getElementById('play-video');
const cache = new Map();
let manifestPromise;
let videoReady;
function report(name, message) {
  document.querySelectorAll('[data-status="' + name + '"]').forEach(node => { node.textContent = message; });
}
function getManifest() {
  if (!manifestPromise) manifestPromise = fetch('./static/media/manifest.json').then(response => {
    if (!response.ok) throw new Error('Cannot load resource information.');
    return response.json();
  }).catch(error => { manifestPromise = undefined; throw error; });
  return manifestPromise;
}
function loadAsset(name) {
  if (cache.has(name)) return cache.get(name);
  const pending = (async () => {
    report(name, 'Preparing download…');
    const manifest = await getManifest();
    const asset = manifest[name];
    let loaded = 0;
    const buffers = await Promise.all(asset.chunks.map(async chunk => {
      const response = await fetch(chunk.url);
      if (!response.ok) throw new Error('Download interrupted. Please try again.');
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength !== chunk.bytes) throw new Error('Incomplete download. Please try again.');
      loaded += buffer.byteLength;
      report(name, 'Loading ' + Math.round(loaded / asset.bytes * 100) + '%');
      return buffer;
    }));
    const blob = new Blob(buffers, { type: asset.type });
    if (blob.size !== asset.bytes) throw new Error('Incomplete download. Please try again.');
    report(name, '');
    return { url: URL.createObjectURL(blob), filename: asset.filename };
  })().catch(error => { cache.delete(name); report(name, error.message); throw error; });
  cache.set(name, pending);
  return pending;
}
function prepareVideo() {
  if (!videoReady) videoReady = (async () => {
    playButton.disabled = true;
    playButton.textContent = 'Loading video…';
    const asset = await loadAsset('video');
    await new Promise((resolve, reject) => {
      const cleanup = () => { video.removeEventListener('loadedmetadata', ready); video.removeEventListener('error', failed); };
      const ready = () => { cleanup(); resolve(); };
      const failed = () => { cleanup(); reject(new Error('This browser could not play the video. Use Download MP4.')); };
      video.addEventListener('loadedmetadata', ready);
      video.addEventListener('error', failed);
      video.src = asset.url;
      video.load();
    });
    cover.hidden = true;
  })().catch(error => {
    videoReady = undefined;
    playButton.disabled = false;
    playButton.textContent = 'Retry video';
    report('video', error.message);
    throw error;
  });
  return videoReady;
}
async function playAt(time) {
  try {
    await prepareVideo();
    if (time !== undefined) video.currentTime = time;
    await video.play();
  } catch (error) {
    if (video.readyState >= 1) { cover.hidden = true; video.focus(); }
  }
}
playButton.addEventListener('click', () => playAt());
document.querySelectorAll('[data-time]').forEach(button => {
  button.addEventListener('click', () => {
    playAt(Number(button.dataset.time));
    video.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });
});
document.querySelectorAll('[data-download]').forEach(button => {
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const asset = await loadAsset(button.dataset.download);
      const link = document.createElement('a');
      link.href = asset.url; link.download = asset.filename;
      document.body.appendChild(link); link.click(); link.remove();
    } catch (error) { report(button.dataset.download, error.message); }
    finally { button.disabled = false; }
  });
});
