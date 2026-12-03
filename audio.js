const bgm = document.querySelector('#bgm');

const TRACKS = {
  opening: 'assets/music/opening.m4a',
  bb84: 'assets/music/bb84.m4a',
  chapter2: 'assets/music/chapter2.m4a',
  bureau: 'assets/music/bureau.m4a',
  nv: 'assets/music/nv.m4a',
  endingA: 'assets/music/endingA.m4a',
  endingB: 'assets/music/endingB.m4a'
};

let currentTrack = '';
let fadeTimer = null;
let targetVolume = Number(localStorage.getItem('musicVolume') || 35) / 100;

function applyVolume(value) {
  targetVolume = Math.max(0, Math.min(1, value));
  localStorage.setItem('musicVolume', String(Math.round(targetVolume * 100)));
  if (bgm) bgm.volume = targetVolume;
  const out = document.querySelector('#musicVolumeOut');
  if (out) out.textContent = `${Math.round(targetVolume * 100)}%`;
  const slider = document.querySelector('#musicVolume');
  if (slider) slider.value = Math.round(targetVolume * 100);
}

function loadVolume() {
  const raw = localStorage.getItem('musicVolume');
  const saved = raw === null ? NaN : Number(raw);
  targetVolume = Number.isFinite(saved) && saved >= 0 && saved <= 100 ? saved / 100 : 0.35;
  if (bgm) bgm.volume = targetVolume;
  const out = document.querySelector('#musicVolumeOut');
  if (out) out.textContent = `${Math.round(targetVolume * 100)}%`;
  const slider = document.querySelector('#musicVolume');
  if (slider) slider.value = Math.round(targetVolume * 100);
}

function playTrack(name) {
  if (!TRACKS[name] || currentTrack === name || !bgm) return;
  currentTrack = name;
  bgm.loop = true;
  bgm.src = TRACKS[name];
  bgm.volume = 0;
  bgm.play().catch(() => {
    // 浏览器会在下一次用户点击后允许播放
  });
  clearInterval(fadeTimer);
  let v = 0;
  fadeTimer = setInterval(() => {
    v = Math.min(targetVolume, v + 0.04);
    bgm.volume = v;
    if (v >= targetVolume) clearInterval(fadeTimer);
  }, 80);
}

window.playTrack = playTrack;
window.setMusicVolume = applyVolume;
window.addEventListener('DOMContentLoaded', loadVolume);
window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'music' && data.track) playTrack(data.track);
  if (data.type === 'restart') location.reload();
});
