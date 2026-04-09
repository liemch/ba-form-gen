// ─── State ─────────────────────────────────────────────────────────────────
let cur = 0;
const TOTAL = 7; // steps 0–6
const stepLabels = [
  'Thiết lập dự án',
  'Bước 1/6 — Thông tin tính năng',
  'Bước 2/6 — Workflow & Các bước',
  'Bước 3/6 — Business Rules',
  'Bước 4/6 — Wireframe & UI',
  'Bước 5/6 — Phân quyền',
  'Bước 6/6 — Hoàn tất & Xuất',
];
const counters = { br: 3, err: 2, field: 2, perm: 2 };

// ─── Tab ───────────────────────────────────────────────────────────────────
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelector(`.tab[onclick="switchTab('${name}')"]`).classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
}

// ─── Navigation ────────────────────────────────────────────────────────────
function navigate(dir) {
  document.getElementById('s' + cur).classList.remove('active');
  cur = Math.max(0, Math.min(TOTAL - 1, cur + dir));
  document.getElementById('s' + cur).classList.add('active');
  if (cur === 1) syncCtx();
  if (cur === 5) syncChips();
  if (cur === 6) renderSummary();
  document.getElementById('prog').style.width = ((cur + 1) / TOTAL * 100).toFixed(1) + '%';
  document.getElementById('step-indicator').textContent = stepLabels[cur] || '';
  document.getElementById('btn-back').style.visibility = cur === 0 ? 'hidden' : 'visible';
  document.getElementById('btn-next').classList.toggle('hidden', cur === TOTAL - 1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Context & chips ───────────────────────────────────────────────────────
function syncCtx() {
  const name   = v('proj-name')   || 'Dự án';
  const prefix = v('proj-prefix') || 'TICKET';
  const module = v('proj-module') || '';
  const el = document.getElementById('ctx1');
  if (el) el.innerHTML = '<strong>' + name + '</strong>' + (module ? '&nbsp;·&nbsp;' + module : '') + '&nbsp;·&nbsp;Prefix:&nbsp;' + prefix;
}

function syncChips() {
  const raw  = v('proj-roles') || 'Admin, Sale, Manager';
  const wrap = document.getElementById('role-chips');
  if (!wrap) return;
  const existing = new Set([...wrap.querySelectorAll('.chip')].map(c => c.textContent));
  raw.split(',').map(r => r.trim()).filter(Boolean).forEach(r => {
    if (!existing.has(r)) {
      const c = document.createElement('span');
      c.className = 'chip'; c.textContent = r;
      c.onclick = () => c.classList.toggle('on');
      wrap.appendChild(c);
    }
  });
}

// ─── Toggle sections ───────────────────────────────────────────────────────
function toggleWorkflow(radio) {
  document.getElementById('workflow-input').style.display = radio.value === 'yes' ? 'block' : 'none';
}
function toggleSteps(radio) {
  document.getElementById('steps-input').style.display = radio.value === 'yes' ? 'block' : 'none';
}

// ─── Dynamic rows ──────────────────────────────────────────────────────────
function addRow(listId, type, ph) {
  counters[type] = (counters[type] || 0) + 1;
  const code = type.toUpperCase() + '-' + pad(counters[type]);
  const row = document.createElement('div');
  row.className = 'dyn-row';
  row.innerHTML = `<span class="dyn-idx">${code}</span><input type="text" placeholder="${ph}"><button class="del-btn" onclick="delRow(this)">×</button>`;
  document.getElementById(listId).appendChild(row);
}

function addErrRow() {
  counters.err++;
  const row = document.createElement('div');
  row.className = 'dyn-row err-row';
  row.innerHTML = `<input type="text" placeholder="Code — VD: CM_00${counters.err}" style="max-width:160px"><input type="text" placeholder="Ý nghĩa..."><button class="del-btn" onclick="delRow(this)">×</button>`;
  document.getElementById('err-list').appendChild(row);
}

function addFieldRow() {
  counters.field++;
  const row = document.createElement('div');
  row.className = 'dyn-row field-row-urd';
  row.innerHTML = `<input type="text" placeholder="Tên trường..." style="flex:2"><select style="flex:0.7"><option>N/A</option><option>Y</option><option>N</option></select><input type="text" placeholder="Mô tả hành vi, data..." style="flex:4"><button class="del-btn" onclick="delRow(this)">×</button>`;
  document.getElementById('field-list').appendChild(row);
}

function addPermRow() {
  counters.perm++;
  const row = document.createElement('div');
  row.className = 'dyn-row perm-row';
  row.innerHTML = `<input type="text" placeholder="Role..." style="flex:2"><select style="flex:0.8"><option>X</option><option>X*</option><option>V</option><option>—</option></select><input type="text" placeholder="Ghi chú..." style="flex:3"><button class="del-btn" onclick="delRow(this)">×</button>`;
  document.getElementById('perm-list').appendChild(row);
}

function delRow(btn) { btn.parentElement.remove(); }

// ─── Helpers ───────────────────────────────────────────────────────────────
function v(id)   { const el = document.getElementById(id); return el ? el.value.trim() : ''; }
function vals(s) { return [...document.querySelectorAll(s)].map(i => i.value.trim()).filter(Boolean); }
function pad(n)  { return String(n).padStart(2, '0'); }
function dl(filename, content) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ─── Collect ───────────────────────────────────────────────────────────────
function collectData() {
  const hasWorkflow = document.querySelector('input[name="has-workflow"]:checked')?.value !== 'na';
  const hasSteps    = document.querySelector('input[name="has-steps"]:checked')?.value !== 'na';

  const brItems = [...document.querySelectorAll('#br-list .dyn-row')].map((r, i) => ({
    code: `BR-${pad(i+1)}`, text: r.querySelector('input').value.trim()
  })).filter(b => b.text);

  const fieldItems = [...document.querySelectorAll('#field-list .field-row-urd')].map((r, i) => {
    const inputs = r.querySelectorAll('input');
    const sel    = r.querySelector('select');
    return { stt: i+1, name: inputs[0]?.value.trim(), req: sel?.value || 'N/A', desc: inputs[1]?.value.trim() };
  }).filter(f => f.name);

  const permItems = [...document.querySelectorAll('#perm-list .perm-row')].map(r => {
    const inputs = r.querySelectorAll('input');
    const sel    = r.querySelector('select');
    return { role: inputs[0]?.value.trim(), access: sel?.value || 'X', note: inputs[1]?.value.trim() };
  }).filter(p => p.role);

  const errCodes = [...document.querySelectorAll('#err-list .err-row')].map(r => {
    const inputs = r.querySelectorAll('input');
    return inputs[0].value.trim() && inputs[1].value.trim()
      ? { code: inputs[0].value.trim(), desc: inputs[1].value.trim() } : null;
  }).filter(Boolean);

  return {
    projName:  v('proj-name')   || '[Dự án]',
    prefix:    v('proj-prefix') || 'TICKET',
    apiBase:   v('proj-api')    || '/api',
    projRoles: v('proj-roles')  || '',
    module:    v('proj-module') || '',
    tl: {
      stack: v('tl-stack'), arch: v('tl-arch'), orm: v('tl-orm'), ns: v('tl-ns'),
      ctrl: v('tl-ctrl'), svc: v('tl-svc'), reqDto: v('tl-req-dto'), resDto: v('tl-res-dto'),
      table: v('tl-table'), col: v('tl-col'),
      authAttr: v('tl-auth-attr'), authFmt: v('tl-auth-fmt'), permPrefix: v('tl-perm-prefix'),
      response: v('tl-response'), notes: v('tl-notes'), errCodes,
    },
    featName:  v('feat-name')  || '[Tính năng]',
    ticket:    (v('proj-prefix') || 'TICKET') + '-' + (v('ticket-num') || 'XXX'),
    ba:        v('ba-name')    || '[BA]',
    reqDate:   v('req-date')   || 'YYYY-MM-DD',
    description: v('description') || '',
    actor:     v('actor')      || 'Người dùng hệ thống được phân quyền theo ma trận quyền',
    trigger:   v('trigger')    || '',
    preCond:   v('pre-cond')   || '',
    postCond:  v('post-cond')  || '',
    hasWorkflow, workflow: v('workflow'),
    hasSteps,   steps:    v('steps'),
    brItems, fieldItems, permItems,
    selRoles: [...document.querySelectorAll('#role-chips .chip.on')].map(c => c.textContent),
    figma:    v('figma'),
    extra:    v('extra-note'),
  };
}

// ─── Summary preview ───────────────────────────────────────────────────────
function renderSummary() {
  const d = collectData();
  const box = document.getElementById('summary-box');
  if (!box) return;
  box.innerHTML = `
    <div class="summary-row"><span class="summary-key">Dự án</span><strong>${d.projName}</strong></div>
    <div class="summary-row"><span class="summary-key">Ticket</span><strong>${d.ticket}</strong></div>
    <div class="summary-row"><span class="summary-key">Tính năng</span><strong>${d.featName}</strong></div>
    <div class="summary-row"><span class="summary-key">BA</span>${d.ba}</div>
    <div class="summary-row"><span class="summary-key">Business Rules</span>${d.brItems.length} rule${d.brItems.length !== 1 ? 's' : ''}</div>
    <div class="summary-row"><span class="summary-key">UI Fields</span>${d.fieldItems.length} trường</div>
    <div class="summary-row"><span class="summary-key">Phân quyền</span>${d.permItems.length} role${d.permItems.length !== 1 ? 's' : ''}</div>
  `;
}

// ─── Build URD markdown ────────────────────────────────────────────────────
function buildURD(d) {
  const t = d.tl;

  const brSection = d.brItems.length
    ? d.brItems.map(b => `| ${b.code} | ${b.text} |`).join('\n')
    : '| — | — |';

  const fieldSection = d.fieldItems.length
    ? d.fieldItems.map(f => `| ${f.stt} | ${f.name} | ${f.req} | ${f.desc} |`).join('\n')
    : '| — | — | — | — |';

  const permSection = d.permItems.length
    ? d.permItems.map(p => `| ${p.role} | ${p.access} | ${p.note || '—'} |`).join('\n')
    : '| — | — | — |';

  const techCtx = t.stack ? `
## 🔧 Technical Context *(Claude Code reference)*

| | |
|---|---|
| **Stack** | ${t.stack} |
| **Architecture** | ${t.arch || '—'} |
| **ORM** | ${t.orm || '—'} |
| **Namespace** | \`${t.ns || '—'}\` |
| **API Base** | \`${d.apiBase}\` |

**Naming**:
- Controller: \`${t.ctrl || '{Feature}Controller'}\`
- Service: \`${t.svc || 'I{Feature}Service'}\`
- Request DTO: \`${t.reqDto || '{Feature}Request'}\`
- Response DTO: \`${t.resDto || '{Feature}Dto'}\`
- Table: \`${t.table || '—'}\` · Column: \`${t.col || '—'}\`

**Auth**: \`[${t.authAttr || 'Authorize'}${t.authFmt || ''}]\`${t.permPrefix ? `  · Permission prefix: \`${t.permPrefix}\`` : ''}

${t.response ? `**Response format**:\n\`\`\`json\n${t.response}\n\`\`\`` : ''}
${t.errCodes.length ? `\n**Error codes**: ${t.errCodes.map(e => `\`${e.code}\` ${e.desc}`).join(' · ')}` : ''}
${t.notes ? `\n**Lưu ý**: ${t.notes}` : ''}

---
` : '';

  return `# ${d.featName}

> **Dự án**: ${d.projName}${d.module ? ' · ' + d.module : ''}
> **Ticket**: ${d.ticket}
> **Ngày yêu cầu**: ${d.reqDate}
> **BA phụ trách**: ${d.ba}
> **Trạng thái**: Draft
${techCtx}
---

## Description

| | |
|---|---|
| **Description** | ${d.description || '...'} |
| **Actor** | ${d.actor} |
| **Trigger** | ${d.trigger || '...'} |
| **Pre-Conditions** | ${d.preCond || '...'} |
| **Post-Conditions** | ${d.postCond || '...'} |

---

## a) Workflow

${d.hasWorkflow ? d.workflow || '...' : 'N/A'}

---

## b) Các bước thực hiện

${d.hasSteps ? d.steps || '...' : 'N/A'}

---

## c) Business rules

| STT | Mô tả |
|-----|-------|
${brSection}

---

## d) Wireframe

**Figma**: ${d.figma || 'Chưa có'}

| STT | Tên trường | Bắt buộc? (Y/N) | Mô tả |
|-----|-----------|-----------------|-------|
${fieldSection}

---

## Ma trận quyền

| Role | Quyền | Ghi chú |
|------|-------|---------|
${permSection}

> Ký hiệu: **X** = Full access · **X\*** = Giới hạn theo phân quyền · **V** = View only · **—** = Không có quyền

---

## Ghi chú

${d.extra || 'Không có'}
`;
}

// ─── Build CLAUDE.md ───────────────────────────────────────────────────────
function buildClaudeMD() {
  const d = collectData();
  const t = d.tl;
  const errBlock = t.errCodes.length
    ? t.errCodes.map(e => `| \`${e.code}\` | ${e.desc} |`).join('\n')
    : '| — | — |';
  return `# CLAUDE.md — ${d.projName}

> Được đọc tự động bởi Claude Code khi khởi động trong repo này.

---

## Dự án

- **Tên**: ${d.projName}
- **Ticket prefix**: \`${d.prefix}\`
- **API base**: \`${d.apiBase}\`
- **Roles**: ${d.projRoles || '—'}

---

## Tech Stack

\`\`\`
${t.stack || 'Chưa cấu hình'}
\`\`\`

- Architecture: ${t.arch || '—'}
- ORM: ${t.orm || '—'}
- Namespace: \`${t.ns || '—'}\`

---

## Naming Convention

| Layer | Pattern |
|---|---|
| Controller | \`${t.ctrl || '{Feature}Controller'}\` |
| Service | \`${t.svc || 'I{Feature}Service / {Feature}Service'}\` |
| Request DTO | \`${t.reqDto || '{Feature}Request'}\` |
| Response DTO | \`${t.resDto || '{Feature}Dto'}\` |
| Table | prefix \`${t.table || '—'}\` |
| Column | \`${t.col || '—'}\` |

---

## Auth & Permission

\`\`\`csharp
[${t.authAttr || 'Authorize'}${t.authFmt || '(Permission, "MODULE.ACTION")'}]
\`\`\`

Permission prefix: \`${t.permPrefix || '—'}\`
Actions: VIEW, CREATE, UPDATE, DELETE, APPROVE

---

## Response Format

\`\`\`json
${t.response || '{ "data": null, "statusCode": 200, "message": "Success" }'}
\`\`\`

---

## Error Codes

| Code | Ý nghĩa |
|---|---|
${errBlock}

---

## Convention đặc biệt

${t.notes || 'Không có'}

---

## URD Structure

Mỗi file spec theo chuẩn URD gồm:
1. Description block (Description, Actor, Trigger, Pre/Post-Conditions)
2. a) Workflow
3. b) Các bước thực hiện
4. c) Business rules (BR-01, BR-02...)
5. d) Wireframe (bảng STT | Tên trường | Bắt buộc | Mô tả)
6. Ma trận quyền (X / X* / V / —)

---

## Dùng với Claude Code

\`\`\`bash
claude "đọc spec và sinh Controller + Service + DTO" --file specs/FTICM-123.md
claude "review code theo convention trong CLAUDE.md"
claude "sinh Oracle migration cho thay đổi DB trong spec" --file specs/FTICM-123.md
\`\`\`

*Generated ${new Date().toLocaleDateString('vi-VN')}*
`;
}

// ─── Output ────────────────────────────────────────────────────────────────
function doDownload() {
  const d    = collectData();
  const name = d.featName.replace(/[^\w\u00C0-\u024F\u1E00-\u1EFF\s-]/g, '').trim().replace(/\s+/g, '-') || 'feature';
  dl(d.ticket + '_' + name + '.md', buildURD(d));
}

function doCopy() {
  navigator.clipboard.writeText(buildURD(collectData())).then(() => {
    const label = document.getElementById('copy-label');
    if (!label) return;
    label.textContent = 'Đã copy!';
    setTimeout(() => { label.textContent = 'Copy nội dung'; }, 2000);
  }).catch(() => alert('Không thể copy — hãy tải file .md thay thế.'));
}

function downloadClaudeMD() {
  const d    = collectData();
  const name = d.projName.replace(/[^\w\u00C0-\u024F\u1E00-\u1EFF\s-]/g, '').trim().replace(/\s+/g, '-') || 'project';
  dl('CLAUDE.md', buildClaudeMD());
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('prog').style.width = (1 / TOTAL * 100).toFixed(1) + '%';
  document.getElementById('step-indicator').textContent = stepLabels[0];
  document.getElementById('btn-back').style.visibility = 'hidden';
});
