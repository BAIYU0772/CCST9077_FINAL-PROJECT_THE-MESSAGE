const loveScene = document.querySelector('#loveScene');
const loveWord = document.querySelector('#loveWord');
const chapterScene = document.querySelector('#chapterScene');
const chapterSpeaker = document.querySelector('#chapterSpeaker');
const chapterDialogue = document.querySelector('#chapterDialogue');
const chapterLine = document.querySelector('#chapterLine');
const chapterNext = document.querySelector('#chapterNext');
const chapterPlace = document.querySelector('#chapterPlace');
const chapterTime = document.querySelector('#chapterTime');
const chapterKicker = document.querySelector('#chapterKicker');
const chapterLabel = document.querySelector('#chapterLabel');
const citySpots = document.querySelector('#citySpots');
const holdPrompt = document.querySelector('#holdPrompt');
const holdBtn = document.querySelector('#holdBtn');
const holdFill = document.querySelector('#holdFill');
const formBtn = document.querySelector('#formBtn');
const formModal = document.querySelector('#formModal');
const doorCard = document.querySelector('#doorCard');
const chapterEnd = document.querySelector('#chapterEnd');
const signForm = document.querySelector('#signForm');
const closeForm = document.querySelector('#closeForm');
const formLater = document.querySelector('#formLater');
const chapterImageOverlay = document.querySelector('#chapterImageOverlay');
const chapterImage = document.querySelector('#chapterImage');
const chapterImageCaption = document.querySelector('#chapterImageCaption');
const chapterImageClose = document.querySelector('#chapterImageClose');
const chapterImageNext = document.querySelector('#chapterImageNext');

const cityImages = {
  busker: 'assets/city-busker.png',
  puddle: 'assets/city-puddle.png',
  bakery: 'assets/city-bakery.png',
  handhold: 'assets/city-handhold.png'
};
let chapterStarted = false;
let loveTimer = null;
let loveClosing = false;
let stage = 'apartment';
let lineIndex = 0;
let citySeen = 0;
let cityLine = '';
let holdDone = false;
let holdStart = 0;
let holdFrame = 0;
let signed = false;
let imageOnClose = null;

const apartmentLines = [
  ['Narrator', 'Lucy is back from her business trip.'],
  ['Lucy', 'It\'s been so long, darling. Did you get my missing you?'],
  ['You', 'I love you too, Lucy. Get some rest.'],
  ['Lucy', 'Every time I come home from work and see you, I stop being tired...'],
  ['Lucy', 'Things out there change so fast. Have you heard about the Brave New World?'],
  ['Lucy', 'Do you think a place like that could really exist — something like paradise?'],
  ['You', 'For me, wherever you are is paradise.'],
  ['Narrator', 'She laughs. Outside the window, the city after the rain glitters with cold neon.']
];

const cityLines = {
  busker: 'A street musician plays a tune that sounds oddly familiar. Later Lucy hums it softly, a little off-key.',
  bakery: 'She buys two pastries and hands you the flavor you love.',
  puddle: 'You step right into a puddle. Before you can pretend it was on purpose, she is already laughing.'
};

const bureauLines = [
  ['Narrator', 'The Bureau always looks the same. A silent hall, people hurrying past without a word. No day, no night, and no one ever mentions the time.'],
  ['Director', 'Your work record has been steady lately. The higher-ups have decided to put you on a new project. It decides whether you get promoted to the Brave New World.'],
  ['You', 'What project?'],
  ['Director', 'An experiment on emotional signals.'],
  ['You', 'Emotional signals?'],
  ['Director', 'People lie, hesitate, change their minds. But the data the body leaves behind is sometimes more honest.'],
  ['You', 'You want to use data to judge whether one person loves another?'],
  ['Director', 'We don\'t judge. We measure.'],
  ['You', 'What\'s the difference between the two?'],
  ['Director', 'The difference is that a measurement doesn\'t change just because you would rather not believe it.'],
  ['Narrator', 'The Director slides a case file across the desk. There is only one name on the screen.'],
  ['Director', 'She just got back from her trip, didn\'t she?'],
  ['You', 'Measure it with what?'],
  ['Director', 'An NV-center magnetometer. It can pick up extremely faint changes in magnetic field.'],
  ['Director', 'Next, we can get the answer we want from her physiological signals.'],
  ['Director', '(pats your shoulder) This is a chance of a lifetime. Don\'t let it go.'],
  ['Director', 'The Brave New World is right in front of you.']
];

const doorLines = [
  ['Director', 'She\'s waiting for you.'],
  ['Narrator', 'The door opens. The room smells of instruments and clean paper.']
];

noteData.push({
  title: 'Observation, Measurement, Interpretation',
  lede: 'A physical signal and an emotional fact are not the same kind of thing.',
  body: `<p>The assessment form has three layers, at least on paper:</p><ul><li><strong>Observation</strong> — the detector records fluorescence.</li><li><strong>Measurement</strong> — the system converts the signal into a magnetic field.</li><li><strong>Interpretation</strong> — the Bureau turns the magnetic field into an emotion index.</li></ul><p>The first two layers can be physics. The third is classification: a model decides what "magnetic field" means about someone's feelings.</p><div class="note-takeaway"><b>Key point</b>A magnetic field is a physical quantity. An emotion index is an assertion layered on top of it. The form never says how the first becomes the second.</div>`,
  source: 'Project design document; the distinction between observation, measurement, and interpretation.'
});

function showLoveScene() {
  document.querySelector('#terminalScene').classList.add('hidden');
  document.querySelector('#storyScene').classList.add('hidden');
  document.querySelector('#chapterScene').classList.add('hidden');
  document.querySelector('#notesModal').classList.add('hidden');
  loveScene.classList.remove('hidden');
  loveScene.classList.remove('is-out');
  loveWord.className = 'love-word decrypt-flash';
  loveWord.textContent = 'Decryption Complete';
  clearTimeout(loveTimer);
  loveTimer = setTimeout(typeLove, 900);
}

function typeLove() {
  loveWord.className = 'love-word typing';
  loveWord.textContent = '';
  let index = 0;
  const text = 'I love you';
  const timer = setInterval(() => {
    index += 1;
    loveWord.textContent = text.slice(0, index);
    if (index >= text.length) {
      clearInterval(timer);
      loveTimer = setTimeout(() => {
        loveScene.classList.add('is-out');
        setTimeout(openChapterTwo, 700);
      }, 3000);
    }
  }, 180);
}

function openChapterTwo() {
  if (chapterStarted) return;
  chapterStarted = true;
  loveScene.classList.add('hidden');
  chapterScene.classList.remove('hidden');
  if (window.playTrack) window.playTrack('chapter2');
  chapterLabel.textContent = '· Chapter 2';
  chapterKicker.textContent = 'Chapter 2';
  stage = 'apartment';
  lineIndex = 0;
  citySeen = 0;
  holdDone = false;
  signed = false;
  setBackground('apartment', 'The Next Day / Apartment', '20:12');
  citySpots.classList.add('hidden');
  holdPrompt.classList.add('hidden');
  formBtn.classList.add('hidden');
  doorCard.classList.add('hidden');
  chapterEnd.classList.add('hidden');
  chapterImageOverlay.classList.add('hidden');
  document.querySelector('.chapter-dialogue').classList.remove('hidden');
  renderLine(apartmentLines[0], 1, apartmentLines.length);
}

function setBackground(bg, place, time) {
  chapterScene.dataset.bg = bg;
  chapterPlace.textContent = place;
  chapterTime.textContent = time;
}

function renderLine(line, index, total) {
  chapterSpeaker.textContent = line[0];
  chapterDialogue.textContent = line[1];
  chapterLine.textContent = `${String(index).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  chapterNext.classList.remove('hidden');
  chapterNext.innerHTML = 'Continue <span>&rsaquo;</span>';
}

function startCity() {
  stage = 'city';
  lineIndex = 0;
  citySeen = 0;
  holdDone = false;
  chapterImageOverlay.classList.add('hidden');
  setBackground('city', 'The City / After the Rain', '18:40');
  citySpots.classList.remove('hidden');
  holdPrompt.classList.add('hidden');
  chapterNext.classList.add('hidden');
  chapterSpeaker.textContent = 'Narrator';
  chapterDialogue.textContent = 'She walks beside you. Like any other date, neither of you says anything important; you just talk, easy and unhurried.';
  chapterLine.textContent = 'The Ordinary World';
}

function startBureau() {
  stage = 'bureau';
  lineIndex = 0;
  chapterImageOverlay.classList.add('hidden');
  if (window.playTrack) window.playTrack('bureau');
  setBackground('bureau', 'The Bureau / Main Hall', '08:40');
  citySpots.classList.add('hidden');
  holdPrompt.classList.add('hidden');
  formBtn.classList.add('hidden');
  doorCard.classList.add('hidden');
  chapterNext.classList.remove('hidden');
  renderLine(bureauLines[0], 1, bureauLines.length);
}

function startDoor() {
  stage = 'door';
  lineIndex = 0;
  setBackground('door', 'The Bureau / Room 03', '09:06');
  formBtn.classList.add('hidden');
  doorCard.classList.add('hidden');
  chapterNext.classList.remove('hidden');
  renderLine(doorLines[0], 1, doorLines.length);
}

function finishChapter() {
  stage = 'done';
  document.querySelector('.chapter-dialogue').classList.add('hidden');
  chapterNext.classList.add('hidden');
  chapterEnd.classList.remove('hidden');
  chapterLabel.textContent = '· Chapter 2 / Complete';
}

function nextChapter() {
  if (stage === 'apartment') {
    lineIndex += 1;
    if (lineIndex < apartmentLines.length) renderLine(apartmentLines[lineIndex], lineIndex + 1, apartmentLines.length);
    else startCity();
    return;
  }
  if (stage === 'bureau') {
    lineIndex += 1;
    if (lineIndex < bureauLines.length) renderLine(bureauLines[lineIndex], lineIndex + 1, bureauLines.length);
    else { chapterNext.classList.add('hidden'); formBtn.classList.remove('hidden'); }
    return;
  }
  if (stage === 'bureauSigned') { startDoor(); return; }
  if (stage === 'door') {
    lineIndex += 1;
    if (lineIndex < doorLines.length) renderLine(doorLines[lineIndex], lineIndex + 1, doorLines.length);
    else finishChapter();
  }
}

chapterNext.addEventListener('click', nextChapter);

function openChapterImage(src, caption, mode, onClose) {
  chapterImage.src = src;
  chapterImage.alt = caption;
  chapterImageCaption.textContent = caption;
  chapterImageClose.style.display = mode === 'hand' ? 'none' : 'block';
  chapterImageNext.innerHTML = 'Continue <span>&rsaquo;</span>';
  chapterImageOverlay.classList.remove('hidden');
  imageOnClose = onClose || null;
}

function closeChapterImage() {
  chapterImageOverlay.classList.add('hidden');
  const callback = imageOnClose;
  imageOnClose = null;
  if (callback) callback();
}

chapterImageClose.addEventListener('click', closeChapterImage);
chapterImageNext.addEventListener('click', closeChapterImage);

citySpots.addEventListener('click', (event) => {
  const spot = event.target.closest('.city-spot');
  if (!spot || spot.classList.contains('seen')) return;
  const key = spot.dataset.city;
  spot.classList.add('seen');
  citySeen += 1;
  cityLine = cityLines[key] || '';
  if (cityLine) chapterDialogue.textContent = cityLine;
  openChapterImage(cityImages[key], cityLine, 'city', () => {
    if (citySeen === 3) {
      citySpots.classList.add('hidden');
      holdPrompt.classList.remove('hidden');
      chapterDialogue.textContent = 'She holds out her hand.';
      chapterLine.textContent = 'One More Thing';
    }
  });
});

function beginHold(event) {
  if (event) event.preventDefault();
  if (holdDone) return;
  holdBtn.classList.add('holding');
  holdStart = performance.now();
  holdFill.style.width = '0%';
  cancelAnimationFrame(holdFrame);
  holdFrame = requestAnimationFrame(updateHold);
}

function updateHold(now) {
  const progress = Math.min(1, (now - holdStart) / 1400);
  holdFill.style.width = `${progress * 100}%`;
  if (progress >= 1) completeHold();
  else holdFrame = requestAnimationFrame(updateHold);
}

function cancelHold() {
  if (holdDone) return;
  cancelAnimationFrame(holdFrame);
  holdBtn.classList.remove('holding');
  holdFill.style.width = '0%';
}

function completeHold() {
  if (holdDone) return;
  holdDone = true;
  cancelAnimationFrame(holdFrame);
  holdBtn.classList.remove('holding');
  holdFill.style.width = '100%';
  holdPrompt.classList.add('hidden');
  stage = 'cityDone';
  chapterSpeaker.textContent = 'Narrator';
  chapterDialogue.textContent = 'Everything good feels as if it will last forever.';
  chapterLine.textContent = 'The Ordinary World';
  chapterNext.classList.add('hidden');
  openChapterImage(cityImages.handhold, 'Everything good feels as if it will last forever.', 'hand', () => startBureau());
}

holdBtn.addEventListener('pointerdown', beginHold);
holdBtn.addEventListener('pointerup', cancelHold);
holdBtn.addEventListener('pointercancel', cancelHold);
holdBtn.addEventListener('pointerleave', cancelHold);
holdBtn.addEventListener('keydown', (event) => { if (event.key === ' ' || event.key === 'Enter') beginHold(event); });
holdBtn.addEventListener('keyup', (event) => { if (event.key === ' ' || event.key === 'Enter') cancelHold(); });

formBtn.addEventListener('click', () => {
  formModal.classList.remove('hidden');
  formBtn.classList.add('hidden');
  if (typeof unlockNote === 'function') unlockNote(5);
});

function closeTheForm() {
  formModal.classList.add('hidden');
  if (!signed) formBtn.classList.remove('hidden');
}

signForm.addEventListener('click', () => {
  signed = true;
  formModal.classList.add('hidden');
  formBtn.classList.add('hidden');
  stage = 'bureauSigned';
  chapterSpeaker.textContent = 'Narrator';
  chapterDialogue.textContent = 'The form is signed. The instrument is waiting.';
  chapterLine.textContent = 'Room 03';
  chapterNext.classList.remove('hidden');
  chapterNext.innerHTML = 'Go to Room 03 <span>&rsaquo;</span>';
});

closeForm.addEventListener('click', closeTheForm);
formLater.addEventListener('click', closeTheForm);
formModal.addEventListener('click', (event) => { if (event.target === formModal) closeTheForm(); });

document.querySelector('#endNotesBtn').addEventListener('click', () => {
  if (typeof openNote === 'function') openNote(notesUnlocked.length - 1);
});

loveScene.addEventListener('click', () => {
  if (!chapterStarted && !loveClosing) {
    loveClosing = true;
    clearTimeout(loveTimer);
    loveScene.classList.add('is-out');
    setTimeout(openChapterTwo, 700);
  }
});

document.addEventListener('keydown', (event) => {
  if (loveScene.classList.contains('hidden')) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    clearTimeout(loveTimer);
    loveScene.classList.add('is-out');
    setTimeout(openChapterTwo, 700);
  }
});
