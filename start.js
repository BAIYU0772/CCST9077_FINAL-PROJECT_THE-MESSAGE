const startScreen = document.querySelector('#startScreen');
const startGameBtn = document.querySelector('#startGameBtn');
const startSettingsBtn = document.querySelector('#startSettingsBtn');
const settingsBtn = document.querySelector('#settingsBtn');
const settingsModal = document.querySelector('#settingsModal');
const closeSettings = document.querySelector('#closeSettings');
const settingsDone = document.querySelector('#settingsDone');
const musicVolume = document.querySelector('#musicVolume');
const notesHint = document.querySelector('#notesHint');
const dismissNotesHint = document.querySelector('#dismissNotesHint');
const languageBtn = document.querySelector('#languageBtn');
const startLanguageBtn = document.querySelector('#startLanguageBtn');
const languageModal = document.querySelector('#languageModal');
const closeLanguage = document.querySelector('#closeLanguage');

let hintSeen = false;

function openSettings() {
  settingsModal.classList.remove('hidden');
  if (window.setMusicVolume) window.setMusicVolume(Number(musicVolume.value) / 100);
}

function closeSettingsPanel() {
  settingsModal.classList.add('hidden');
}

function openLanguage() {
  languageModal.classList.remove('hidden');
}

function closeLanguagePanel() {
  languageModal.classList.add('hidden');
}

function switchLanguage(lang) {
  if (lang === 'en') {
    window.location.href = 'index.en.html';
  } else {
    window.location.href = 'index.html';
  }
}

function startGame() {
  startScreen.classList.add('hidden');
  if (window.playTrack) window.playTrack('opening');
  window.setTimeout(() => {
    if (!hintSeen) {
      notesHint.classList.remove('hidden');
      hintSeen = true;
      window.setTimeout(() => notesHint.classList.add('hidden'), 8000);
    }
  }, 900);
}

startGameBtn.addEventListener('click', startGame);
startSettingsBtn.addEventListener('click', openSettings);
settingsBtn.addEventListener('click', openSettings);
closeSettings.addEventListener('click', closeSettingsPanel);
settingsDone.addEventListener('click', closeSettingsPanel);
settingsModal.addEventListener('click', (event) => {
  if (event.target === settingsModal) closeSettingsPanel();
});

languageBtn.addEventListener('click', openLanguage);
startLanguageBtn.addEventListener('click', openLanguage);
closeLanguage.addEventListener('click', closeLanguagePanel);
languageModal.addEventListener('click', (event) => {
  if (event.target === languageModal) closeLanguagePanel();
});
document.querySelectorAll('.lang-option').forEach((button) => {
  button.addEventListener('click', () => switchLanguage(button.dataset.lang));
});

musicVolume.addEventListener('input', () => {
  if (window.setMusicVolume) window.setMusicVolume(Number(musicVolume.value) / 100);
});

dismissNotesHint.addEventListener('click', () => notesHint.classList.add('hidden'));
document.querySelector('#journalBtn').addEventListener('click', () => notesHint.classList.add('hidden'));

window.setTimeout(() => {
  if (window.setMusicVolume) window.setMusicVolume(Number(musicVolume.value) / 100);
}, 0);
