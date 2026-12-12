const $ = s => document.querySelector(s);
let currentBubble = null;
// Navigation: sidebar stays fixed, only the right area changes
document.querySelectorAll('.nav').forEach(b => b.onclick = () => {
  document.querySelectorAll('.nav,.view').forEach(e => e.classList.remove('active'));
  b.classList.add('active');
  $('#' + b.dataset.view).classList.add('active');
  $('#side').classList.remove('open');
  if (b.dataset.view === 'chat') resetChat();
});
$('#menu').onclick = () => $('#side').classList.toggle('open');

// ---------- Local AI worker ----------
const worker = new Worker('ai-worker.js', {type: 'module'});
const pending = new Map();   // request id -> {resolve, reject}

worker.onmessage = ({data}) => {
  if (data.partial !== undefined) {
    // streaming chunk: keep the raw text and re-render it as Markdown
    if (!currentBubble) return;
    currentBubble._raw = (currentBubble._raw || '') + data.partial;
    setReply(currentBubble, currentBubble._raw);
    msgs.scrollTop = 1e9;
    return;
  }
  if (data.done) {
    // final message: resolve the waiting request
    const req = pending.get(data.id);
    if (req) {
      pending.delete(data.id);
      req.resolve(data.text);
    }
  }
};

worker.onerror = e => {
  pending.forEach(req => req.reject(new Error('AI worker failed: ' + (e.message || 'see console (F12)'))));
  pending.clear();
};

const withTimeout = (p, ms) => {
  let timer;
  return Promise.race([
    p,
    new Promise((_, rej) => {
      timer = setTimeout(() => rej(new Error('No response within ' + Math.round(ms / 60000) + ' minutes')), ms);
    })
  ]).finally(() => clearTimeout(timer));
};

const ask = messages => new Promise((resolve, reject) => {
  const id = crypto.randomUUID();
  pending.set(id, {resolve, reject});
  worker.postMessage({id, messages});
});

// ---------- File reading ----------
const MAX = 6000;   // characters sent to the local model
async function readFile(f) {
  const n = f.name.toLowerCase();
  let text = '';
  if (n.endsWith('.docx')) {
    if (!window.mammoth) throw new Error('mammoth library not loaded (lib/mammoth.browser.min.js)');
    text = (await mammoth.extractRawText({arrayBuffer: await f.arrayBuffer()})).value;
  } else if (n.endsWith('.pdf')) {
    const pdfjs = await import('./lib/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = './lib/pdf.worker.min.mjs';
    const pdf = await pdfjs.getDocument({data: await f.arrayBuffer()}).promise;
    for (let i = 1; i <= pdf.numPages && text.length < MAX * 2; i++) {
      const c = await (await pdf.getPage(i)).getTextContent();
      text += c.items.map(x => x.str).join(' ') + '\n';
    }
  } else if (/\.(xlsx|xls|csv)$/.test(n)) {
    if (!window.XLSX) throw new Error('xlsx library not loaded (lib/xlsx.full.min.js)');
    const wb = XLSX.read(await f.arrayBuffer());
    wb.SheetNames.forEach(s => {
      text += `Sheet: ${s}\n` + XLSX.utils.sheet_to_csv(wb.Sheets[s]).split('\n').slice(0, 100).join('\n') + '\n\n';
    });
  } else if (f.type.startsWith('image/')) {
    if (!window.Tesseract) throw new Error('OCR library not loaded (lib/tesseract.min.js)');
    const r = await Tesseract.recognize(f, 'eng');
    text = r.data.text.trim() || '(No readable text found in this image.)';
  } else throw new Error('Unsupported file type. Use PDF, DOCX, XLS/XLSX/CSV or an image.');
  return text.replace(/\s+\n/g, '\n').trim().slice(0, MAX);
}

// ---------- State and helpers ----------
const LANGS = ['English', 'Hindi', 'Urdu', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Punjabi', 'Arabic', 'Spanish', 'French', 'German'];
const DEFAULT_PH = 'Message AKMASS, or attach a file to summarize';
const msgs = $('#msgs');
let hist = [], att = null, task = null;   // task = {type: 'summarize' | 'translate', lang}

const add = (txt, c) => {
  const d = document.createElement('div');
  d.className = 'm ' + c;
  if (c === 'a') d.innerHTML = md(txt);
  else d.textContent = txt;
  msgs.append(d); msgs.scrollTop = 1e9; return d;
};

const showChip = () => {
  $('#chip').hidden = !att;
  $('#chip').innerHTML = att ? `📎 ${att.name.replace(/[<>&]/g, '')} <b id="rm">✕</b>` : '';
  if (att) $('#rm').onclick = () => { att = null; showChip(); };
};

// ---------- Welcome screen ----------
function showWelcome() {
  msgs.innerHTML = '';
  const w = document.createElement('div');
  w.id = 'hello'; w.className = 'welcome';
  w.innerHTML = `<h2>How can I help?</h2>
    <p>Choose an option, type a message, or attach a file or picture.</p>
    <div class="opts"></div>`;
  const box = w.querySelector('.opts');
  [['Summarize', 'summarize'], ['Translate', 'translate'],
   ['Ask a question', 'ask'], ['Upload file or picture', 'upload']].forEach(([label, id]) => {
    const b = document.createElement('button');
    b.className = 'opt'; b.textContent = label;
    b.onclick = () => choose(id);
    box.append(b);
  });
  msgs.append(w);
}

const choose = id => {
  $('#hello')?.remove();
  if (id === 'upload') {
    task = null;
    add('Choose a file or picture to upload. It will be summarized automatically.', 'a');
    $('#chatFile').click();
    return;
  }
  if (id === 'ask') {
    task = null;
    add('Type your question below and press send.', 'a');
    $('#prompt').focus();
    return;
  }
  task = {type: id};
  showLangs();
};

function showLangs() {
  document.querySelector('.picker')?.remove();
  const p = document.createElement('div');
  p.className = 'picker';
  const what = task.type === 'translate' ? 'translate into' : 'use for the summary';
  p.innerHTML = `<p>Which language should I ${what}?</p><div class="opts"></div>`;
  LANGS.forEach(l => {
    const b = document.createElement('button');
    b.className = 'lang'; b.textContent = l;
    b.onclick = () => {
      task.lang = l;
      p.remove();
      $('#prompt').placeholder = `Attach a file or paste text to ${task.type} in ${l}`;
      add(`${task.type === 'summarize' ? 'Summary' : 'Translation'} in ${l} selected. Attach a file or picture with 📎, or paste text in the box and press send.`, 'a');
      $('#prompt').focus();
    };
    p.querySelector('.opts').append(b);
  });
  msgs.append(p);
  msgs.scrollTop = 1e9;
}

function resetChat() {
  hist = []; att = null; task = null;
  curId = null;
  $('#prompt').placeholder = DEFAULT_PH;
  showChip();
  showWelcome();
  renderList();
}

// ---------- Chat history (saved in the browser) ----------
const STORE = 'akmassSessions';
let sessions = JSON.parse(localStorage.getItem(STORE) || '[]');
let curId = null;   // null = a new chat that has no messages yet

const saveSessions = () => localStorage.setItem(STORE, JSON.stringify(sessions));
const currentSession = () => sessions.find(s => s.id === curId);

// Show the chat history, grouped into Today and Older
function renderList() {
  const list = $('#sessionList');
  list.innerHTML = '';
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const groups = {Today: [], Older: []};
  sessions.forEach(s => (Number(s.id) >= start.getTime() ? groups.Today : groups.Older).push(s));

  Object.entries(groups).forEach(([name, items]) => {
    if (!items.length) return;
    const h = document.createElement('div');
    h.className = 'group-title';
    h.textContent = name;
    list.append(h);
    items.forEach(s => {
      const b = document.createElement('button');
      b.className = 'session' + (s.id === curId ? ' active' : '');
      b.textContent = s.title;
      b.title = s.title;
      b.onclick = () => openSession(s.id);
      list.append(b);
    });
  });
}

// Open a saved chat
function openSession(id) {
  if ($('#prompt').disabled) return;   // wait until the current reply finishes
  const s = sessions.find(x => x.id === id);
  if (!s) return;
  // switch to the chat view
  document.querySelectorAll('.nav,.view').forEach(e => e.classList.remove('active'));
  document.querySelector('.nav[data-view="chat"]').classList.add('active');
  $('#chat').classList.add('active');
  $('#side').classList.remove('open');

  curId = id; att = null; task = null;
  $('#prompt').placeholder = DEFAULT_PH;
  showChip();
  hist = s.messages.map(m => ({role: m.role, content: m.content}));
  msgs.innerHTML = '';
  s.messages.forEach(m => add(m.shown, m.role === 'user' ? 'u' : 'a'));
  renderList();
}

// ---------- Build the request from the chosen option ----------
function buildRequest(t) {
  const kind = task?.type, lang = task?.lang || 'English';
  if (att) {
    const src = `Content of "${att.name}":\n"""\n${att.text}\n"""`;
    let instr;
    if (kind === 'translate') instr = `Translate the content below into ${lang}. Keep the meaning and formatting. Write only the translation.`;
    else if (kind === 'summarize') instr = `Summarize the content below in ${lang}. Give the main points as bullets, plus key numbers and action items if any. Write the whole answer in ${lang}.`;
    else instr = t || 'Summarize the content below clearly: main points, key numbers and any action items.';
    const extra = kind && t ? `\n\nUser instruction: ${t}` : '';
    return {content: `${instr}\n\n${src}${extra}`, shown: `📎 ${att.name}` + (t ? `\n${t}` : (kind ? `\n${kind} in ${lang}` : '\nSummarize'))};
  }
  if (kind === 'translate') return {content: `Translate the text below into ${lang}. Write only the translation.\n\n"""\n${t.slice(0, MAX)}\n"""`, shown: t};
  if (kind === 'summarize') return {content: `Summarize the text below in ${lang}. Give the main points as bullets.\n\n"""\n${t.slice(0, MAX)}\n"""`, shown: t};
  return {content: t, shown: t};
}

// Disable or enable the input, send and attach buttons while a reply is being made
function setBusy(busy) {
  const form = $('#chatForm');
  form.classList.toggle('busy', busy);
  form.querySelectorAll('button, input, textarea').forEach(el => el.disabled = busy);
  $('#prompt').disabled = busy;
  if ($('#attach')) $('#attach').disabled = busy;
}

// Sends the request to the AI and streams the result into the chat
async function run(req) {
  // create the session on the first message
  if (!curId) {
    const s = {id: Date.now().toString(), title: req.shown.replace(/\s+/g, ' ').slice(0, 40), messages: []};
    sessions.unshift(s);
    curId = s.id;
  }
  const s = currentSession();
  setBusy(true);
  add(req.shown, 'u');
  hist.push({role: 'user', content: req.content});
  s.messages.push({role: 'user', content: req.content, shown: req.shown});
  saveSessions();
  renderList();

  const el = add('Processing…', 'a');
  currentBubble = el;
  try {
    const out = await withTimeout(ask(hist.slice(-6)), 900000);
    setReply(el, out);
    hist.push({role: 'assistant', content: out});
    s.messages.push({role: 'assistant', content: out, shown: out});
    saveSessions();
  } catch (err) {
    el.textContent = 'Error: ' + err.message;
    console.error(err);
  } finally {
    currentBubble = null;
    setBusy(false);
    $('#prompt').focus();
  }
}


function resetOneTime() {
  att = null; showChip(); task = null;
  $('#prompt').placeholder = DEFAULT_PH;
}

// ---------- Attach: process right away ----------
// "+" opens a small menu; "Add photo or files" opens the file picker
const attachMenu = document.createElement('div');
attachMenu.id = 'attachMenu';
attachMenu.hidden = true;
attachMenu.innerHTML = '<button type="button" id="addFiles"><span class="ic">🖼️</span> Add photo or files</button>';
document.body.append(attachMenu);

$('#attach').onclick = e => {
  e.preventDefault();
  e.stopPropagation();
  if (!attachMenu.hidden) { attachMenu.hidden = true; return; }
  const r = $('#attach').getBoundingClientRect();
  attachMenu.style.left = r.left + 'px';
  attachMenu.style.bottom = (window.innerHeight - r.top + 8) + 'px';
  attachMenu.hidden = false;
};
$('#addFiles').onclick = () => {
  attachMenu.hidden = true;
  $('#chatFile').click();   // opens the file/photo browser
};
document.addEventListener('click', () => { attachMenu.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') attachMenu.hidden = true; });
$('#chatFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  $('#hello')?.remove();
  $('#chip').hidden = false; $('#chip').textContent = 'Reading ' + f.name + '...';
  try {
    const text = await readFile(f);
    if (!text) throw new Error('No text found in the file');
    att = {name: f.name, text};
    showChip();
  } catch (err) {
    att = null; showChip();
    $('#chip').hidden = false;
    $('#chip').textContent = 'Could not read file: ' + err.message;
    add('Could not read "' + f.name + '": ' + err.message, 'a');
    console.error(err);
    return;
  }
  // If an option is already chosen, process now. Otherwise wait for the user's instruction.
  if (task && !task.lang) {
    add('Now choose a language above, then the file will be processed.', 'a');
    showLangs();
    return;
  }
  if (task) {
    const req = buildRequest('');
    resetOneTime();
    await run(req);
  } else {
    add(`"${att.name}" is ready. Type what you want (or press send to summarize it).`, 'a');
  }
};

// ---------- Send ----------
$('#chatForm').onsubmit = async e => {
  e.preventDefault();
  if ($('#prompt').disabled) return;   // a reply is still being generated
  const t = $('#prompt').value.trim();
  if (!t && !att) return;
  $('#hello')?.remove();
  document.querySelector('.picker')?.remove();
  $('#prompt').value = '';
  const req = buildRequest(t);
  resetOneTime();
  await run(req);
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

// Start on the welcome screen
resetChat();
// ---------- Markdown rendering for AI replies (safe: text is escaped first) ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inlineMd(s) {
  const codes = [];
  // protect `code` spans first
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)"]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}

function md(text) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
  const BLOCK = /^(#{1,6}\s|```|\s*[-*+]\s|\s*\d+[.)]\s|\s*([-*_])(\s*\2){2,}\s*$)/;
  const out = [];
  let list = null;                       // 'ul' | 'ol' | null
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    // fenced code block
    if (/^\s*```/.test(line)) {
      closeList();
      const code = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i++;
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    // heading
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      closeList();
      const lvl = Math.min(h[1].length + 1, 6);   // # -> h2, ## -> h3, ### -> h4
      out.push(`<h${lvl}>${inlineMd(h[2])}</h${lvl}>`);
      i++; continue;
    }
    // horizontal rule
    if (HR.test(line)) { closeList(); out.push('<hr>'); i++; continue; }
    // bullet or numbered list item
    const ul = line.match(/^\s*[-*+]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      const type = ul ? 'ul' : 'ol';
      if (list !== type) { closeList(); out.push(`<${type}>`); list = type; }
      out.push(`<li>${inlineMd((ul || ol)[1])}</li>`);
      i++; continue;
    }
    // blank line
    if (!line.trim()) { closeList(); i++; continue; }
    // paragraph (joins consecutive plain lines)
    closeList();
    const para = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !BLOCK.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${para.map(inlineMd).join('<br>')}</p>`);
  }
  closeList();
  return out.join('');
}

const setReply = (el, text) => { el.innerHTML = md(text); };