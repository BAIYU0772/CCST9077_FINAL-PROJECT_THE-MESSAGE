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
  ['旁白', '露西出差回来了。'],
  ['露西', '好久不见，亲爱的。收到我对你的想念了吗？'],
  ['你', '我也爱你，露西。好好休息吧。'],
  ['露西', '每次工作回来看到你，就瞬间不累了……'],
  ['露西', '外面变化真的好快。你听说美丽新世界的事了吗？'],
  ['露西', '你觉得真的会有这种天堂一样的地方存在吗？'],
  ['你', '对我来说，有你的地方就是天堂。'],
  ['旁白', '她笑了。窗外，雨后的城市闪烁着冷冽的霓虹灯。']
];

const cityLines = {
  busker: '街头乐手拉着一首似曾相识的曲子。后来露西轻轻哼起来，调子有点不对。',
  bakery: '她买了两个点心，把你爱吃的那个口味递给你。',
  puddle: '你一脚踩进水坑。还没等你假装是故意的，她已经笑了。'
};

const bureauLines = [
  ['旁白', '工作局的景色总是一样。寂静的大厅，匆忙来往的沉默的人们。没有昼夜，也没有人讨论时间。'],
  ['主管', '最近，你的工作记录很稳定。上面决定让你参与一个新项目。这决定了你是否能够升迁去美丽新世界。'],
  ['你', '什么项目？'],
  ['主管', '一项关于情感信号的实验。'],
  ['你', '情感信号？'],
  ['主管', '人会说谎，会犹豫，也会改变主意。但身体留下的数据，有时更诚实。'],
  ['你', '你们想用数据判断一个人是否爱另一个人？'],
  ['主管', '我们不判断。我们测量。'],
  ['你', '这两件事有什么区别？'],
  ['主管', '区别在于，测量结果不会因为你不愿意相信，就发生改变。'],
  ['旁白', '主管将一份实验档案推到你面前。屏幕上只有一个名字。'],
  ['主管', '她最近正好出差回来了吧？'],
  ['你', '用什么测？'],
  ['主管', 'NV 色心磁力计。它能捕捉极其微弱的磁场变化。'],
  ['主管', '接下来，我们可以从她的生理信号中，得到想要的答案。'],
  ['主管', '（拍了拍你的肩膀）这可是天大的好机会，要把握住啊。'],
  ['主管', '美丽新世界就在眼前了。']
];

const doorLines = [
  ['主管', '她在等你。'],
  ['旁白', '门开了。房间里有仪器和干净纸张的气味。']
];

noteData.push({
  title: '观察、测量、解释',
  lede: '物理信号和情感事实不是同一种东西。',
  body: `<p>评估表至少在纸面上分了三层：</p><ul><li><strong>观察</strong>——探测器记录荧光。</li><li><strong>测量</strong>——系统把信号换算成磁场。</li><li><strong>解释</strong>——工作局把磁场转换成情感指数。</li></ul><p>前两层可以是物理测量。第三层是分类：一个模型决定“磁场”意味着某个人感情中的什么东西。</p><div class="note-takeaway"><b>重点</b>磁场是物理量。情感指数是叠加在它之上的断言。表格没有说明，前者如何变成后者。</div>`,
  source: '项目设计文档；观察、测量、解释的区分。'
});

function showLoveScene() {
  document.querySelector('#terminalScene').classList.add('hidden');
  document.querySelector('#storyScene').classList.add('hidden');
  document.querySelector('#chapterScene').classList.add('hidden');
  document.querySelector('#notesModal').classList.add('hidden');
  loveScene.classList.remove('hidden');
  loveScene.classList.remove('is-out');
  loveWord.className = 'love-word decrypt-flash';
  loveWord.textContent = '解密完成';
  clearTimeout(loveTimer);
  loveTimer = setTimeout(typeLove, 900);
}

function typeLove() {
  loveWord.className = 'love-word typing';
  loveWord.textContent = '';
  let index = 0;
  const text = '我爱你';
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
  chapterLabel.textContent = '· 第二章';
  chapterKicker.textContent = '第二章';
  stage = 'apartment';
  lineIndex = 0;
  citySeen = 0;
  holdDone = false;
  signed = false;
  setBackground('apartment', '第二天 / 公寓', '20:12');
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
  chapterNext.innerHTML = '继续 <span>&rsaquo;</span>';
}

function startCity() {
  stage = 'city';
  lineIndex = 0;
  citySeen = 0;
  holdDone = false;
  chapterImageOverlay.classList.add('hidden');
  setBackground('city', '城市 / 雨后', '18:40');
  citySpots.classList.remove('hidden');
  holdPrompt.classList.add('hidden');
  chapterNext.classList.add('hidden');
  chapterSpeaker.textContent = '旁白';
  chapterDialogue.textContent = '她走在你身边。和往常的约会一样，你们都没有说什么重要的话，只是放松地聊着。';
  chapterLine.textContent = '普通世界';
}

function startBureau() {
  stage = 'bureau';
  lineIndex = 0;
  chapterImageOverlay.classList.add('hidden');
  if (window.playTrack) window.playTrack('bureau');
  setBackground('bureau', '工作局 / 大厅', '08:40');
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
  setBackground('door', '工作局 / 03 号房间', '09:06');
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
  chapterLabel.textContent = '· 第二章 / 完成';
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
  chapterImageNext.innerHTML = '继续 <span>&rsaquo;</span>';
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
      chapterDialogue.textContent = '她伸出手。';
      chapterLine.textContent = '还有一件事';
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
  chapterSpeaker.textContent = '旁白';
  chapterDialogue.textContent = '一切美好都像是会永恒存在一样。';
  chapterLine.textContent = '普通世界';
  chapterNext.classList.add('hidden');
  openChapterImage(cityImages.handhold, '一切美好都像是会永恒存在一样。', 'hand', () => startBureau());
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
  chapterSpeaker.textContent = '旁白';
  chapterDialogue.textContent = '表格已签署。仪器在等待。';
  chapterLine.textContent = '03 号房间';
  chapterNext.classList.remove('hidden');
  chapterNext.innerHTML = '前往 03 号房间 <span>&rsaquo;</span>';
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
