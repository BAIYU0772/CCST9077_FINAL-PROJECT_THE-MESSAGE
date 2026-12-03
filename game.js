const $ = (selector) => document.querySelector(selector);

const storyScene = $('#storyScene');
const terminalScene = $('#terminalScene');
const speaker = $('#speaker');
const dialogue = $('#dialogue');
const lineCount = $('#lineCount');
const terminalTitle = $('#terminalTitle');
const terminalStatus = $('#terminalStatus');
const terminalContent = $('#terminalContent');
const terminalAction = $('#terminalAction');

const TOTAL_QUBITS = 12;
const SAMPLE_SIZE = 4;
const QBER_THRESHOLD = 0.11;

let storyIndex = 0;
let round = 1;
let phase = 'welcome';
let currentQubit = 0;
let aliceBits = [];
let aliceBases = [];
let bobBases = [];
let results = [];
let eveBases = [];
let eveActive = false;
let matched = [];
let sampleIndices = [];
let notesUnlocked = [0];
let noteCursor = 0;
let toastTimer = null;
let noteAlertTimer = null;

const story = [
  ['旁白', '城市里一个平静的深夜。'],
  ['旁白', '雨丝落在玻璃上，划出如流星般的亮痕。桌上的终端亮起一圈柔和的绿光。'],
  ['系统', '收到传输  /  来源：露西'],
  ['系统', '消息已加密。使用 BB84 协议。'],
  ['你', '露西发来的消息……'],
  ['你', '好吧。让我看看你发了什么。']
];

const noteData = [
  {
    title: 'BB84 的轮廓',
    lede: '一个量子密钥分发协议——不是量子聊天软件。',
    body: `<p>BB84 让两个人——露西和主角——协商出一把随机的秘密密钥。量子信道传输的是<strong>密钥材料</strong>，在理想描述中由单光子编码。它不传输消息本身。</p><ul><li>露西为每个量子比特随机选择一个比特值和两种基之一。</li><li>你在不知道她用了哪种基的情况下，为每个量子比特选择测量基。</li><li>你们公开比对基——绝不公开比特值——只保留基相同的位置。</li><li>从保留下来的比特中抽取样本，公开并估计误码率。</li><li>如果检查通过，剩余比特用于生成密钥。</li><li>消息本身是普通的经典密文，用这把密钥加密。</li></ul><div class="note-takeaway"><b>重点</b>“我爱你”不是以一串量子比特发送的。量子比特产生密钥；密钥解密一条经典消息。</div>`,
    source: 'Bennett & Brassard（1984）。'
  },
  {
    title: '量子测量',
    lede: '量子比特身上没有写着“我是哪个比特”的标签。测量方式决定了你能得到什么。',
    body: `<p>露西用两种基之一准备每个量子比特：</p><ul><li><strong>Z（直角基）</strong>：↑ = 0，→ = 1</li><li><strong>X（对角基）</strong>：↗ = 0，↘ = 1</li></ul><p>如果你用和露西相同的基测量，在无噪声信道上结果是确定的。如果你选了另一种基，结果就是随机的。同一个基内的两个态彼此正交；不同基之间的态是非正交的。</p><p>没有任何一次测量能确定地区分全部四个 BB84 态。这就是为什么在不知道露西的基时，你不能直接“读出”她的比特。</p><div class="note-takeaway"><b>在游戏中</b>每次点击测量一个到达的量子态。游戏没有偷偷查看露西的基。</div>`,
    source: '0/1 与箭头的对应关系是约定，不是物理定律。'
  },
  {
    title: '基筛选',
    lede: '比对基，不要比对比特。',
    body: `<p>所有量子比特测量完成后，露西和你公开每个位置使用了哪一种基。你们不公开测量得到的比特值。基相同的位置，在无噪声信道上，你的结果应当等于露西的比特；基不同的位置，你的结果是随机的，不包含共享信息。</p><p>匹配的位置组成<strong>筛后密钥</strong>。平均而言，一半位置会留下来。其余位置被丢弃。</p><div class="note-takeaway"><b>为什么有效</b>猜错基会得到随机结果。露西和主角会把这个比特扔掉，而不是假装它携带信息。</div>`,
    source: '筛后密钥有时也被称为误码纠错前的原始密钥。不同教材的术语不完全一致。'
  },
  {
    title: '量子比特误码率',
    lede: '误码是窃听者留下的指纹——但指纹不是证明。',
    body: `<p>从筛后密钥中随机抽取样本并公开比对。样本中错误比特的比例，估计的是<strong>量子比特误码率（QBER）</strong>。被抽中的位置不能再进入秘密密钥。</p><p>如果 Eve 截获每个量子比特，用随机基测量，再重发一个替代态，那么她有一半概率选错基。在这些情况下，你的结果会变成随机。筛后比特的 QBER 大约为 <strong>25%</strong>。</p><p>在理想的渐近单光子 BB84 模型中，QBER 高于大约 <strong>11%</strong>，就无法保证安全密钥。真实系统需要有限密钥分析，阈值也各不相同。</p><div class="note-takeaway"><b>重要</b>有限样本中零错误，不能证明 Eve 不存在。它只给出统计上的界。这个游戏不会强行制造错误。</div>`,
    source: '真实实现还要面对探测器不完美、损耗和侧信道。'
  },
  {
    title: '密钥并不止于此',
    lede: '通过窃听检测，并不意味着双方已经得到了可以直接使用的安全密钥。',
    body: `<p>实际 BB84 系统还需要经典后处理：</p><ul><li><strong>误码纠错</strong>：协调露西和主角的测量差异，使最终密钥一致。</li><li><strong>隐私放大</strong>：压缩密钥，降低潜在窃听者掌握的信息。</li><li><strong>认证信道</strong>：确认通信对象身份，防止冒充。</li></ul><p>本游戏主要模拟量子态测量、基筛选和窃听检测；上述后处理没有在游戏中完整实现。</p><div class="note-takeaway"><b>重点</b>协议可以证明一条信道是私密的，不能证明经过它的话语是真诚的。</div>`,
    source: 'Nielsen & Chuang，第 12 章。'
  }
];

function randomBit() { return Math.random() < 0.5 ? 0 : 1; }
function randomBasis() { return Math.random() < 0.5 ? 'Z' : 'X'; }
function randomArray(length, factory) { return Array.from({ length }, factory); }
function basisLabel(basis) { return basis; }
function shuffle(values) {
  const array = [...values];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function renderStory() {
  const line = story[storyIndex];
  speaker.textContent = line[0];
  dialogue.textContent = line[1];
  lineCount.textContent = `${String(storyIndex + 1).padStart(2, '0')} / ${String(story.length).padStart(2, '0')}`;
}

function nextStory() {
  if (storyIndex < story.length - 1) {
    storyIndex += 1;
    renderStory();
  } else {
    startTerminal();
  }
}

$('#nextBtn').onclick = nextStory;

function setTerminal(title, status, html, button, handler, alert = false) {
  terminalTitle.textContent = title;
  terminalStatus.textContent = status;
  terminalContent.innerHTML = html;
  terminalAction.textContent = button;
  terminalAction.disabled = false;
  terminalAction.onclick = handler;
  terminalScene.classList.toggle('alert', alert);
}

function startTerminal() {
  storyScene.classList.add('hidden');
  terminalScene.classList.remove('hidden');
  round = 1;
  phase = 'welcome';
  if (window.playTrack) window.playTrack('bb84');
  renderWelcome();
}

function renderWelcome() {
  setTerminal(
    '需要密钥',
    '来源：露西 / 接收者：你',
    `<h2>露西的消息已加密。</h2>
     <p class="lede">在读取它之前，你和露西需要一把共享的密钥。这一章使用 BB84——第一个量子密钥分发协议。</p>
     <div class="protocol-card"><h3>你将会做这些事</h3><ul class="protocol-list"><li>测量 12 个到达的量子比特</li><li>为每个量子比特选择两种基之一</li><li>比对基，保留相同的位置</li><li>抽取样本检查误码</li></ul></div>
     <p>露西准备了这些量子态。在公开比对之前，你不会知道她用了哪一种基。如果你们选择了相同的基，在理想的无噪声信道中，你的测量结果就是她准备的那个比特。</p>
     <p class="muted">这是一个理想化协议的教学模拟。它会压缩后面的经典后处理过程。</p>`,
    '开始密钥交换',
    beginRound
  );
}

function beginRound() {
  phase = 'measure';
  currentQubit = 0;
  bobBases = [];
  results = [];
  matched = [];
  sampleIndices = [];
  aliceBits = randomArray(TOTAL_QUBITS, randomBit);
  aliceBases = randomArray(TOTAL_QUBITS, randomBasis);
  eveActive = round === 1;
  eveBases = randomArray(TOTAL_QUBITS, randomBasis);
  renderMeasure();
}

function renderMeasure() {
  if (currentQubit >= TOTAL_QUBITS) {
    renderMeasurementComplete();
    return;
  }
  const i = currentQubit;
  const track = Array.from({ length: TOTAL_QUBITS }, (_, index) => {
    const state = index < i ? 'done' : index === i ? 'current' : '';
    return `<span class="track-dot ${state}">${String(index + 1).padStart(2, '0')}</span>`;
  }).join('');

  setTerminal(
    '量子接收器',
    `第 ${i + 1} 个量子比特 / 共 12 个 / 第 ${round} 次尝试`,
    `<h2>测量到达的量子态</h2>
     <p class="lede">为露西发来的每个量子比特选择测量基。在比对阶段之前，你的选择是私密的。</p>
     <div class="measure-track">${track}</div>
     <p class="muted">第 ${String(i + 1).padStart(2, '0')} 个量子比特 / 共 12 个</p>
     <div class="qubit-card"><div class="num">入射量子态</div><div class="symbol">◈</div><div class="result">已接收 / 基未知</div></div>
     <div class="basis-row">
       <button class="basis-btn" data-basis="Z"><span class="symbol">Z</span><span><span class="name">直角基</span><span class="sub">Z 基 · ↑ = 0，→ = 1</span></span></button>
       <button class="basis-btn" data-basis="X"><span class="symbol">X</span><span><span class="name">对角基</span><span class="sub">X 基 · ↗ = 0，↘ = 1</span></span></button>
     </div>
     <p class="hint">选择一种基。每个量子态只能测量一次。</p>`,
    '等待测量',
    () => {}
  );
  terminalAction.disabled = true;
  document.querySelectorAll('[data-basis]').forEach((button) => {
    button.addEventListener('click', () => chooseBasis(button.dataset.basis));
  });
}

function chooseBasis(basis) {
  if (phase !== 'measure' || currentQubit >= TOTAL_QUBITS) return;
  const i = currentQubit;
  bobBases.push(basis);
  let bit;
  if (eveActive) {
    const eveBit = eveBases[i] === aliceBases[i] ? aliceBits[i] : randomBit();
    bit = basis === eveBases[i] ? eveBit : randomBit();
  } else {
    bit = basis === aliceBases[i] ? aliceBits[i] : randomBit();
  }
  results.push(bit);
  currentQubit += 1;
  if (currentQubit === TOTAL_QUBITS) unlockNote(1);
  renderMeasure();
}

function renderMeasurementComplete() {
  setTerminal(
    '测量完成',
    '已记录 12 个量子态',
    `<h2>所有量子态都已测量。</h2>
     <p class="lede">你的测量记录已经可以进入公开比对。露西还没有公开她的基。</p>
     <div class="summary-row"><div><span>已测量量子态</span><b>12</b></div><div><span>你使用的基</span><b>${bobBases.filter((b) => b === 'Z').length} 个 Z / ${bobBases.filter((b) => b === 'X').length} 个 X</b></div><div><span>下一步</span><b>基比对</b></div></div>
     <p class="muted">记录下来的比特值仍然是私密的。下一步只会公开基的选择。</p>`,
    '比对基',
    compareBases
  );
}

function compareBases() {
  phase = 'compare';
  matched = [];
  const cards = Array.from({ length: TOTAL_QUBITS }, (_, i) => {
    const keep = aliceBases[i] === bobBases[i];
    if (keep) matched.push(i);
    return `<div class="compare-card ${keep ? 'keep' : 'drop'}"><div class="pos">${String(i + 1).padStart(2, '0')}</div><div class="bases"><span>露西 <b>${basisLabel(aliceBases[i])}</b></span><br><span>你 <b>${basisLabel(bobBases[i])}</b></span></div><div class="badge">${keep ? '保留' : '丢弃'}</div></div>`;
  }).join('');
  setTerminal(
    '基比对',
    '公开经典信道已打开',
    `<h2>比对基，不比对比特。</h2><p class="lede">露西公开每个位置使用的基。你也公开自己的。测量得到的比特值仍然隐藏。</p><div class="compare-grid">${cards}</div><div class="summary-row"><div><span>匹配位置</span><b>${matched.length} / 12</b></div><div><span>丢弃</span><b>${12 - matched.length}</b></div><div><span>筛后密钥</span><b>${matched.length} 个比特</b></div></div><p class="muted">只有匹配的位置才能进入筛后密钥。其他结果全部丢弃。</p>`,
    '继续信道检查',
    () => { unlockNote(2); renderSampling(); }
  );
}

function renderSampling() {
  phase = 'sampling';
  if (matched.length < SAMPLE_SIZE) {
    setTerminal('密钥材料不足', '筛选后剩余比特太少', `<h2>匹配的基太少。</h2><p class="lede">只有 ${matched.length} 个位置通过了基筛选。游戏至少需要 4 个位置，才能进行样本检查。</p><p>这把密钥作废。请露西重新发送一段量子态。</p>`, '请求重传', retry);
    return;
  }
  sampleIndices = shuffle(matched).slice(0, SAMPLE_SIZE).sort((a, b) => a - b);
  const cards = sampleIndices.map((index) => `<div class="sample-card"><span>位置 ${String(index + 1).padStart(2, '0')}</span><b>检查前隐藏</b><i>将从密钥中移除</i></div>`).join('');
  setTerminal(
    '信道完整性检查',
    `${matched.length} 个筛后比特 / 已抽取 4 个`,
    `<h2>牺牲一段随机样本。</h2><p class="lede">从筛后密钥中随机抽取 4 个位置。它们的比特值会被公开并比对。</p><div class="sample-grid">${cards}</div><p>如果你抽到的比特和露西不一致，说明传输结果出现了误码。发现的错误越多，剩余密钥就越不可信。</p><p class="muted">被抽中的位置会被烧掉：它们不能再进入最终密钥。</p>`,
    '公开样本并估计 QBER',
    evaluateSample
  );
}

function evaluateSample() {
  phase = 'check';
  const sampleSize = sampleIndices.length;
  const errors = sampleIndices.filter((index) => results[index] !== aliceBits[index]);
  const qber = errors.length / sampleSize;
  const bad = qber > QBER_THRESHOLD;
  const rows = sampleIndices.map((index) => {
    const error = results[index] !== aliceBits[index];
    return `<tr class="${error ? 'error' : ''}"><td>${String(index + 1).padStart(2, '0')}</td><td>${aliceBits[index]}</td><td>${results[index]}</td><td class="${error ? 'error' : ''}">${error ? '错误' : '一致'}</td></tr>`;
  }).join('');
  unlockNote(3);
  const headline = bad ? '信道检查失败' : '信道检查通过';
  const detail = bad ? '估计误码率高于本游戏设定的判定阈值。密钥被拒绝，不能继续使用。' : '观察到的误码率在本游戏设定的可接受范围内。协议可以进入密钥生成阶段。';
  const caveat = bad
    ? '扰动可能来自窃听者、探测器噪声或其他来源。仅凭这一次样本，无法判断原因。'
    : '在这个有限样本中没有观察到足够多的错误，但这不能证明 Eve 不存在——它只能给出统计上的界。';
  const remaining = matched.filter((index) => !sampleIndices.includes(index));
  const canExtend = !bad && sampleSize < 6 && remaining.length >= 3;
  const extendBlock = canExtend ? `<div class="inline-actions"><button class="small-btn" id="extendBtn">再检查两个比特</button><span class="inline-note">更大的样本更容易发现扰动。</span></div>` : '';

  setTerminal(
    headline,
    `第 ${round} 次尝试 / 估计 QBER ${(qber * 100).toFixed(1)}%（基于样本）`,
    `<h2>${headline}。</h2><p class="lede">这 ${sampleSize} 个样本比特现在已经公开。它们已从密钥材料中移除。</p><table class="bits-table"><thead><tr><th>位置</th><th>露西</th><th>你</th><th>检查</th></tr></thead><tbody>${rows}</tbody></table><div class="verdict ${bad ? 'bad' : ''}"><div><div class="label">估计 QBER（基于样本）</div><div class="value">${(qber * 100).toFixed(1)}%</div></div><div class="muted">${errors.length} 个错误 / ${sampleSize} 个样本比特</div></div><p>${detail}</p><p class="muted">${caveat}</p>${extendBlock}`,
    bad ? '请求重传' : '生成密钥',
    bad ? retry : distill,
    bad
  );
  if (canExtend) $('#extendBtn').addEventListener('click', extendedCheck);
}

function extendedCheck() {
  const remaining = matched.filter((index) => !sampleIndices.includes(index));
  if (remaining.length < 3 || sampleIndices.length >= 6) return;
  const extra = shuffle(remaining).slice(0, 2);
  sampleIndices = [...sampleIndices, ...extra].sort((a, b) => a - b);
  evaluateSample();
}

function retry() {
  phase = 'retry';
  round += 1;
  setTerminal('新的传输', '来源：露西 / 备用中继', `<h2>旧密钥已作废。</h2><p class="lede">露西通过另一条中继发送一段全新的量子态。被拒绝的密钥不会被重复使用。</p><div class="protocol-card"><h3>变化</h3><ul class="protocol-list"><li>新的随机比特和基</li><li>你的新测量</li><li>新的筛后密钥</li></ul></div><p class="muted">之前的样本值已经公开。它们不再是秘密密钥材料。</p>`, '接收新量子态', beginRound);
}

function distill() {
  phase = 'distill';
  unlockNote(4);
  const remaining = Math.max(0, matched.length - sampleIndices.length);
  setTerminal(
    '密钥生成',
    '信道检查完成',
    `<h2>样本通过。密钥材料已保留。</h2><p class="lede">露西与你已经完成基筛选和信道抽样检查。被公开比较的样本比特已从密钥材料中移除。</p><div class="summary-row"><div><span>筛后比特</span><b>${matched.length}</b></div><div><span>样本移除</span><b>${sampleIndices.length}</b></div><div><span>剩余密钥材料</span><b>${remaining}</b></div></div><div class="key-steps"><div class="key-step"><b>基筛选</b><span>保留相同测量基的位置</span></div><div class="key-step"><b>信道检查</b><span>用公开样本估计误码率</span></div><div class="key-step"><b>密钥材料</b><span>保留未公开的匹配比特</span></div></div><p class="muted">这是对 BB84 密钥生成过程的教学模拟。实际系统还需要误码纠错、隐私放大和认证信道等经典后处理步骤。</p><p class="muted">样本通过只是统计证据，并不意味着 Eve 一定不存在。</p>`,
    '解密消息',
    decrypt
  );
}

function decrypt() {
  phase = 'done';
  showLoveScene();
}

/* notes */

function showNoteAlert(title) {
  const alertBox = $('#noteAlert');
  const count = $('#noteCount');
  if (!alertBox) return;
  $('#noteAlertTitle').textContent = title;
  alertBox.classList.remove('hidden');
  alertBox.style.animation = 'none';
  void alertBox.offsetWidth;
  alertBox.style.animation = '';
  count.classList.remove('pulse');
  void count.offsetWidth;
  count.classList.add('pulse');
  clearTimeout(noteAlertTimer);
  noteAlertTimer = setTimeout(() => {
    alertBox.classList.add('hidden');
    count.classList.remove('pulse');
  }, 6000);
}

function unlockNote(index) {
  if (notesUnlocked.includes(index)) return;
  notesUnlocked.push(index);
  noteCursor = notesUnlocked.length - 1;
  $('#noteCount').textContent = notesUnlocked.length;
  showNoteAlert(noteData[index].title);
}

function openNote(index) {
  if (!notesUnlocked.length) {
    toast('科学笔记会随着游玩逐步解锁。');
    return;
  }
  noteCursor = Math.max(0, Math.min(index, notesUnlocked.length - 1));
  const data = noteData[notesUnlocked[noteCursor]];
  $('#noteTitle').textContent = data.title;
  $('#noteLede').textContent = data.lede;
  $('#noteBody').innerHTML = data.body;
  $('#noteSource').textContent = data.source || '';
  $('#noteIndex').textContent = `${noteCursor + 1} / ${notesUnlocked.length}`;
  $('#notesModal').classList.remove('hidden');
  $('.note-card').scrollTop = 0;
  $('#noteAlert').classList.add('hidden');
  $('#noteCount').classList.remove('pulse');
  clearTimeout(noteAlertTimer);
}

function closeNotes() { $('#notesModal').classList.add('hidden'); }

$('#journalBtn').addEventListener('click', () => openNote(notesUnlocked.length - 1));
$('#closeNotes').addEventListener('click', closeNotes);
$('#prevNote').addEventListener('click', () => openNote(noteCursor - 1));
$('#nextNote').addEventListener('click', () => openNote(noteCursor + 1));
$('#restartBtn').addEventListener('click', () => location.reload());
$('#notesModal').addEventListener('click', (event) => { if (event.target.id === 'notesModal') closeNotes(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNotes(); });

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.add('hidden'), 2400);
}

$('#noteCount').textContent = notesUnlocked.length;
renderStory();
