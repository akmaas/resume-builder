const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- Form definitions ----------
const PERSONAL = [
  ['name', 'Full name', 'Jordan Rivera'],
  ['title', 'Target job title', 'Senior Product Manager'],
  ['email', 'Email', 'jordan@email.com'],
  ['phone', 'Phone', '+1 555 123 4567'],
  ['location', 'Location', 'Delhi, India'],
  ['linkedin', 'LinkedIn', 'linkedin.com/in/jordanrivera'],
  ['website', 'Website / portfolio (optional)', 'jordanrivera.dev']
];
const LISTS = {
  experience: [['title', 'Job title'], ['company', 'Company'], ['dates', 'Dates'], ['bullets', 'Achievements, one per line', 'area']],
  education: [['degree', 'Degree'], ['school', 'School'], ['dates', 'Dates']],
  projects: [['name', 'Project name'], ['link', 'Link'], ['bullets', 'Description, one per line', 'area']],
  certifications: [['name', 'Certification'], ['issuer', 'Issuer'], ['year', 'Year']]
};
const TABS = ['personal', 'experience', 'education', 'skills', 'projects', 'certifications'];

let S = JSON.parse(localStorage.getItem('akmass-resume') || 'null') ||
  { p: {}, summary: '', skills: '', experience: [], education: [], projects: [], certifications: [] };
let tab = 'personal';
const save = () => localStorage.setItem('akmass-resume', JSON.stringify(S));

// ---------- Form ----------
const field = (label, ph, val, area, key, full = false) => {
  const cls = full || area ? 'full' : '';
  const ctrl = area
    ? `<textarea data-k="${key}" placeholder="${esc(ph)}">${esc(val)}</textarea>`
    : `<input data-k="${key}" placeholder="${esc(ph)}" value="${esc(val)}">`;
  return `<label class="${cls}">${label}${ctrl}</label>`;
};

function drawTabs() {
  $('#tabs').innerHTML = TABS.map(t =>
    `<button data-t="${t}" class="${t === tab ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
}

function drawBody() {
  let h = '';
  if (tab === 'personal') {
    h = `<div class="fg">
      ${PERSONAL.map(([k, l, ph]) => field(l, ph, S.p[k] || '', false, 'p.' + k)).join('')}
      ${field('Professional summary', 'Product manager with 6 years leading B2B SaaS teams...', S.summary, true, 'summary', true)}
    </div>
    <small>3-4 lines. Lead with your role, years of experience and strongest impact.</small>`;
  } else if (tab === 'skills') {
    h = `<div class="fg">${field('Skills (comma separated)', 'Product strategy, SQL, Roadmapping, Stakeholder management', S.skills, true, 'skills', true)}</div>`;
  } else {
    h = S[tab].map((it, i) => `
      <div class="card">
        <div class="fg">${LISTS[tab].map(([k, l, a]) => field(l, '', it[k] || '', a === 'area', `${tab}.${i}.${k}`)).join('')}</div>
        <button class="mini" data-del="${i}">remove</button>
      </div>`).join('') +
      `<button class="mini" data-add="1">+ add ${tab.replace(/s$/, '')}</button>`;
  }
  $('#tabBody').innerHTML = h;
}

$('#tabs').onclick = e => {
  const t = e.target.dataset.t;
  if (t) { tab = t; drawTabs(); drawBody(); }
};

$('#tabBody').onclick = e => {
  if (e.target.dataset.add) S[tab].push({});
  else if (e.target.dataset.del) S[tab].splice(+e.target.dataset.del, 1);
  else return;
  save(); drawBody(); preview();
};

// Real-time update: the form is not redrawn while typing
$('#tabBody').oninput = e => {
  const k = e.target.dataset.k; if (!k) return;
  const p = k.split('.');
  if (p[0] === 'p') S.p[p[1]] = e.target.value;
  else if (p.length === 1) S[p[0]] = e.target.value;
  else S[p[0]][+p[1]][p[2]] = e.target.value;
  save(); preview();
};

// ---------- Helpers ----------
const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const contactLine = () => ['email', 'phone', 'location', 'linkedin', 'website'].map(k => S.p[k]).filter(Boolean).join(' | ');
const fileName = () => (S.p.name || 'resume').trim().replace(/[^\w]+/g, '_') + '_Resume';

// Cleans text from uploaded files (non-breaking spaces, curly quotes, bullets) so PDF/DOCX lay out correctly
const clean = s => String(s ?? '')
  .replace(/[\u00A0\u2007\u202F\t]/g, ' ')
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...')
  .replace(/[\u2022\u25CF\u25AA\u00B7]/g, '-')
  .replace(/[^\x20-\x7E\u00A1-\u00FF\n]/g, '')
  .replace(/[ ]{2,}/g, ' ').trim();

const sections = () => [
  ['Experience', 'experience', o => o.title || '', o => o.company || '', true],
  ['Education', 'education', o => o.degree || '', o => o.school || '', false],
  ['Projects', 'projects', o => o.name || '', o => o.link || '', true],
  ['Certifications', 'certifications', o => o.name || '', o => o.issuer || '', false]
];
const itemsOf = key => S[key].filter(o => Object.values(o).some(Boolean));

// ---------- Live preview ----------
function preview() {
  const p = S.p, parts = [];
  if (p.name) parts.push(`<h1>${esc(p.name)}</h1>`);
  if (p.title) parts.push(`<div class="ct"><b>${esc(p.title)}</b></div>`);
  if (contactLine()) parts.push(`<div class="ct">${esc(contactLine())}</div>`);
  if (S.summary.trim()) parts.push(`<h2>Professional Summary</h2><p>${esc(S.summary)}</p>`);
  if (S.skills.trim()) parts.push(`<h2>Skills</h2><p>${esc(S.skills)}</p>`);

  sections().forEach(([name, key, h, sub, b]) => {
    const items = itemsOf(key); if (!items.length) return;
    parts.push(`<h2>${name}</h2>` + items.map(o =>
      `<div class="row"><span>${esc(h(o))}</span><span>${esc(o.dates || o.year || '')}</span></div>` +
      (sub(o) ? `<div>${esc(sub(o))}</div>` : '') +
      (b ? `<ul>${lines(o.bullets).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '')
    ).join(''));
  });

  $('#paper').innerHTML = parts.length ? parts.join('') :
    '<p class="empty">Your resume preview will build itself here as you fill in the form.</p>';

  const ok = !!(S.p.name || '').trim();
  $('#dlPdf').disabled = $('#dlDocx').disabled = !ok;
  $('#fnHint').textContent = ok ? `file name: ${fileName()}` : 'add your name to enable a proper filename';
}

// ---------- PDF download (jsPDF) ----------
$('#dlPdf').onclick = () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  const M = 54, maxW = W - 2 * M;   // 0.75 inch margins
  let y = M;
  const need = h => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const font = (size, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); };

  const text = (t, o = {}) => {
    const { size = 10.5, bold = false, center = false, indent = 0, gap = 3, bullet = false } = o;
    t = clean(t); if (!t) return;
    font(size, bold);
    const lh = size * 1.35, width = maxW - indent - (bullet ? 12 : 0);
    t.split('\n').forEach(par => {
      doc.splitTextToSize(par, width).forEach((l, i) => {
        need(lh);
        if (bullet && i === 0) doc.text('-', M + indent, y + size);
        const x = M + indent + (bullet ? 12 : 0);
        if (center) doc.text(l, W / 2, y + size, { align: 'center' });
        else doc.text(l, x, y + size);
        y += lh;
      });
    });
    y += gap;
  };

  const head = t => {
    need(40); y += 8;
    text(t.toUpperCase(), { size: 11, bold: true, gap: 1 });
    doc.setLineWidth(0.7); doc.line(M, y, W - M, y); y += 6;
  };

  const row = (left, right) => {
    left = clean(left); right = clean(right);
    font(10.5, true);
    const rw = right ? doc.getTextWidth(right) + 14 : 0;
    const parts = doc.splitTextToSize(left, maxW - rw);
    need(parts.length * 14 + 4);
    parts.forEach((l, i) => {
      doc.text(l, M, y + 10.5);
      if (i === 0 && right) doc.text(right, W - M, y + 10.5, { align: 'right' });
      y += 14;
    });
    if (!parts.length && right) { doc.text(right, W - M, y + 10.5, { align: 'right' }); y += 14; }
  };

  const p = S.p;
  text(p.name || '', { size: 20, bold: true, center: true, gap: 2 });
  if (p.title) text(p.title, { bold: true, center: true, gap: 2 });
  if (contactLine()) text(contactLine(), { size: 9.5, center: true, gap: 4 });
  if (S.summary.trim()) { head('Professional Summary'); text(S.summary); }
  if (S.skills.trim()) { head('Skills'); text(S.skills); }

  sections().forEach(([name, key, h, sub, b]) => {
    const items = itemsOf(key); if (!items.length) return;
    head(name);
    items.forEach(o => {
      row(h(o), o.dates || o.year || '');
      if (sub(o)) text(sub(o), { gap: 2 });
      if (b) lines(o.bullets).forEach(x => text(x, { bullet: true, indent: 10, gap: 2 }));
      y += 5;
    });
  });

  doc.save(fileName() + '.pdf');
};

// ---------- DOCX download ----------
$('#dlDocx').onclick = async () => {
  const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, TabStopType } = window.docx;
  const F = 'Arial', RIGHT = 11906 - 2 * 1080;   // text width in twips (A4 minus left/right margins)
  const P = [];
  const run = (t, o = {}) => new TextRun({ text: clean(t), font: F, size: o.size || 21, bold: o.bold });

  // Section heading: stays with the next line only
  const head = t => new Paragraph({
    keepNext: true, spacing: { before: 240, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } },
    children: [run(t.toUpperCase(), { bold: true })]
  });
  // Job title / degree line with the date on the right edge
  const row = (l, r) => new Paragraph({
    keepNext: true, spacing: { before: 80, after: 20 },
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT }],
    children: [run(l, { bold: true }), ...(r ? [new TextRun({ text: '\t' }), run(r, { bold: true })] : [])]
  });
  // Normal body paragraph (no keep settings, so it flows freely)
  const body = t => new Paragraph({ spacing: { after: 40 }, children: [run(t)] });
  const bullet = t => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(t)] });

  const p = S.p;
  P.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [run(p.name || '', { bold: true, size: 36 })] }));
  if (p.title) P.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [run(p.title, { bold: true })] }));
  if (contactLine()) P.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [run(contactLine(), { size: 19 })] }));
  if (S.summary.trim()) { P.push(head('Professional Summary')); P.push(body(clean(S.summary))); }
  if (S.skills.trim()) { P.push(head('Skills')); P.push(body(clean(S.skills))); }

  sections().forEach(([name, key, h, sub, b]) => {
    const items = itemsOf(key); if (!items.length) return;
    P.push(head(name));
    items.forEach(o => {
      P.push(row(h(o), o.dates || o.year || ''));
      if (sub(o)) P.push(body(sub(o)));
      if (b) lines(o.bullets).forEach(x => P.push(bullet(x)));
    });
  });

  const doc = new Document({
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 },
                            margin: { top: 1000, bottom: 1000, left: 1080, right: 1080 } } },
      children: P
    }]
  });
  const blob = await Packer.toBlob(doc);
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: fileName() + '.docx' });
  a.click();
  URL.revokeObjectURL(a.href);
};

// ---------- Upload and convert ----------
$('#file').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  $('#upMsg').textContent = 'Reading...';
  try {
    let text = '';
    if (f.name.toLowerCase().endsWith('.docx')) {
      text = (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
    } else if (f.name.toLowerCase().endsWith('.pdf')) {
      const pdfjs = await import('./lib/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = './lib/pdf.worker.min.mjs';
      const pdf = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      for (let i = 1; i <= pdf.numPages; i++) {
        const items = (await (await pdf.getPage(i)).getTextContent()).items, rows = {};
        items.forEach(it => { const y = Math.round(it.transform[5]); (rows[y] ??= []).push(it); });
        Object.keys(rows).map(Number).sort((a, b) => b - a).forEach(y =>
          text += rows[y].sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' ') + '\n');
      }
    } else throw new Error('Use a .docx or .pdf file');
    parseResume(text);
    $('#upMsg').textContent = 'Done. Please review each tab and fix anything that looks off.';
  } catch (err) {
    $('#upMsg').textContent = 'Could not read file: ' + err.message;
  }
};

function parseResume(text) {
  const L = text.split('\n').map(x => x.trim()).filter(Boolean);
  const H = {
    summary: /^(professional\s+)?(summary|profile|objective)$/i,
    experience: /^(work\s+|professional\s+)?(experience|employment( history)?|work history)$/i,
    education: /^education/i,
    skills: /^(technical\s+|key\s+|core\s+)?(skills|competencies)/i,
    projects: /^projects/i,
    certifications: /^(certifications?|licenses?)/i
  };
  const secs = { head: [] }; let cur = 'head';
  L.forEach(l => {
    const k = Object.keys(H).find(k => H[k].test(l.replace(/[:]/g, '').trim()));
    if (k) { cur = k; secs[k] = []; }
    else (secs[cur] ??= []).push(l);
  });

  const all = text;
  const dateRe = /((?:[A-Za-z]{3,9}\.?\s*)?\d{4}\s*[-–—to]+\s*(?:Present|Current|(?:[A-Za-z]{3,9}\.?\s*)?\d{4})|\b\d{4}\b)/i;
  const bl = /^[•\-–▪●*·]\s*/;

  S = {
    p: {},
    summary: (secs.summary || []).join(' '),
    skills: (secs.skills || []).join(', ').replace(/[•●▪·]/g, ',').replace(/\s*,\s*(,\s*)+/g, ', '),
    experience: [], education: [], projects: [], certifications: []
  };
  S.p.name = secs.head[0] || '';
  S.p.email = (all.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [''])[0];
  S.p.phone = (all.match(/\+?\d[\d\s().-]{8,}\d/) || [''])[0];
  S.p.linkedin = (all.match(/linkedin\.com\/in\/[\w-]+/i) || [''])[0];
  S.p.website = (all.match(/(?:https?:\/\/)?(?!.*linkedin)[\w-]+\.(?:dev|io|com|me|net)\/?\S*/i) || [''])[0];
  if (S.p.website === (S.p.email.split('@')[1] || '')) S.p.website = '';

  const entries = (ls, nameKey, subKey) => {
    const out = []; let o = null;
    ls.forEach(l => {
      if (bl.test(l)) {
        o ??= {};
        o.bullets = (o.bullets ? o.bullets + '\n' : '') + l.replace(bl, '');
        return;
      }
      const d = l.match(dateRe);
      const clean2 = d ? l.replace(d[0], '').replace(/[|,–-]\s*$/, '').trim() : l;
      if (o && !o.bullets && !o[subKey] && o[nameKey]) {
        o[subKey] = clean2;
        if (d && !o.dates) o.dates = d[0];
      } else {
        o = { [nameKey]: clean2, dates: d ? d[0] : '' };
        out.push(o);
      }
    });
    return out;
  };

  S.experience = entries(secs.experience || [], 'title', 'company');
  S.projects = entries(secs.projects || [], 'name', 'link').map(o => { delete o.dates; return o; });
  S.education = entries(secs.education || [], 'degree', 'school');
  S.certifications = (secs.certifications || []).map(l => ({ name: l.replace(bl, '') }));

  save();
  tab = 'personal';
  drawTabs(); drawBody(); preview();
}

// ---------- Start ----------
drawTabs(); drawBody(); preview();