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
  ['Narrator', 'A quiet, late night in the city.'],
  ['Narrator', 'Rain streaks across the glass, leaving bright trails like meteors. On the desk, a terminal lights up with a soft ring of green.'],
  ['System', 'Transmission received  /  Source: Lucy'],
  ['System', 'Message encrypted. Using the BB84 protocol.'],
  ['You', 'A message from Lucy...'],
  ['You', 'All right. Let me see what you sent.']
];

const noteData = [
  {
    title: 'The Shape of BB84',
    lede: 'A quantum key distribution protocol — not quantum chat software.',
    body: `<p>BB84 lets two people — Lucy and the protagonist — agree on a random secret key. What travels over the quantum channel is <strong>key material</strong>, encoded in the ideal description by single photons. It does not carry the message itself.</p><ul><li>Lucy picks a random bit value and one of two bases for each qubit.</li><li>You choose a measurement basis for each qubit without knowing which basis she used.</li><li>You compare bases publicly — never the bit values — and keep only the positions where the bases match.</li><li>From the surviving bits you draw a sample, reveal it, and estimate the error rate.</li><li>If the check passes, the remaining bits become the key.</li><li>The message itself is ordinary classical ciphertext, encrypted with that key.</li></ul><div class="note-takeaway"><b>Key point</b>"I love you" is not sent as a string of qubits. The qubits produce the key; the key decrypts a classical message.</div>`,
    source: 'Bennett & Brassard（1984）。'
  },
  {
    title: 'Quantum Measurement',
    lede: 'A qubit has no label on it saying "this is which bit." How you measure decides what you can get.',
    body: `<p>Lucy prepares each qubit in one of two bases:</p><ul><li><strong>Z (rectilinear basis)</strong>: ↑ = 0, → = 1</li><li><strong>X (diagonal basis)</strong>: ↗ = 0, ↘ = 1</li></ul><p>If you measure in the same basis Lucy used, the result is deterministic on a noiseless channel. If you pick the other basis, the result is random. The two states within a basis are orthogonal to each other; states from different bases are non-orthogonal.</p><p>No single measurement can tell all four BB84 states apart with certainty. That is why, without knowing Lucy's basis, you cannot simply "read off" her bit.</p><div class="note-takeaway"><b>In the game</b>Each click measures one arriving quantum state. The game never peeks at Lucy's basis.</div>`,
    source: 'The mapping between 0/1 and the arrows is a convention, not a law of physics.'
  },
  {
    title: 'Basis Sifting',
    lede: 'Compare the bases, not the bits.',
    body: `<p>Once every qubit has been measured, Lucy and you publicly announce which basis each position used. You do not reveal the measured bit values. Where the bases match, your result should equal Lucy's bit on a noiseless channel; where they differ, your result is random and carries no shared information.</p><p>The matching positions make up the <strong>sifted key</strong>. On average, half of the positions survive. The rest are thrown away.</p><div class="note-takeaway"><b>Why it works</b>Guessing the wrong basis gives a random result. Lucy and the protagonist throw that bit away instead of pretending it carries information.</div>`,
    source: 'The sifted key is sometimes also called the raw key before error correction. Textbooks do not use exactly the same terminology.'
  },
  {
    title: 'Quantum Bit Error Rate',
    lede: 'Errors are the fingerprint an eavesdropper leaves behind — but a fingerprint is not a proof.',
    body: `<p>A random sample is drawn from the sifted key and compared publicly. The fraction of wrong bits in that sample estimates the <strong>quantum bit error rate (QBER)</strong>. Sampled positions can no longer go into the secret key.</p><p>If Eve intercepts every qubit, measures it in a random basis, and resends a replacement state, she picks the wrong basis half the time. In those cases your result becomes random. The QBER of the sifted bits is then about <strong>25%</strong>.</p><p>In the ideal asymptotic single-photon BB84 model, no secure key can be guaranteed once the QBER rises above roughly <strong>11%</strong>. Real systems require finite-key analysis, and the thresholds differ.</p><div class="note-takeaway"><b>Important</b>Zero errors in a finite sample do not prove that Eve is absent. They give only a statistical bound. This game does not force errors to appear.</div>`,
    source: 'Real implementations also have to deal with imperfect detectors, loss, and side channels.'
  },
  {
    title: 'The Key Does Not End Here',
    lede: 'Passing eavesdropping detection does not mean the two sides already hold a secure key they can use directly.',
    body: `<p>A real BB84 system still needs classical post-processing:</p><ul><li><strong>Error correction</strong>: reconcile Lucy's and the protagonist's measurement differences so the final keys match.</li><li><strong>Privacy amplification</strong>: compress the key to reduce what a potential eavesdropper knows.</li><li><strong>Authenticated channel</strong>: confirm who you are talking to and prevent impersonation.</li></ul><p>This game mainly simulates quantum-state measurement, basis sifting, and eavesdropping detection; the post-processing above is not fully implemented in the game.</p><div class="note-takeaway"><b>Key point</b>A protocol can prove that a channel is private. It cannot prove that what was said over it was sincere.</div>`,
    source: 'Nielsen & Chuang, Chapter 12.'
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
    'A Key Is Required',
    'Source: Lucy / Recipient: You',
    `<h2>Lucy's message is encrypted.</h2>
     <p class="lede">Before you can read it, you and Lucy need a shared key. This chapter uses BB84 — the first quantum key distribution protocol.</p>
     <div class="protocol-card"><h3>Here is what you will do</h3><ul class="protocol-list"><li>Measure 12 arriving qubits</li><li>Choose one of two bases for each qubit</li><li>Compare bases and keep the matching positions</li><li>Draw a sample and check for errors</li></ul></div>
     <p>Lucy prepared these quantum states. Until the public comparison, you will not know which basis she used. If you chose the same basis, then on an ideal noiseless channel your measurement result is the bit she prepared.</p>
     <p class="muted">This is a teaching simulation of an idealized protocol. It compresses the classical post-processing that follows.</p>`,
    'Begin Key Exchange',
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
    'Quantum Receiver',
    `Qubit ${i + 1} of 12 / Attempt ${round}`,
    `<h2>Measure the arriving quantum state</h2>
     <p class="lede">Choose a measurement basis for each qubit Lucy sends. Until the comparison stage, your choice stays private.</p>
     <div class="measure-track">${track}</div>
     <p class="muted">Qubit ${String(i + 1).padStart(2, '0')} of 12</p>
     <div class="qubit-card"><div class="num">Incoming quantum state</div><div class="symbol">◈</div><div class="result">Received / basis unknown</div></div>
     <div class="basis-row">
       <button class="basis-btn" data-basis="Z"><span class="symbol">Z</span><span><span class="name">Rectilinear basis</span><span class="sub">Z basis · ↑ = 0, → = 1</span></span></button>
       <button class="basis-btn" data-basis="X"><span class="symbol">X</span><span><span class="name">Diagonal basis</span><span class="sub">X basis · ↗ = 0, ↘ = 1</span></span></button>
     </div>
     <p class="hint">Choose a basis. Each quantum state can be measured only once.</p>`,
    'Awaiting Measurement',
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
    'Measurement Complete',
    '12 quantum states recorded',
    `<h2>All quantum states have been measured.</h2>
     <p class="lede">Your measurement record can now go to public comparison. Lucy has not yet revealed her bases.</p>
     <div class="summary-row"><div><span>States measured</span><b>12</b></div><div><span>Bases you used</span><b>${bobBases.filter((b) => b === 'Z').length} Z / ${bobBases.filter((b) => b === 'X').length} X</b></div><div><span>Next step</span><b>Basis comparison</b></div></div>
     <p class="muted">The recorded bit values are still private. The next step reveals only the basis choices.</p>`,
    'Compare Bases',
    compareBases
  );
}

function compareBases() {
  phase = 'compare';
  matched = [];
  const cards = Array.from({ length: TOTAL_QUBITS }, (_, i) => {
    const keep = aliceBases[i] === bobBases[i];
    if (keep) matched.push(i);
    return `<div class="compare-card ${keep ? 'keep' : 'drop'}"><div class="pos">${String(i + 1).padStart(2, '0')}</div><div class="bases"><span>Lucy <b>${basisLabel(aliceBases[i])}</b></span><br><span>You <b>${basisLabel(bobBases[i])}</b></span></div><div class="badge">${keep ? 'Keep' : 'Drop'}</div></div>`;
  }).join('');
  setTerminal(
    'Basis Comparison',
    'Public classical channel is open',
    `<h2>Compare the bases, not the bits.</h2><p class="lede">Lucy reveals the basis she used at each position. You reveal yours. The measured bit values stay hidden.</p><div class="compare-grid">${cards}</div><div class="summary-row"><div><span>Matching positions</span><b>${matched.length} / 12</b></div><div><span>Discarded</span><b>${12 - matched.length}</b></div><div><span>Sifted key</span><b>${matched.length} bits</b></div></div><p class="muted">Only matching positions enter the sifted key. Every other result is discarded.</p>`,
    'Continue to Channel Check',
    () => { unlockNote(2); renderSampling(); }
  );
}

function renderSampling() {
  phase = 'sampling';
  if (matched.length < SAMPLE_SIZE) {
    setTerminal('Not Enough Key Material', 'Too few bits left after sifting', `<h2>Too few matching bases.</h2><p class="lede">Only ${matched.length} positions passed basis sifting. The game needs at least 4 positions to run the sample check.</p><p>This key is void. Ask Lucy to send a fresh block of quantum states.</p>`, 'Request Retransmission', retry);
    return;
  }
  sampleIndices = shuffle(matched).slice(0, SAMPLE_SIZE).sort((a, b) => a - b);
  const cards = sampleIndices.map((index) => `<div class="sample-card"><span>Position ${String(index + 1).padStart(2, '0')}</span><b>Hidden until the check</b><i>Will be removed from the key</i></div>`).join('');
  setTerminal(
    'Channel Integrity Check',
    `${matched.length} sifted bits / 4 already sampled`,
    `<h2>Sacrifice a random sample.</h2><p class="lede">Draw 4 random positions from the sifted key. Their bit values will be revealed and compared.</p><div class="sample-grid">${cards}</div><p>If a bit you drew does not match Lucy's, the transmission picked up errors. The more errors you find, the less you can trust the remaining key.</p><p class="muted">Sampled positions are burned: they can never enter the final key.</p>`,
    'Reveal the Sample and Estimate QBER',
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
    return `<tr class="${error ? 'error' : ''}"><td>${String(index + 1).padStart(2, '0')}</td><td>${aliceBits[index]}</td><td>${results[index]}</td><td class="${error ? 'error' : ''}">${error ? 'Error' : 'Match'}</td></tr>`;
  }).join('');
  unlockNote(3);
  const headline = bad ? 'Channel Check Failed' : 'Channel Check Passed';
  const detail = bad ? 'The estimated error rate is above the decision threshold set for this game. The key is rejected and cannot be used any further.' : 'The observed error rate falls within the acceptable range set for this game. The protocol can move on to key generation.';
  const caveat = bad
    ? 'The disturbance could come from an eavesdropper, from detector noise, or from something else. A single sample cannot tell you which.'
    : 'Not enough errors were observed in this finite sample, but that does not prove Eve is absent — it only gives a statistical bound.';
  const remaining = matched.filter((index) => !sampleIndices.includes(index));
  const canExtend = !bad && sampleSize < 6 && remaining.length >= 3;
  const extendBlock = canExtend ? `<div class="inline-actions"><button class="small-btn" id="extendBtn">Check two more bits</button><span class="inline-note">A larger sample makes disturbance easier to catch.</span></div>` : '';

  setTerminal(
    headline,
    `Attempt ${round} / estimated QBER ${(qber * 100).toFixed(1)}% (from sample)`,
    `<h2>${headline}.</h2><p class="lede">These ${sampleSize} sample bits are now public. They have been removed from the key material.</p><table class="bits-table"><thead><tr><th>Position</th><th>Lucy</th><th>You</th><th>Check</th></tr></thead><tbody>${rows}</tbody></table><div class="verdict ${bad ? 'bad' : ''}"><div><div class="label">Estimated QBER (from sample)</div><div class="value">${(qber * 100).toFixed(1)}%</div></div><div class="muted">${errors.length} errors / ${sampleSize} sample bits</div></div><p>${detail}</p><p class="muted">${caveat}</p>${extendBlock}`,
    bad ? 'Request Retransmission' : 'Generate Key',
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
  setTerminal('New Transmission', 'Source: Lucy / backup relay', `<h2>The old key is void.</h2><p class="lede">Lucy sends an entirely new block of quantum states through another relay. A rejected key is never reused.</p><div class="protocol-card"><h3>What changes</h3><ul class="protocol-list"><li>New random bits and bases</li><li>Your new measurements</li><li>A new sifted key</li></ul></div><p class="muted">The earlier sample values are already public. They are no longer secret key material.</p>`, 'Receive New Quantum States', beginRound);
}

function distill() {
  phase = 'distill';
  unlockNote(4);
  const remaining = Math.max(0, matched.length - sampleIndices.length);
  setTerminal(
    'Key Generation',
    'Channel Check Complete',
    `<h2>The sample passed. The key material is kept.</h2><p class="lede">You and Lucy have completed basis sifting and the channel sample check. The sample bits that were compared publicly have been removed from the key material.</p><div class="summary-row"><div><span>Sifted bits</span><b>${matched.length}</b></div><div><span>Sample removed</span><b>${sampleIndices.length}</b></div><div><span>Key material left</span><b>${remaining}</b></div></div><div class="key-steps"><div class="key-step"><b>Basis sifting</b><span>Keep positions with the same measurement basis</span></div><div class="key-step"><b>Channel check</b><span>Estimate the error rate from a public sample</span></div><div class="key-step"><b>Key material</b><span>Keep the matching bits that were never revealed</span></div></div><p class="muted">This is a teaching simulation of BB84 key generation. A real system also needs classical post-processing such as error correction, privacy amplification, and an authenticated channel.</p><p class="muted">A passed sample is only statistical evidence. It does not mean Eve is definitely absent.</p>`,
    'Decrypt Message',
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
    toast('Science notes unlock as you play.');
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
