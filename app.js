(function () {
'use strict';
const sb = supabase.createClient(window.CARBON_CONFIG.supabaseUrl, window.CARBON_CONFIG.supabaseKey);

const DEPTS = { arch: 'معماري', interior: 'تصميم داخلي', fitout: 'فيت أوت', joinery: 'منجرة', glass: 'الزجاج والألمنيوم', contracting: 'مقاولات', supervision: 'إشراف' };
const OMAN = {
  'مسقط': ['مسقط', 'مطرح', 'بوشر', 'السيب', 'العامرات', 'قريات'],
  'ظفار': ['صلالة', 'طاقة', 'مرباط', 'رخيوت', 'ثمريت', 'ضلكوت', 'المزيونة', 'مقشن', 'شليم وجزر الحلانيات', 'سدح'],
  'مسندم': ['خصب', 'دبا', 'بخا', 'مدحاء'],
  'البريمي': ['البريمي', 'محضة', 'السنينة'],
  'الداخلية': ['نزوى', 'بهلا', 'منح', 'الحمراء', 'أدم', 'إزكي', 'سمائل', 'بدبد', 'الجبل الأخضر'],
  'شمال الباطنة': ['صحار', 'شناص', 'لوى', 'صحم', 'الخابورة', 'السويق'],
  'جنوب الباطنة': ['الرستاق', 'العوابي', 'نخل', 'وادي المعاول', 'بركاء', 'المصنعة'],
  'جنوب الشرقية': ['صور', 'الكامل والوافي', 'جعلان بني بو حسن', 'جعلان بني بو علي', 'مصيرة'],
  'شمال الشرقية': ['إبراء', 'المضيبي', 'بدية', 'القابل', 'وادي بني خالد', 'دماء والطائيين', 'سناو'],
  'الظاهرة': ['عبري', 'ينقل', 'ضنك'],
  'الوسطى': ['هيماء', 'محوت', 'الدقم', 'الجازر']
};
const ROLES = { admin: 'مدير النظام', owner: 'صاحب الشركة', gm: 'المدير العام', head: 'رئيس قسم', site: 'مهندس موقع', procurement: 'المشتريات', qs: 'مهندس الكميات (QS)', finance: 'المالية', hr: 'الموارد البشرية', device: 'جهاز حضور', pending: 'بانتظار التفعيل' };
const STAGES = [
  { k: 'dept', l: 'موافقة رئيس القسم', role: 'head', perm: 'mr.head' },
  { k: 'procurement', l: 'التسعير والكوتيشن', role: 'procurement', perm: 'mr.price' },
  { k: 'qs', l: 'مراجعة مهندس الكميات (QS)', role: 'qs', perm: 'mr.qs' },
  { k: 'gm', l: 'الاعتماد النهائي', role: 'gm', perm: 'mr.final' },
  { k: 'po', l: 'إصدار أمر الشراء', role: 'procurement', perm: 'mr.po' },
  { k: 'done', l: 'أُرسل PO للمورّد' }
];
const TERMS = { advance: 'دفعة مقدّمة', credit30: 'آجل 30 يوم' };
const today = new Date(); today.setHours(0, 0, 0, 0);
const ICONS = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  face: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M9 10v1M15 10v1M12 10v3.5h-1M9.5 16.5c1.5 1 3.5 1 5 0"/>',
  dash: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>',
  proj: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  req: '<path d="M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8.5 11h7M8.5 15h5"/>',
  sup: '<path d="M2.5 6h11v10h-11zM13.5 9h4l3 3.2V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  recv: '<path d="M3 7.5h16.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18zM3 7.5 15 4v3.5M16 13.5h2"/>',
  cash: '<circle cx="9" cy="9" r="5.5"/><path d="M15.6 10.4a5.5 5.5 0 1 1-5.2 5.2M9 7v4"/>',
  exp: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
  mine: '<path d="M14 3H6v18h12V7zM14 3v4h4"/><circle cx="12" cy="12" r="2"/><path d="M8.5 17.5a3.5 3.5 0 0 1 7 0"/>',
  inbox: '<path d="M4 4h16v16H4z"/><path d="m8 12 3 3 5-6"/>',
  rep: '<path d="M4 20V11M10 20V4M16 20v-8M3 20.5h18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6"/>',
  perms: '<path d="M12 3 20 6v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  log: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5M3.5 3.5v5h5M12 7.5V12l3 2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h11"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  dl: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>', print: '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/>',
  money: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  alert: '<path d="M12 3 2 20h20zM12 10v4.5M12 17.5v.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M3 3v18h18M7 15l4-5 3 3 5-6"/>', check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', login: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H8"/>'
};
const LOGO = '<div class="logo"><img src="assets/logo.png" alt="Carbon Engineering Design"></div><div class="stripe" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
const ico = k => '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + '</svg>';
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const AV_C = ['#146698', '#B82039', '#9A7A12', '#2C7A4B', '#6B4FA0', '#B5651D'];
const avatar = (n, sm) => { let h = 0; String(n || '').split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return '<span class="av' + (sm ? ' sm' : '') + '" style="background:' + AV_C[h % AV_C.length] + '">' + esc(initials(n)) + '</span>'; };

/* ---------- state ---------- */
let session = null, me = null;
let S = { perms: {}, projects: [], pending: [], requests: [], petty: [], variations: [], profiles: [], docs: [], suppliers: [], cinv: [], cpay: [] };
let ui = { filter: 'all', tab: 'boq', reqFilter: 'mine', authMode: 'login', authErr: '' };

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moneyRaw = n => (Math.round((+n || 0) * 1000) / 1000).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }); // Omani rial with baisa, everywhere
// financial figures are for the roles with money.view (owner, GM, accountant, QS by default); others see a dash
const money = n => (typeof can !== 'function' || can('money.view')) ? moneyRaw(n) : '—';
const money3 = n => money(n);
const canMoney = () => can('money.view');
// prices inside a material request: also for whoever prices requests (procurement)
const moneyReq = n => (canMoney() || can('mr.price') || can('mr.po')) ? moneyRaw(n) : '—';
const D = s => new Date(String(s).slice(0, 10) + 'T00:00:00');
// Dates: one format everywhere, Western digits in both languages (Mohamed 2026-12-26).
const LOC = () => window.LANG === 'en' ? 'en-GB' : 'ar-u-nu-latn';
const fdl = (s, wd) => { if (!s) return '—'; const d = typeof s === 'string' && s.length === 10 ? new Date(s + 'T12:00:00') : new Date(s); return d.toLocaleDateString(LOC(), Object.assign(wd ? { weekday: 'long' } : {}, { day: 'numeric', month: 'long', year: 'numeric' })); };
const fd = s => { if (!s) return '—'; const d = D(s); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
const ftime = s => { if (!s) return ''; const d = new Date(s); return fd(d.toISOString()) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const daysBetween = (a, b) => Math.round((b - a) / 864e5);
const langBtn = cls => '<button type="button" class="linkbtn small notr ' + (cls || '') + '" data-act="lang" title="' + (window.LANG === 'en' ? 'عربي' : 'English') + '">' + (window.LANG === 'en' ? 'عربي' : 'English') + '</button>';
const P = id => S.projects.find(p => p.id === id) || S.pending.find(p => p.id === id);
// What each role may do comes from role_perms, edited by the system admin on #perms. The admin may do everything.
// A person can also be given a permission, or have one taken away, on top of their role (user_perms).
const roleCan = (u, k) => (S.perms[k] || []).includes(u.role);
const userCan = (u, k) => { if (!u) return false; if (u.role === 'admin') return true; const o = ((S.uperm || {})[u.id] || {})[k]; return o != null ? o : roleCan(u, k); };
const can = k => !!me && userCan(me, k);
const stepOn = k => (S.perms[k] || []).length > 0 || S.profiles.some(u => u.role !== 'pending' && ((S.uperm || {})[u.id] || {})[k] === true);
const permWho = k => (S.perms[k] || []).map(r => ROLES[r]).join(' أو ') || ROLES.admin;
const canNewProject = () => can('proj.create') || can('proj.request');
const canImportBoq = p => p && !p.boq.length && !(p.boqNew || []).some(b => b.st !== 'rejected') && !ended(p) && (can('boq.edit') || can('proj.create'));
const DOCK = { contract: 'العقد', boq: 'جدول الكميات BOQ', cad: 'مخطط معماري (AutoCAD)', municipality: 'مخطط معتمد من البلدية', drawing: 'مخططات أخرى', model3d: 'نموذج 3D (IFC / GLB / DXF)', ministry: 'موافقة الوزارة / العميل', other: 'مستند آخر' };
const R = id => S.requests.find(r => r.id === id);
const nameOf = id => { const p = S.profiles.find(x => x.id === id); return p ? p.full_name : '—'; };
const selQuote = r => (r.quotes || []).find(q => q.sel);
const reqAmt = r => { const q = selQuote(r); return q ? +q.amt : 0; };
const KIND = { gov: 'حكومي', company: 'شركات', private: 'خاص' };
const isAdmin = () => can('proj.edit');
const itemByCode = (p, c) => p.boq.find(b => b.c === c);
const canPrice = () => can('boq.edit');
const canSched = () => can('sched.approve');
const canDates = p => can('boq.progress') && !ended(p);
// A user may hold several departments (profiles.depts); none means all departments.
const myDepts = (u = me) => u && u.depts && u.depts.length ? u.depts : u && u.dept ? [u.dept] : [];
const deptNames = (u = me) => myDepts(u).map(d => DEPTS[d]).join('، ');
const inMyDept = d => !myDepts().length || myDepts().includes(d);
const canSeeSup = () => can('sup.view') || can('sup.edit') || can('mr.price');
const canEditSup = () => can('sup.edit');
const SUP = id => S.suppliers.find(x => x.id === id);
const supOptions = () => '<option value="">اختر المورّد من القائمة</option>' + S.suppliers.filter(x => x.active).map(x => '<option value="' + x.id + '">' + esc(x.name) + ' · سجل ' + esc(x.cr) + '</option>').join('');
const canSeeRec = () => can('fin.view') || can('fin.record');
const canEditRec = () => can('fin.record');
const PAYM = { transfer: 'تحويل بنكي', cheque: 'شيك', cash: 'نقداً' };
function recStats(p) {
  const inv = S.cinv.filter(x => x.pid === p.id), pay = S.cpay.filter(x => x.pid === p.id);
  const value = contract(p) + varsApproved(p), invoiced = inv.reduce((a, x) => a + x.amt, 0), received = pay.reduce((a, x) => a + x.amt, 0);
  const last = pay.map(x => x.date).sort().pop() || null;
  return { inv, pay, value, invoiced, received, due: invoiced - received, last };
}
const invPaid = id => S.cpay.filter(x => x.inv === id).reduce((a, x) => a + x.amt, 0);
const canFinance = () => can('fin.view') || can('fin.record');
const myItem = b => !['head', 'site'].includes(me.role) || inMyDept(b.dept);
const planN = p => p.boq.filter(b => b.ps && b.pe).length || p.tasks.length;
const locText = p => [p.wil, p.gov].filter(Boolean).join('، ') + (p.loc ? (p.wil || p.gov ? ' - ' : '') + p.loc : '');
const pName = p => p ? (p.code ? p.code + ' · ' : '') + p.short : '';
const govOpts = sel => '<option value="">اختر المحافظة</option>' + Object.keys(OMAN).map(g => '<option value="' + g + '"' + (g === sel ? ' selected' : '') + '>' + g + '</option>').join('');
const wilOpts = (gov, sel) => '<option value="">اختر الولاية</option>' + (OMAN[gov] || []).map(w => '<option value="' + esc(w) + '"' + (w === sel ? ' selected' : '') + '>' + w + '</option>').join('');
const deptSel = (sel, attrs, allowNone) => '<select ' + attrs + '>' + (allowNone || !sel ? '<option value="">' + (allowNone || 'غير محدد') + '</option>' : '') + Object.entries(DEPTS).map(([k, l]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>';
function nextCode() {
  const d = new Date(), per = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0'), pre = 'CEC-PRJ-' + per + '-';
  const n = S.projects.concat(S.pending).map(p => String(p.code || '')).filter(c => c.startsWith(pre)).map(c => parseInt(c.slice(pre.length), 10) || 0);
  return pre + String((n.length ? Math.max.apply(null, n) : 0) + 1).padStart(3, '0');
}

function boqTotal(p) { return p.boq.reduce((a, b) => a + b.t, 0); }
function contract(p) { return p.contractV != null ? p.contractV : boqTotal(p); } // a value entered by hand wins over the BOQ total
function voStats(p) { const l = S.variations.filter(v => v.pid === p.id), sum = k => l.filter(v => v.gm === k).reduce((a, v) => a + v.amt, 0); return { n: l.length, ok: sum('approved'), wait: sum('pending'), no: sum('rejected'), nOk: l.filter(v => v.gm === 'approved').length, nWait: l.filter(v => v.gm === 'pending').length }; }
function voSub(p) { const v = voStats(p); return !v.n ? 'لا توجد VO' : v.nOk + ' معتمد' + (v.nWait ? ' · ' + v.nWait + ' بانتظار الاعتماد (' + money(v.wait) + ' ر.ع)' : '') + ' · منفصلة عن قيمة العقد'; }
function varsApproved(p) { return S.variations.filter(v => v.pid === p.id && v.gm === 'approved').reduce((a, v) => a + v.amt, 0); }
function budget(p) { return contract(p) + varsApproved(p) || 1; }
// Natural order for BOQ numbers: 2 < 2.3.1 < 2.3.10 < 3 < 10.
function natCode(a, b) { const x = String(a || '').split('.'), y = String(b || '').split('.'); for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i] === undefined) return -1; if (y[i] === undefined) return 1; const m = +x[i], n = +y[i]; const c = !isNaN(m) && !isNaN(n) ? m - n : x[i].localeCompare(y[i]); if (c) return c; } return 0; }
function itemSpent(p, code) {
  const b = itemByCode(p, code); let s = b ? b.sp : 0;
  S.requests.forEach(r => { if (r.pid === p.id && r.boq === code && r.stage === 'done') s += reqAmt(r); });
  S.petty.forEach(c => { if (c.pid === p.id && c.boq === code && c.status === 'approved') s += c.amt; });
  return s;
}
function spent(p) {
  let s = p.boq.reduce((a, b) => a + b.sp, 0);
  S.requests.forEach(r => { if (r.pid === p.id && r.stage === 'done') s += reqAmt(r); });
  S.petty.forEach(c => { if (c.pid === p.id && c.status === 'approved') s += c.amt; });
  return s;
}
function committed(p, code, exceptId) {
  return S.requests.filter(r => r.pid === p.id && ['finance', 'gm', 'po'].includes(r.stage) && r.id !== exceptId && (code === undefined || r.boq === code)).reduce((a, r) => a + reqAmt(r), 0);
}
function progress(p) { const t = boqTotal(p); return t ? p.boq.reduce((a, b) => a + b.t * b.p, 0) / t : 0; } // weighted by the BOQ, whatever the contract value
function secProgress(p, s) { const it = p.boq.filter(b => b.s === s); const t = it.reduce((a, b) => a + b.t, 0); return t ? it.reduce((a, b) => a + b.t * b.p, 0) / t : 0; }
function timePct(p) { const a = D(p.start), b = D(p.end); return Math.max(0, Math.min(100, (today - a) / (b - a) * 100)); }
function daysLeft(p) { return daysBetween(today, D(p.end)); }
const ended = p => p.status === 'closed' || p.status === 'done';
function health(p) {
  const pr = progress(p), dl = daysLeft(p), tp = timePct(p);
  if (p.status === 'done') return { k: 'done', l: 'منجز', c: 'p-ok' };
  if (p.status === 'closed') return { k: 'closed', l: 'مغلق', c: 'p-idle' };
  if (p.status === 'stopped') return { k: 'stopped', l: 'متوقف', c: 'p-idle', why: p.stopReason };
  if (dl < 0 && pr < 100) return { k: 'late', l: 'متأخر عن التسليم', c: 'p-bad', why: 'تجاوز موعد التسليم ب' + (-dl) + ' يوم والإنجاز ' + Math.round(pr) + '%' };
  if (tp - pr >= 15 || (dl <= 21 && pr < 85)) return { k: 'risk', l: 'يحتاج اهتمام', c: 'p-warn', why: 'باقي ' + dl + ' يوم والإنجاز ' + Math.round(pr) + '% فقط من العمل' };
  if (pr >= 85) return { k: 'near', l: 'قارب على الانتهاء', c: 'p-acc' };
  return { k: 'ok', l: 'ضمن الخطة', c: 'p-ok' };
}
function stageInfo(r) {
  if (r.stage === 'rejected') return { l: 'مرفوض', c: 'p-bad' };
  if (r.stage === 'done') return { l: 'أُرسل PO', c: 'p-ok' };
  if (r.clarify) return { l: askerName(r) + ' يطلب توضيح من ' + clName(r.clarify), c: 'p-warn' };
  const s = STAGES.find(x => x.k === r.stage); return { l: 'بانتظار: ' + s.l, c: r.stage === 'dept' ? 'p-idle' : 'p-warn' };
}
/* ---------- who has a request now, and since when ---------- */
// the people who hold a permission (heads and site engineers only for their departments); nobody → the system admin
function holders(perm, dept) {
  let l = S.profiles.filter(u => u.role !== 'admin' && u.role !== 'pending' && userCan(u, perm) && (!dept || !['head', 'site'].includes(u.role) || !myDepts(u).length || myDepts(u).includes(dept)));
  if (!l.length) l = S.profiles.filter(u => u.role === 'admin');
  return l;
}
const whoNames = l => l.map(u => u.full_name || u.email).join('، ') || '—';
function ago(t) {
  if (!t) return '';
  const m = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000));
  return m < 60 ? (m <= 1 ? 'من دقيقة' : 'من ' + m + ' دقيقة') : m < 1440 ? 'من ' + Math.round(m / 60) + ' ساعة' : 'من ' + Math.round(m / 1440) + ' يوم';
}
// where a material request sits: the step, the people, since when
function reqAt(r) {
  if (['done', 'rejected'].includes(r.stage)) return null;
  const st = STAGES.find(x => x.k === r.stage) || {};
  const ppl = r.stage === 'finance' ? S.profiles.filter(u => u.role === 'finance') : holders(st.perm, r.stage === 'dept' ? r.dept : null);
  const last = r.hist.length ? r.hist[r.hist.length - 1].t : r.date;
  return { step: r.clarify ? 'توضيح مطلوب من ' + clName(r.clarify) : st.l, ppl, since: last };
}
function canActOn(r) {
  const s = STAGES.find(x => x.k === r.stage); if (!s || !s.role || !me) return false;
  if (me.role === 'admin') return true;
  if (r.stage === 'finance') return ['finance', 'gm'].includes(me.role);
  if (!s.perm || !can(s.perm)) return false;
  if (r.stage === 'dept' && ['head', 'site'].includes(me.role) && !inMyDept(r.dept)) return false;
  return true;
}
// BOQ items added by hand wait for the GM and the owner; each sees the ones still missing their own approval
const canAddBoq = () => can('boq.add');
const boqMine = b => b.st === 'pending' && (me.role === 'admin' || ((S.perms['boq.approve'] || []).includes(me.role) && !b.oks[me.role]));
function boqNewTable(list, showProj) {
  if (!list.length) return '';
  const step = (who, ok) => ok ? '<span class="pill p-ok">' + who + ' ✓</span><div class="muted small">' + esc(nameOf(ok.by)) + (ok.at ? ' · ' + fd(ok.at) : '') + '</div>' : '<span class="pill p-warn">بانتظار ' + who + '</span>';
  const appr = S.perms['boq.approve'] || [];
  return '<div class="tbl"><table><thead><tr>' + (showProj ? '<th>المشروع</th>' : '') + '<th>البند</th><th>الوصف</th><th class="n">الكمية</th><th class="n">سعر الوحدة</th><th class="n">القيمة</th><th>أضافه</th>' + (appr.length ? appr.map(r => '<th>' + ROLES[r] + '</th>').join('') : '<th>الاعتماد</th>') + '<th></th></tr></thead><tbody>' +
    list.map(b => '<tr>' + (showProj ? '<td class="small"><a href="#p-' + b.pid + '">' + esc(pName(P(b.pid))) + '</a></td>' : '') + '<td class="num small">' + esc(b.s) + ' / ' + esc(b.c) + '</td><td>' + esc(b.d) + (b.dept ? ' <span class="tag">' + DEPTS[b.dept] + '</span>' : '') + (b.note ? '<div class="muted small">ملاحظة: ' + esc(b.note) + '</div>' : '') + '</td><td class="n">' + b.q + ' ' + esc(b.u) + '</td><td class="n">' + money(b.r) + '</td><td class="n"><b>' + money(b.t) + '</b></td><td class="small">' + esc(nameOf(b.byId)) + (b.at ? '<div class="muted">' + fd(b.at) + '</div>' : '') + '</td>' +
      (b.st === 'rejected' ? '<td colspan="' + Math.max(1, appr.length) + '"><span class="pill p-bad">مرفوض</span>' + (b.dec ? '<div class="muted small">' + esc(nameOf(b.dec)) + '</div>' : '') + '</td>' : appr.length ? appr.map(r => '<td>' + step(ROLES[r], b.oks[r]) + '</td>').join('') : '<td>' + step(ROLES.admin, b.oks.admin) + '</td>') +
      '<td>' + (boqMine(b) ? '<div class="actions"><button class="btn sm ok" data-act="boqOk" data-v="' + b.id + '">' + (me.role === 'admin' ? 'اعتماد نهائي' : 'موافق') + '</button><button class="btn sm bad" data-act="boqNo" data-v="' + b.id + '">رفض</button></div>' : '') +
      (me.role === 'admin' ? ' <button class="x" data-act="adminDel" data-t="boq_items" data-v="' + b.id + '" data-l="' + esc('البند ' + b.c) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
}
function myQueue() {
  const reqs = S.requests.filter(canActOn);
  const pc = can('pc.approve') ? S.petty.filter(c => c.status === 'pending') : [];
  const sched = canSched() ? S.projects.filter(p => !ended(p) && planN(p) && p.sched.status !== 'approved') : [];
  const projs = can('proj.approve') ? S.pending.filter(p => p.approval === 'pending') : [];
  const vos = can('vo.approve') ? S.variations.filter(v => v.gm === 'pending') : [];
  const inv = me ? S.petty.filter(c => c.status === 'approved' && !c.inv && c.byId === me.id) : [];
  const boqs = S.projects.flatMap(p => p.boqNew).filter(boqMine);
  const rems = me && ['owner', 'admin'].includes(me.role) ? S.projects.flatMap(p => p.boq.filter(x => x.dr).map(x => Object.assign({ pid: p.id }, x))) : [];
  return { reqs, pc, sched, projs, vos, inv, boqs, rems, n: reqs.length + pc.length + sched.length + projs.length + vos.length + inv.length + boqs.length + rems.length };
}
function bar(pct, cls, marker) { return '<div class="bar"><i class="' + (cls || '') + '" style="width:' + Math.min(100, Math.max(0, pct)).toFixed(1) + '%"></i>' + (marker != null ? '<b style="inset-inline-start:calc(' + Math.min(100, marker).toFixed(1) + '% - 1px)" title="الوقت المنقضي"></b>' : '') + '</div>'; }
// One short line per item so the native dropdown stays narrow and readable: "2.3 · Structural design and anal… (600 ر.ع)".
function boqOptions(p, sel, allowNone, dept) {
  const one = t => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length > 55 ? x.slice(0, 53) + '…' : x; };
  let h = allowNone ? '<option value="">خارج BOQ / غير محدد</option>' : '';
  const secs = p.sections.concat(p.boq.filter(b => !p.sections.some(s => s[0] === b.s)).map(b => [b.s, '']).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i));
  secs.forEach(([s, n]) => { const it = p.boq.filter(b => b.s === s && (!dept || b.dept === dept || b.id === sel)); if (!it.length) return; h += '<optgroup label="' + esc(one(s + ' · ' + (n || 'قسم ' + s))) + '">'; it.forEach(b => { h += '<option value="' + esc(b.id) + '"' + (b.id === sel ? ' selected' : '') + ' title="' + esc(b.d) + '">' + esc(b.c + ' · ' + one(b.d)) + '</option>'; }); h += '</optgroup>'; });
  return h;
}
// opened from inside a project → only that project is offered
function projOptions(sel, only) { return S.projects.filter(p => !ended(p) && (!only || p.id === sel)).map(p => '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(pName(p)) + '</option>').join(''); }
function toast(m, bad) { const t = document.createElement('div'); t.className = 'toast'; if (bad) t.style.background = 'var(--bad)'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
function errMsg(e) { const m = (e && (e.message || e.error_description)) || String(e); return m.replace(/^.*?ERROR:\s*/, ''); }
async function run(promise, okMsg) {
  const { data, error } = await promise;
  if (error) { toast(errMsg(error), true); throw error; }
  if (okMsg) toast(okMsg);
  return data;
}
async function upload(file, folder) {
  if (!file) return null;
  if (file.size > 50 * 1024 * 1024) { toast('الملف حجمه ' + (file.size / 1048576).toFixed(0) + ' ميجا، والحد الأقصى 50 ميجا. قلّل حجمه (مثلاً احفظ ملف PDF بجودة أقل أو اضغطه بصيغة ZIP) ثم ارفعه مرة أخرى.', true); throw new Error('too big'); }
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  await run(sb.storage.from('attachments').upload(path, file));
  return path;
}
async function openFile(path) {
  const { data, error } = await sb.storage.from('attachments').createSignedUrl(path, 300);
  if (error) return toast(errMsg(error), true);
  window.open(data.signedUrl, '_blank', 'noopener');
}
// Ticked departments; all of them (or "الكل") = [] meaning all; nothing ticked = null (not allowed).
const checkedDepts = id => { if (!document.getElementById(id)) return []; const ds = [...document.querySelectorAll('#' + id + ' input:checked')].map(x => x.value).filter(x => x !== '*'); if (!ds.length) return null; return ds.length === Object.keys(DEPTS).length ? [] : ds; };
const fileLink = (path, label) => path ? '<button class="linkbtn small" data-act="file" data-v="' + esc(path) + '">📎 ' + esc(label || 'عرض المرفق') + '</button>' : '';

/* ---------- data ---------- */
async function loadAll() {
  const q = t => sb.from(t).select('*');
  const res = await Promise.all([q('projects').order('created_at'), q('boq_sections').order('sort'), q('boq_items').order('sort'), q('tasks').order('sort'),
    q('material_requests').order('created_at'), q('request_items'), q('quotes').order('created_at'), q('request_history').order('created_at'),
    q('petty_cash').order('created_at'), q('variations').order('created_at'), q('profiles').order('created_at'), sb.from('project_docs').select('id,project_id,kind,title,path,uploaded_by,created_at,private').order('created_at'), q('suppliers').order('name'), q('client_invoices').order('invoice_date'), q('client_payments').order('received_on'), q('role_perms'), q('user_perms'), q('material_approvals').order('created_at'), q('employees').order('full_name'), q('employee_docs').order('expiry_date'), q('employee_pay')]);
  const bad = res.find(r => r.error); if (bad) throw bad.error; S.loadedAt = Date.now();
  const [pr, secs, items, tasks, reqs, ritems, quotes, hist, petty, vars, profs, docs, sups, cinv, cpay, perms, uperms, mas, emps, edocs, epay] = res.map(r => r.data);
  S.perms = {}; (perms || []).forEach(x => { (S.perms[x.perm] = S.perms[x.perm] || []).push(x.role); });
  S.uperm = {}; (uperms || []).forEach(x => { if (x.allow != null) (S.uperm[x.user_id] = S.uperm[x.user_id] || {})[x.perm] = x.allow; });
  S.cinv = (cinv || []).map(x => ({ id: x.id, pid: x.project_id, no: x.invoice_no, date: x.invoice_date, amt: +x.amount, desc: x.work_desc, pct: x.work_pct == null ? null : +x.work_pct, file: x.file_path, byId: x.created_by }));
  S.cpay = (cpay || []).map(x => ({ id: x.id, pid: x.project_id, inv: x.invoice_id, amt: +x.amount, date: x.received_on, method: x.method, ref: x.reference, note: x.note, file: x.file_path, byId: x.created_by }));
  S.suppliers = (sups || []).map(x => ({ id: x.id, name: x.name, cr: x.cr_no, crPath: x.cr_path, act: x.activity, contact: x.contact_name, phone: x.phone, email: x.email, addr: x.address, bank: x.bank_name, accName: x.account_name, acc: x.bank_account, iban: x.iban, notes: x.notes, active: x.active }));
  S.docs = docs.map(d => ({ id: d.id, pid: d.project_id, kind: d.kind, title: d.title, path: d.path, byId: d.uploaded_by, date: d.created_at, priv: !!d.private }));
  S.profiles = profs;
  const codeOf = {}; items.forEach(b => { codeOf[b.id] = b.code; });
  // projects in the trash (only the admin receives them) are kept apart; everything else ignores them
  S.trash = pr.filter(p => p.trashed_at).map(p => ({ id: p.id, code: p.code, name: p.name, short: p.short_name, at: p.trashed_at, byId: p.trashed_by,
    n: { boq: items.filter(b => b.project_id === p.id).length, req: reqs.filter(r => r.project_id === p.id).length, pc: petty.filter(c => c.project_id === p.id).length, doc: docs.filter(d => d.project_id === p.id).length } }));
  const live = new Set(pr.filter(p => !p.trashed_at).map(p => p.id));
  const allP = pr.filter(p => !p.trashed_at).map(p => ({
    approval: p.approval || 'approved', reqBy: p.requested_by, reqAt: p.created_at, apBy: p.approval_by, apAt: p.approval_at, apNote: p.approval_note,
    id: p.id, code: p.code, name: p.name, short: p.short_name, client: p.client, type: p.type, kind: p.type === 'gov' ? 'gov' : p.client_type === 'company' ? 'company' : 'private', cPhone: p.client_phone, cEmail: p.client_email, cId: p.client_id_no, cIdFile: p.client_id_path, cCr: p.client_cr, depts: p.depts || [], start: p.start_date, end: p.end_date,
    status: p.status, stopReason: p.stop_reason, attLat: p.att_lat, attLng: p.att_lng, attR: p.att_radius, attFree: !!p.att_free, contractV: p.contract_value == null ? null : +p.contract_value, vat: +p.vat, gov: p.governorate, wil: p.wilayat, loc: p.location_note,
    sched: { status: p.schedule_status, by: p.schedule_approved_by, at: p.schedule_approved_at, note: p.schedule_note },
    sections: secs.filter(s => s.project_id === p.id).map(s => [s.code, s.name]).sort((a, b) => natCode(a[0], b[0])),
    boqNew: items.filter(b => b.project_id === p.id && !b.removed_at && b.approval && b.approval !== 'approved').map(b => ({ id: b.id, pid: p.id, c: b.code, s: b.section_code, d: b.description, q: +b.qty, u: b.unit, r: +b.rate, t: +b.total, dept: b.dept, st: b.approval, byId: b.added_by, at: b.added_at, oks: b.oks || {}, dec: b.decided_by, note: b.decide_note })),
    boq: items.filter(b => b.project_id === p.id && !b.removed_at && (b.approval || 'approved') === 'approved').map(b => ({ id: b.id, dr: b.del_req, c: b.code, s: b.section_code, d: b.description, q: +b.qty, u: b.unit, r: +b.rate, t: +b.total, p: b.progress, sp: +b.prior_spent, dept: b.dept, ps: b.start_date, pe: b.end_date })),
    tasks: tasks.filter(t => t.project_id === p.id).map(t => ({ id: t.id, n: t.name, s: t.start_date, e: t.end_date, ph: t.is_phase, dept: t.dept }))
  }));
  S.mas = (mas || []).map(a => ({ id: a.id, no: a.no, pid: a.project_id, t: a.title, spec: a.spec, boqId: a.boq_item_id, boq: a.boq_item_id ? codeOf[a.boq_item_id] : null, out: a.outside_boq, why: a.outside_reason, file: a.client_ok_path, dec: a.decision, notes: a.client_notes, date: a.approved_on, byId: a.created_by, by: nameOf(a.created_by) }));
  S.emps = (emps || []).map(e => ({ id: e.id, no: e.emp_no, name: e.full_name, nameAr: e.name_ar, photo: e.photo_path, nat: e.nationality, gender: e.gender, birth: e.birth_date, marital: e.marital, phone: e.phone, email: e.email, addr: e.address, emName: e.emergency_name, emPhone: e.emergency_phone,
    job: e.job_title, dept: e.department, cat: e.category, site: e.site_id, sites: (e.site_ids && e.site_ids.length ? e.site_ids : e.site_id ? [e.site_id] : []), pid: e.project_id, mgr: e.manager_id, profile: e.profile_id, join: e.join_date, ct: e.contract_type, status: e.status, leave: e.leave_date, civil: e.civil_id, passport: e.passport_no, notes: e.notes }));
  S.edocs = (edocs || []).map(d => ({ id: d.id, emp: d.employee_id, kind: d.kind, title: d.title, no: d.doc_no, issue: d.issue_date, exp: d.expiry_date, file: d.file_path, renewed: d.renewed }));
  S.epay = {}; (epay || []).forEach(x => { S.epay[x.employee_id] = { basic: x.basic, housing: x.housing, transport: x.transport, other: x.other, bank: x.bank_name, iban: x.iban }; });
  S.projects = allP.filter(p => p.approval === 'approved');
  { const w = await sb.from('work_sites').select('*').order('created_at'); S.sites = (w.data || []).map(x => ({ id: x.id, name: x.name, kind: x.kind, city: x.city, lat: x.lat, lng: x.lng, r: x.radius, active: x.active, free: !!x.att_free })); }
  if (canHR()) loadFaces().then(() => { if (/^#(emp-|att|hr)/.test(location.hash)) render(); }).catch(() => {});
  S.pending = allP.filter(p => p.approval !== 'approved' && (can('proj.approve') || p.reqBy === me.id));
  S.requests = reqs.map(r => ({
    id: r.id, no: r.no, pid: r.project_id, boqId: r.boq_item_id, boq: r.boq_item_id ? codeOf[r.boq_item_id] : null, clientOk: r.client_ok_path || null, maId: r.approval_id || null, dept: r.dept, byId: r.requested_by, by: nameOf(r.requested_by),
    date: r.created_at, need: r.need_by, note: r.note, stage: r.stage, clarify: r.clarify, clarifyBy: r.clarify_by || 'gm', po: r.po_no ? { no: r.po_no, date: r.po_date } : null,
    items: ritems.filter(i => i.request_id === r.id).map(i => ({ id: i.id, d: i.description, q: +i.qty, u: i.unit, pr: i.unit_price == null ? null : +i.unit_price })),
    quotes: quotes.filter(x => x.request_id === r.id).map(x => ({ id: x.id, sup: x.supplier, amt: +x.amount, terms: x.terms, days: x.delivery_days, sel: x.selected, file: x.file_path, supId: x.supplier_id })),
    hist: hist.filter(h => h.request_id === r.id).map(h => ({ t: h.created_at, by: h.actor_name, role: h.role, a: h.action, note: h.note }))
  }));
  S.petty = petty.map(c => ({ id: c.id, no: c.no, pid: c.project_id, boq: c.boq_item_id ? codeOf[c.boq_item_id] : null, amt: +c.amount, d: c.description, by: nameOf(c.requested_by), date: c.created_at, status: c.status, file: c.receipt_path, note: c.decision_note, byId: c.requested_by, inv: c.invoice_path, invAt: c.invoice_at, decAt: c.decided_at }));
  S.variations = vars.map(v => ({ id: v.id, no: v.no, pid: v.project_id, title: v.title, d: v.description, amt: +v.amount, file: v.approval_path, client: v.client_status, gm: v.gm_status || 'pending', gmBy: v.gm_by, gmAt: v.gm_at, gmNote: v.gm_note, date: v.created_at, byId: v.created_by, by: nameOf(v.created_by) }));
  ['requests', 'petty', 'variations', 'docs', 'cinv', 'cpay', 'mas'].forEach(k => { if (Array.isArray(S[k])) S[k] = S[k].filter(x => !x.pid || live.has(x.pid)); });
}
async function refresh() { try { await loadAll(); render(); } catch (e) { toast(errMsg(e), true); } }

/* ---------- auth ---------- */
function vAuth() {
  const ico = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const pass = ui.lgStep === 'pass' && ui.lgEmail;
  const body = !pass
    ? '<h1>تسجيل الدخول</h1><p class="lg-sub">للمتابعة إلى نظام كربون للمشاريع</p>' + (ui.authErr ? '<div class="lg-err">' + esc(ui.authErr) + '</div>' : '') +
      '<form class="f" data-form="lgnext"><input id="a-email" class="lg-line" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" placeholder="اسم المستخدم" value="' + esc(ui.lgEmail || '') + '" autofocus>' +
      '<p class="lg-help">ليس لديك حساب؟ يضيفك مدير النظام.</p>' +
      '<div class="lg-act"><button class="btn pri lg-go" type="submit">التالي</button></div></form>'
    : '<button type="button" class="lg-who" data-act="lgBack"><span aria-hidden="true">←</span><bdi dir="ltr">' + esc(ui.lgEmail) + '</bdi></button>' +
      '<h1>أدخل كلمة المرور</h1>' + (ui.authErr ? '<div class="lg-err">' + esc(ui.authErr) + '</div>' : '') +
      '<form class="f" data-form="login"><input id="a-email" type="text" autocomplete="username" value="' + esc(ui.lgEmail) + '" hidden>' +
      '<span class="lg-pw"><input id="a-pass" class="lg-line" type="password" required minlength="6" autocomplete="current-password" dir="ltr" placeholder="كلمة المرور" autofocus>' +
      '<button type="button" class="lg-eye" data-act="togglePass" title="إظهار كلمة المرور">' + ico('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z') + '</button></span>' +
      '<p class="lg-help">نسيت كلمة المرور؟ تواصل مع مدير النظام.</p>' +
      '<div class="lg-act"><button class="btn pri lg-go" type="submit">تسجيل الدخول</button></div></form>';
  return '<div class="lg"><div class="lg-bg" aria-hidden="true"></div>' +
    '<main class="lg-card"><div class="lg-brand"><img src="assets/mark.svg" alt=""><span class="notr">CARBON<small>ENGINEERING DESIGN</small></span></div>' + body + '</main>' +
    '<footer class="lg-ft"><span>© ' + new Date().getFullYear() + ' Carbon Engineering Design</span><span class="lg-dot">·</span><span>مسقط، سلطنة عُمان</span><span class="lg-sp"></span>' + langBtn() + '</footer></div>';
}
// Second sign-in step: set up an authenticator app once, then enter its 6-digit code.
function vMfa() {
  const m = ui.mfa, enroll = m.mode === 'enroll';
  const body = (enroll
    ? '<h1>فعّل التحقق بخطوتين</h1><p class="lg-sub">امسح الرمز بتطبيق المصادقة في جوالك (Google Authenticator أو Microsoft Authenticator)، ثم أدخل الرمز الذي يظهر لك.</p>' +
      '<div class="mfa-qr"><img src="' + esc(m.qr) + '" alt="QR"></div>' +
      '<p class="lg-help">تعذّر المسح؟ أدخل هذا المفتاح في التطبيق: <bdi class="mfa-key notr" dir="ltr">' + esc(m.secret) + '</bdi></p>'
    : '<h1>التحقق بخطوتين</h1><p class="lg-sub">اكتب الرمز المكوّن من 6 أرقام من تطبيق المصادقة في جوالك.</p>') +
    (m.err ? '<div class="lg-err">' + esc(m.err) + '</div>' : '') +
    '<form class="f" data-form="mfa"><input id="mfa-code" class="lg-line mfa-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required dir="ltr" placeholder="000000" autofocus>' +
    '<label class="mfa-rem"><input type="checkbox" id="mfa-rem" checked> تذكّر هذا الجهاز لمدة 30 يوم</label>' +
    '<div class="lg-act"><button type="button" class="btn" data-act="logout">خروج</button><button class="btn pri lg-go" type="submit">تحقق</button></div></form>' +
    '<p class="lg-help">ضاع جوالك؟ تواصل مع مدير النظام يعيد ضبط التحقق لحسابك.</p>';
  return '<div class="lg"><div class="lg-bg" aria-hidden="true"></div>' +
    '<main class="lg-card"><div class="lg-brand"><img src="assets/mark.svg" alt=""><span class="notr">CARBON<small>ENGINEERING DESIGN</small></span></div>' + body + '</main>' +
    '<footer class="lg-ft"><span>© ' + new Date().getFullYear() + ' Carbon Engineering Design</span><span class="lg-sp"></span>' + langBtn() + '</footer></div>';
}
function vPending() {
  return '<div class="auth"><div class="box">' + LOGO + '<div class="inner"><h1>حسابك بانتظار التفعيل</h1><p class="muted">أهلاً ' + esc(me.full_name) + '. يحتاج مدير النظام يفعّل حسابك ويحدد دورك وقسمك. بعدها حدّث الصفحة.</p><div class="actions"><button class="btn pri" data-act="reloadPage">تحديث</button><button class="btn" data-act="logout">خروج</button> ' + langBtn() + '</div></div></div></div>';
}

/* ---------- views ---------- */
function views() {
  const h = location.hash.slice(1) || ((IS_APP || IS_ANDROID || IS_IOS) && can('att.phone') && me && me.role !== 'admin' ? 'punch' : 'dashboard');
  if (h === 'dashboard') return vDash();
  if (h === 'projects') return vProjects();
  if (h === 'new-project') return vNewProject();
  if (h.startsWith('boq-import-')) return vNewProject(h.slice(11));
  if (h.startsWith('p-')) return vProject(h.slice(2));
  if (h.startsWith('sr-')) return vSchedReport(h.slice(3));
  if (h === 'requests') return vRequests();
  if (h.startsWith('r-')) return vRequest(h.slice(2));
  if (h === 'petty') return vPetty();
  if (h === 'expenses') return vExpenses();
  if (h === 'suppliers') return vSuppliers();
  if (h === 'receipts') return vReceipts();
  if (h === 'reports') return vReports();
  if (h.startsWith('v3d-')) return vModel3d(h.slice(4));
  if (h.startsWith('rep-')) return vReport(h.slice(4));
  if (h === 'inbox') return vInbox();
  if (h === 'users') return vUsers();
  if (h === 'perms') return vPerms();
  if (h.startsWith('uperm-')) return vUserPerms(h.slice(6));
  if (h === 'mine') return vMine();
  if (h === 'approvals') return vApprovals();
  if (h === 'hr') return vHR();
  if (h === 'att') return vAtt();
  if (h !== 'punch' && ui.punch) ui.punch.auto = false;
  if (h === 'punch') return vPunch();
  if (h === 'mobile') return vMobile();
  if (h === 'sites') return canHR() ? vSites() : '<div class="empty">ليست لديك صلاحية.</div>';
  if (h === 'hr-renew') return vRenew();
  if (h.startsWith('emp-')) return vEmp(h.slice(4));
  if (h === 'log') return vLog();
  if (h === 'trash') return vTrash();
  return vDash();
}
const segFilter = () => '<div class="seg" role="group" aria-label="نوع المشروع">' + [['all', 'الكل'], ['gov', 'حكومي'], ['company', 'شركات'], ['private', 'خاص']].map(([k, l]) => '<button data-act="filter" data-v="' + k + '" class="' + (ui.filter === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';

const kpiC = (ic, cl, l, v, sub, alert) => '<div class="kpi' + (alert ? ' alert' : '') + '"><div class="kc"><span class="ki ' + cl + '">' + ico(ic) + '</span><div class="kb"><span class="l">' + l + '</span><span class="v">' + v + '</span>' + (sub ? '<span class="s">' + sub + '</span>' : '') + '</div></div></div>';
function donut(parts) {
  const tot = parts.reduce((a, x) => a + x[1], 0) || 1, R = 52, C = 2 * Math.PI * R; let off = 0;
  const arcs = parts.filter(x => x[1]).map(([, n, col]) => { const len = n / tot * C, el = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + col + '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>'; off += len; return el; }).join('');
  return '<svg viewBox="0 0 140 140" role="img"><circle r="' + R + '" cx="70" cy="70" fill="none" stroke="#EDECE7" stroke-width="18"/>' + arcs + '<text x="70" y="68" text-anchor="middle" font-size="26" font-weight="700" fill="#1F2328">' + parts.reduce((a, x) => a + x[1], 0) + '</text><text x="70" y="88" text-anchor="middle" font-size="11" fill="#62625C">مشروع</text></svg>';
}
function recentActivity() {
  const ev = [];
  S.requests.forEach(r => ev.push([r.date, 'req', 'b', 'طلب مواد ' + r.no, r.by + ' · ' + ((P(r.pid) || {}).short || ''), 'r-' + r.id]));
  S.petty.forEach(c => ev.push([c.date, 'cash', 'y', 'بيتي كاش ' + c.no, c.by + ' · ' + moneyReq(c.amt) + ' ر.ع', 'petty']));
  S.variations.forEach(v => ev.push([v.date, 'edit', 'v', 'Variation Order ' + (v.no || ''), v.by + ' · ' + ((P(v.pid) || {}).short || ''), 'p-' + v.pid]));
  if (canSeeRec()) S.cpay.forEach(x => ev.push([x.date, 'recv', 'g', 'مبلغ مستلم ' + money(x.amt) + ' ر.ع', ((P(x.pid) || {}).short || ''), 'receipts']));
  S.projects.forEach(p => ev.push([p.reqAt, 'proj', 'k', 'مشروع ' + p.short, p.client || '', 'p-' + p.id]));
  return ev.filter(e => e[0]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))).slice(0, 7);
}
function vDash() {
  const all = S.projects.filter(p => ui.filter === 'all' || p.kind === ui.filter);
  const active = all.filter(p => p.status === 'active');
  const val = active.reduce((a, p) => a + budget(p), 0), sp = active.reduce((a, p) => a + spent(p), 0), valV = active.reduce((a, p) => a + budget(p) * (1 + (+p.vat || 0) / 100), 0);
  const hs = all.map(p => ({ p, h: health(p) }));
  const attn = hs.filter(x => x.h.k === 'late' || x.h.k === 'risk');
  const cnt = k => hs.filter(x => x.h.k === k).length;
  const pendR = S.requests.filter(r => !['done', 'rejected'].includes(r.stage)), pendC = S.petty.filter(c => c.status === 'pending');
  const hr = new Date().getHours(), first = String(me.full_name || '').trim().split(/\s+/)[0] || '';
  let h = '<div class="head dhead"><div class="t"><h1>' + (hr >= 4 && hr < 12 ? 'صباح الخير' : 'مساء الخير') + (first ? '، ' + esc(first) : '') + '</h1><span class="muted">نظرة عامة على مشاريع الشركة اليوم · ' + new Date().toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</span></div><div class="actions">' + segFilter() + (canNewProject() ? '<a class="btn pri" href="#new-project">' + ico('plus') + 'مشروع جديد</a>' : '') + '</div></div>';
  if (can('att.phone') && (me.role !== 'admin' || IS_APP)) h += '<a class="punch-cta" href="#punch"><span class="pc-ic">' + ico('face') + '</span><span class="pc-t"><b>سجّل حضورك</b><span>بصمة الوجه من هاتفك داخل موقع العمل</span></span><span class="pc-go">بصمتي</span></a>';
  if (!S.projects.length) return h + '<div class="card empty">لا توجد مشاريع بعد.' + (isAdmin() ? ' ابدأ بإضافة مشروع جديد ولصق جدول الكميات من Excel.' : '') + '</div>';
  const avgP = active.length ? Math.round(active.reduce((a, p) => a + progress(p), 0) / active.length) : 0;
  const recv = S.cpay.filter(x => all.some(p => p.id === x.pid)).reduce((a, x) => a + x.amt, 0), inv = S.cinv.filter(x => all.some(p => p.id === x.pid)).reduce((a, x) => a + x.amt, 0);
  h += '<div class="kpis k6">' +
    kpiC('proj', 'k', 'المشاريع الجارية', active.length, 'من ' + all.length + ' مشروع · متوسط الإنجاز ' + avgP + '%') +
    (canMoney() ? kpiC('money', 'y', 'قيمة المشاريع الجارية', money(val) + ' <small>ر.ع</small>', 'مع الضريبة ' + money(valV) + ' ر.ع') + kpiC('chart', 'b', 'المصروف حتى الآن', money(sp) + ' <small>ر.ع</small>', (val ? Math.round(sp / val * 100) : 0) + '% من قيمة المشاريع الجارية')
      : kpiC('chart', 'b', 'متوسط الإنجاز', avgP + '%', 'للمشاريع الجارية') + kpiC('check', 'g', 'مشاريع منجزة', cnt('done'), 'من ' + all.length + ' مشروع')) +
    (canSeeRec() ? kpiC('recv', 'g', 'المبالغ المستلمة', money(recv) + ' <small>ر.ع</small>', 'المتبقي على العملاء ' + money(Math.max(0, inv - recv)) + ' ر.ع') : kpiC('req', 'g', 'طلبات المواد', S.requests.length, S.requests.filter(r => r.stage === 'done').length + ' أُرسل لها PO')) +
    kpiC('clock', 'v', 'بانتظار الاعتماد', pendR.length + pendC.length, pendR.length + ' طلب مواد · ' + pendC.length + ' بيتي كاش') +
    kpiC('alert', 'r', 'تحتاج تركيز', attn.length, 'متأخرة أو الوقت المتبقي لا يكفي', attn.length) + '</div>';
  // charts
  const HS = [['ok', 'ضمن الخطة', '#2C7A4B'], ['near', 'قارب على الانتهاء', '#146698'], ['risk', 'يحتاج اهتمام', '#DDC762'], ['late', 'متأخر', '#B82039'], ['stopped', 'متوقف', '#9CA3AF'], ['done', 'منجز', '#1F2328'], ['closed', 'مغلق', '#D1D5DB']];
  const parts = HS.map(([k, l, c]) => [l, cnt(k), c]);
  const top = active.slice().sort((a, b) => budget(b) - budget(a)).slice(0, 6);
  const mx = Math.max(1, ...top.map(p => Math.max(budget(p), spent(p))));
  const SG = [['dept', 'رئيس القسم', '#9CA3AF'], ['procurement', 'التسعير', '#DDC762'], ['qs', 'QS', '#B5651D'], ['gm', 'الاعتماد', '#146698'], ['po', 'PO', '#6B4FA0'], ['done', 'مكتمل', '#2C7A4B'], ['rejected', 'مرفوض', '#B82039']];
  const sc = SG.map(([k, l, c]) => [l, S.requests.filter(r => r.stage === k).length, c]), smx = Math.max(1, ...sc.map(x => x[1]));
  h += '<div class="dg">' +
    '<div class="card"><div class="ch"><h2>حالة المشاريع</h2><a class="lnk" href="#projects">كل المشاريع</a></div><div class="donut">' + donut(parts) + '<div class="leg">' + parts.filter(x => x[1]).map(([l, n, c]) => '<div><i style="background:' + c + '"></i>' + l + '<b>' + n + '</b></div>').join('') + '</div></div></div>' +
    '<div class="card"><div class="ch"><h2>' + (canMoney() ? 'القيمة مقابل المصروف' : 'نسبة الإنجاز') + '</h2><span class="muted small">' + (canMoney() ? 'ر.ع' : '%') + '</span></div><div class="hb">' +
      (top.length ? top.map(p => canMoney() ? '<div class="r" title="' + esc(p.short) + '"><span>' + esc(p.short) + '</span><span class="t"><i class="a" style="width:' + (budget(p) / mx * 100).toFixed(1) + '%"></i><i class="b" style="width:' + (Math.min(spent(p), budget(p) * 1.5) / mx * 100).toFixed(1) + '%"></i></span><span class="num small">' + Math.round(spent(p) / budget(p) * 100) + '%</span></div>'
        : '<div class="r"><span>' + esc(p.short) + '</span><span class="t"><i class="b" style="width:' + progress(p).toFixed(1) + '%"></i></span><span class="num small">' + Math.round(progress(p)) + '%</span></div>').join('') : '<div class="muted small">لا توجد مشاريع جارية</div>') +
      (canMoney() ? '<div class="leg" style="flex-direction:row;gap:16px"><div><i style="background:#D9D8D2"></i>القيمة</div><div><i style="background:#1F2328"></i>المصروف</div></div>' : '') + '</div></div>' +
    '<div class="card"><div class="ch"><h2>طلبات المواد حسب المرحلة</h2><a class="lnk" href="#requests">عرض الكل</a></div><div class="vb">' + sc.map(([l, n, c]) => '<div class="c"><b class="num">' + n + '</b><i style="height:' + Math.max(2, n / smx * 120) + 'px;background:' + c + '"></i><span>' + l + '</span></div>').join('') + '</div></div></div>';
  // activity + approvals
  const q = myQueue(), ev = recentActivity();
  const qRows = q.reqs.slice(0, 5).map(r => ['req', r.no, 'طلب مواد', (P(r.pid) || {}).short || '', reqAmt(r) ? moneyReq(reqAmt(r)) : '—', 'r-' + r.id])
    .concat(q.pc.slice(0, 4).map(c => ['cash', c.no, 'بيتي كاش', (P(c.pid) || {}).short || '', moneyReq(c.amt), 'petty']))
    .concat(q.vos.slice(0, 3).map(v => ['edit', v.no || 'VO', 'Variation Order', (P(v.pid) || {}).short || '', money(v.amt), 'p-' + v.pid]))
    .concat(q.projs.slice(0, 3).map(p => ['proj', p.code || '', 'مشروع جديد', p.short, '—', 'p-' + p.id]));
  h += '<div class="dg2"><div class="card"><div class="ch"><h2>آخر النشاطات</h2></div><ul class="act">' + (ev.length ? ev.map(e => '<li><span class="ai ki ' + e[2] + '">' + ico(e[1]) + '</span><a class="tx" href="#' + e[5] + '" style="color:inherit;text-decoration:none"><b>' + esc(e[3]) + '</b><small>' + esc(e[4]) + '</small></a><time>' + ago(e[0]) + '</time></li>').join('') : '<li class="muted small">لا يوجد نشاط بعد</li>') + '</ul></div>' +
    '<div class="card"><div class="ch"><h2>بانتظار إجرائي <span class="pill p-warn">' + q.n + '</span></h2><a class="lnk" href="#inbox">عرض الكل</a></div>' +
    (qRows.length ? '<div class="tbl"><table><thead><tr><th>المرجع</th><th>النوع</th><th>المشروع</th><th class="n">المبلغ (ر.ع)</th><th></th></tr></thead><tbody>' + qRows.map(r => '<tr class="click" data-go="' + r[5] + '"><td><b class="num">' + esc(r[1]) + '</b></td><td><span class="tag">' + r[2] + '</span></td><td>' + esc(r[3]) + '</td><td class="n">' + r[4] + '</td><td class="n"><span class="btn sm">مراجعة</span></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">لا يوجد ما ينتظر إجراءك حالياً.</div>') + '</div></div>';
  if (attn.length) h += '<div class="card"><div class="ch"><h2>تحتاج تركيزك الآن</h2></div><div class="attn">' + attn.map(({ p, h: hh }) => '<div class="ac' + (hh.k === 'risk' ? ' warn' : '') + '" data-go="p-' + p.id + '" tabindex="0" role="link"><div class="ch"><b>' + esc(p.short) + '</b><span class="pill ' + hh.c + '">' + hh.l + '</span></div><span class="why">' + esc(hh.why) + '</span><div class="barrow">' + bar(progress(p), hh.k === 'late' ? 'bad' : 'warn', timePct(p)) + '<span>' + Math.round(progress(p)) + '%</span></div></div>').join('') + '</div></div>';
  h += '<div class="card"><div class="ch"><h2>كل المشاريع</h2><span class="muted small">الخط الأسود على شريط الإنجاز = الوقت المنقضي من مدة المشروع</span></div>' + projTable(all) + '</div>';
  return h;
}
function projTable(list) {
  if (!list.length) return '<div class="empty">لا توجد مشاريع.</div>';
  return '<div class="tbl"><table class="dt" data-name="projects"><thead><tr><th>المشروع</th><th>النوع</th><th>الأقسام</th><th>الإنجاز</th>' + (canMoney() ? '<th>الصرف من القيمة</th>' : '') + '<th class="n">المتبقي للتسليم</th><th>الحالة</th></tr></thead><tbody>' +
    list.map(p => {
      const hh = health(p), pr = progress(p), b = budget(p), s = spent(p), dl = daysLeft(p);
      return '<tr class="click" data-go="p-' + p.id + '"><td><b>' + esc(p.short) + '</b><div class="muted small"><span class="num">' + esc(p.code || '') + '</span>' + (p.client ? ' · ' + esc(p.client) : '') + (p.wil || p.gov ? ' · ' + esc(p.wil || p.gov) : '') + '</div></td>' +
        '<td><span class="tag ' + (p.type === 'gov' ? 'gov' : '') + '">' + KIND[p.kind] + '</span></td>' +
        '<td style="max-width:200px">' + p.depts.map(d => '<span class="tag">' + DEPTS[d] + '</span>').join('') + '</td>' +
        '<td style="min-width:150px"><div class="barrow">' + bar(pr, hh.k === 'late' ? 'bad' : hh.k === 'risk' ? 'warn' : '', ended(p) ? null : timePct(p)) + '<span>' + Math.round(pr) + '%</span></div></td>' +
        (canMoney() ? '<td style="min-width:170px"><div class="barrow">' + bar(s / b * 100, s > b ? 'bad' : 'ok') + '<span>' + Math.round(s / b * 100) + '%</span></div><div class="muted small num">' + money(s) + ' / ' + money(b) + '</div></td>' : '') +
        '<td class="n">' + (ended(p) ? '—' : dl < 0 ? '<span style="color:var(--bad)">متأخر ' + (-dl) + ' يوم</span>' : dl + ' يوم') + '</td>' +
        '<td><span class="pill ' + hh.c + '">' + hh.l + '</span></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function vProjects() {
  return '<div class="head"><div class="t"><h1>المشاريع</h1><span class="muted">' + S.projects.length + ' مشاريع</span></div><div class="actions">' + segFilter() + (canNewProject() ? '<a class="btn pri" href="#new-project">+ مشروع جديد</a>' : '') + '</div></div>' + (S.pending.length ? '<div class="card"><h2>مشاريع بانتظار الموافقة</h2><div class="tbl"><table><tbody>' + S.pending.map(p => '<tr class="click" data-go="p-' + p.id + '"><td><b>' + esc(pName(p)) + '</b><div class="muted small">' + esc(p.name) + '</div></td><td class="small">طلبه ' + esc(nameOf(p.reqBy)) + '</td><td>' + (p.approval === 'rejected' ? '<span class="pill p-bad">مرفوض</span>' : '<span class="pill p-warn">بانتظار الموافقة</span>') + '</td></tr>').join('') + '</tbody></table></div></div>' : '') + '<div class="card">' + projTable(S.projects.filter(p => ui.filter === 'all' || p.kind === ui.filter)) + '</div>';
}
// the client's details in a clear box under the project name
function clientCard(p) {
  if (!p.client && !p.cPhone && !p.cEmail && !p.cId && !p.cCr) return '';
  const it = (l, v) => v ? '<div><span>' + l + '</span><b>' + v + '</b></div>' : '';
  return '<div class="pcl">' + it(p.kind === 'gov' ? 'الجهة' : p.kind === 'company' ? 'الشركة' : 'العميل', esc(p.client || '')) +
    it('الهاتف', p.cPhone ? '<a href="tel:' + esc(p.cPhone) + '" dir="ltr">' + esc(p.cPhone) + '</a>' : '') +
    it('البريد', p.cEmail ? '<a href="mailto:' + esc(p.cEmail) + '" dir="ltr">' + esc(p.cEmail) + '</a>' : '') +
    it('رقم السجل التجاري', p.cCr ? '<span class="num" dir="ltr">' + esc(p.cCr) + '</span>' : '') + it('رقم البطاقة', p.cId ? '<span class="num" dir="ltr">' + esc(p.cId) + '</span>' : '') + '</div>';
}
function vProject(id) {
  const p = P(id); if (!p) return '<div class="empty">المشروع غير موجود</div>';
  const hh = health(p), pr = progress(p), c = contract(p), va = varsApproved(p), b = budget(p), s = spent(p), cm = committed(p), dl = daysLeft(p);
  const reqs = S.requests.filter(r => r.pid === id), pcs = S.petty.filter(x => x.pid === id), vos = S.variations.filter(v => v.pid === id);
  const canProg = can('boq.progress') && p.status === 'active';
  let h = '<div class="head"><div class="t"><span class="crumb"><a href="#projects">المشاريع</a> / ' + esc(pName(p)) + '</span><h1>' + esc(p.name) + '</h1><div class="actions"><span class="pill ' + hh.c + '">' + hh.l + '</span><span class="tag ' + (p.type === 'gov' ? 'gov' : '') + '">' + 'مشروع ' + KIND[p.kind] + '</span>' + p.depts.map(d => '<span class="tag">' + DEPTS[d] + '</span>').join('') + '</div><span class="muted small">كود المشروع <b class="num">' + esc(p.code || '—') + '</b>' + (locText(p) ? ' · 📍 ' + esc(locText(p)) : '') + (p.attLat != null ? ' · <a href="https://www.google.com/maps?q=' + p.attLat + ',' + p.attLng + '" target="_blank" rel="noopener">على الخريطة</a>' : (can('proj.edit') || can('hr.edit')) && !ended(p) ? ' · <button class="linkbtn small warn-l" data-act="projStatus" data-p="' + p.id + '" data-f="ps-map">لم يُحدَّد الموقع على الخريطة، حدِّده الآن</button>' : '') + '</span>' + clientCard(p) + '</div>' +
    '<div class="actions">' + (p.approval === 'approved' && !ended(p) ? '<button class="btn pri" data-act="newReq" data-p="' + id + '">+ طلب مواد</button><button class="btn" data-act="newPetty" data-p="' + id + '">+ بيتي كاش</button><button class="btn" data-act="newVO" data-p="' + id + '">+ Variation Order (VO)</button>' : '') + (S.docs.find(x => x.pid === id && ext3dDoc(x)) ? '<a class="btn" href="#v3d-' + S.docs.filter(x => x.pid === id && ext3dDoc(x)).pop().id + '">🧊 المبنى 3D</a>' : '') + (isAdmin() ? '<button class="btn" data-act="projStatus" data-p="' + id + '">بيانات وحالة المشروع</button>' : '') + '</div></div>';
  if (p.approval === 'pending') h += '<div class="flag warn ch"><span>هذا المشروع طلبه ' + esc(nameOf(p.reqBy)) + ' وبانتظار الموافقة. لا يظهر لبقية الموظفين ولا يمكن تقديم طلبات عليه حتى يُعتمد.</span>' + (can('proj.approve') ? '<span class="actions"><button class="btn ok" data-act="projOk" data-v="' + p.id + '">اعتماد المشروع</button><button class="btn bad" data-act="projNo" data-v="' + p.id + '">رفض</button></span>' : '') + '</div>';
  else if (p.approval === 'rejected') h += '<div class="flag bad">تم رفض هذا المشروع' + (p.apNote ? ': ' + esc(p.apNote) : '') + '</div>';
  else if (hh.why) h += '<div class="flag ' + (hh.k === 'late' ? 'bad' : 'warn') + '">' + esc(hh.why) + '</div>';
  const rs = canFinance() ? recStats(p) : null;
  const cm$ = canMoney();
  h += '<div class="kpis ' + (!cm$ ? 'k2' : rs ? 'k6' : 'k5') + '">' + (!cm$ ? '' :
    '<div class="kpi"><span class="l">قيمة العقد (بدون الضريبة)</span><span class="v">' + money(c) + ' <small>ر.ع</small></span><span class="s">مع الضريبة ' + (+p.vat || 0) + '%: <b class="num">' + money(c * (1 + (+p.vat || 0) / 100)) + '</b> ر.ع · ' + (p.contractV != null ? 'حسب العقد' + (p.boq.length && Math.abs(boqTotal(p) - c) > 0.5 ? ' · مجموع BOQ ' + money(boqTotal(p)) : '') : 'حسب BOQ') + '</span></div>' +
    '<div class="kpi vo"><span class="l">Variation Orders (VO) المعتمدة</span><span class="v">' + money(va) + ' <small>ر.ع</small></span><span class="s">' + voSub(p) + '</span></div>' +
    '<div class="kpi"><span class="l">المصروف</span><span class="v">' + money(s) + ' <small>ر.ع</small></span><span class="s">' + Math.round(s / b * 100) + '% من القيمة، وملتزم به ' + money(cm) + '</span></div>') +
    (rs ? '<button type="button" class="kpi kbtn" data-act="tab" data-v="rec" title="تفاصيل المبالغ المستلمة"><span class="l">المستلم من العميل</span><span class="v">' + money(rs.received) + ' <small>ر.ع</small></span><span class="s">' + (rs.value > 0 ? Math.round(rs.received / rs.value * 100) + '% من القيمة' : 'آخر مبلغ ' + fd(rs.last)) + (rs.due > 0.0005 ? ' · باقي من الفواتير ' + money(rs.due) : '') + '</span></button>' : '') +
    '<div class="kpi"><span class="l">نسبة الإنجاز</span><span class="v">' + Math.round(pr) + '%</span><span class="s">الوقت المنقضي ' + Math.round(timePct(p)) + '%</span></div>' +
    '<div class="kpi' + (dl < 0 && p.status === 'active' ? ' alert' : '') + '"><span class="l">موعد التسليم</span><span class="v">' + fd(p.end) + '</span><span class="s">' + (ended(p) ? 'المشروع مغلق' : dl < 0 ? 'متأخر ' + (-dl) + ' يوم' : 'باقي ' + dl + ' يوم') + ' · البداية ' + fd(p.start) + '</span></div></div>';
  const tabs = [['boq', 'بنود BOQ', p.boq.length], ['time', 'الجدول الزمني', planN(p)], ['req', 'طلبات المواد', reqs.length], ['ma', 'اعتمادات المواد', S.mas.filter(a => a.pid === p.id).length], ['pc', 'بيتي كاش', pcs.length], ['vo', 'Variation Orders', vos.length], ['docs', 'المستندات', S.docs.filter(x => x.pid === p.id).length + (p.cIdFile ? 1 : 0)]].concat(canSeeRec() ? [['rec', 'المبالغ المستلمة', S.cpay.filter(x => x.pid === p.id).length]] : []).concat(me.role === 'admin' ? [['log', 'السجل', '']] : []);
  const showTime = planN(p) || isAdmin() || canDates(p) || (ui.ted && ui.ted.pid === p.id);
  if (!showTime && ui.tab === 'time') ui.tab = 'boq';
  h += '<div class="card" style="padding-top:4px"><div class="tabs" role="tablist">' + tabs.filter(t => t[0] !== 'time' || showTime).map(([k, l, n]) => '<button role="tab" data-act="tab" data-v="' + k + '" class="' + (ui.tab === k ? 'on' : '') + '">' + l + '<span class="c num">' + n + '</span>' + (k === 'time' && planN(p) && p.sched.status !== 'approved' ? '<span class="dot-w" title="بانتظار الاعتماد"></span>' : '') + '</button>').join('') + '</div><div style="padding-top:14px">';
  if (ui.tab === 'boq') {
    if (canImportBoq(p)) h += '<div class="flag warn imp-boq"><span>لا يوجد BOQ لهذا المشروع بعد. ارفع ملف BOQ ويقرؤه النظام ويضيف كل البنود دفعة واحدة.</span> <a class="btn pri sm" href="#boq-import-' + p.id + '">استيراد BOQ من ملف</a></div>';
    if (canAddBoq() && p.status === 'active') h += '<div class="ch" style="margin-bottom:8px"><span class="muted small">يمكنك إضافة بند BOQ بنفسك، ويظهر في المشروع بعد الموافقة عليه.</span><span class="actions"><button class="btn pri" data-act="boqAdd" data-v="' + p.id + '">+ إضافة بند BOQ</button></span></div>';
    if (p.boqNew.length) h += '<div class="flag warn" style="display:block;margin-bottom:12px"><b>بنود مضافة بانتظار الموافقة</b> <span class="muted small">لا تُحتسب في قيمة المشروع ولا في الإنجاز حتى تتم الموافقة عليها.</span>' + boqNewTable(p.boqNew, false) + '</div>';
    if (!p.boq.length) h += '<div class="empty">لا توجد بنود BOQ معتمدة لهذا المشروع.</div>';
    else {
      const bf = ui.bdept && ui.bdept !== 'all' ? ui.bdept : null; const noDept = p.boq.filter(x => !x.dept).length;
      const usedD = Object.keys(DEPTS).filter(k => p.boq.some(x => x.dept === k));
      h += '<div class="ch" style="margin-bottom:8px"><div class="seg">' + [['all', 'كل الأقسام']].concat(usedD.map(k => [k, DEPTS[k]])).concat(noDept ? [['none', 'بدون قسم (' + noDept + ')']] : []).map(([k, l]) => '<button data-act="bdeptFilter" data-v="' + k + '" class="' + ((ui.bdept || 'all') === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
        (canPrice() && noDept ? '<button class="btn sm" data-act="boqClassify" data-v="' + p.id + '">وزّع ' + noDept + ' بند على الأقسام بالذكاء</button>' : '') + '</div>' +
        '<span class="muted small">' + (canProg ? '<span>حدّث نسبة الإنجاز لكل بند مباشرة من الجدول.</span>' : '<span>نسبة الإنجاز يحدّثها مهندس الموقع أو رئيس القسم.</span>') + (canPrice() ? ' <span>يمكنك تغيير القسم المسؤول عن أي بند، وتعديل رقم البند ووصفه من زر "تعديل".</span>' : '') + '</span>' +
        '<div class="tbl"><table><thead><tr><th>البند</th><th>الوصف</th><th>القسم</th><th class="n">الكمية</th>' + (cm$ ? '<th class="n">سعر الوحدة</th><th class="n">القيمة</th><th class="n">المصروف</th>' : '') + '<th>الإنجاز</th></tr></thead><tbody>';
      const match = x => !bf || (bf === 'none' ? !x.dept : x.dept === bf);
      p.sections.filter(([sc]) => !String(sc).includes('.')).forEach(([sc, sn]) => {
        const it = p.boq.filter(x => x.s === sc && match(x)); if (!it.length) return; let curSub = null; const st = it.reduce((a, x) => a + x.t, 0); const ss = it.reduce((a, x) => a + itemSpent(p, x.c), 0);
        h += '<tr class="sec"><td>' + esc(sc) + '</td><td>' + esc(sn || 'قسم ' + sc) + (canPrice() ? ' <button class="linkbtn small" data-act="secRename" data-p="' + p.id + '" data-v="' + esc(sc) + '" title="تعديل اسم القسم">✎</button> <button class="linkbtn small" data-act="subAdd" data-p="' + p.id + '" data-v="' + esc(sc) + '">+ قسم فرعي</button>' + (/^\d+$/.test(sc) ? ' <button class="linkbtn small" data-act="secMove" data-p="' + p.id + '" data-v="' + esc(sc) + '">↕ نقل القسم</button>' : '') : '') + '</td><td></td><td></td>' + (cm$ ? '<td></td><td class="n">' + money3(st) + '</td><td class="n">' + money3(ss) + '</td>' : '') + '<td><div class="barrow">' + bar(secProgress(p, sc)) + '<span>' + Math.round(secProgress(p, sc)) + '%</span></div></td></tr>';
        it.forEach(x => {
          // Sub-sections (5.1, 5.2 …): a header row before the first item whose number starts with that code.
          const seg = String(x.c || '').split('.'), sk = seg.length >= 3 ? seg[0] + '.' + seg[1] : null, sub = sk && p.sections.find(z => z[0] === sk);
          if (sub && sk !== curSub) { const si = it.filter(y => String(y.c || '').startsWith(sk + '.'));
            h += '<tr class="subsec"><td class="num">' + esc(sk) + '</td><td>' + esc(sub[1] || '') + (canPrice() ? ' <button class="linkbtn small" data-act="secRename" data-p="' + p.id + '" data-v="' + esc(sk) + '" title="تعديل اسم القسم الفرعي">✎</button>' : '') + '</td><td></td><td></td>' + (cm$ ? '<td></td><td class="n">' + money3(si.reduce((a, y) => a + y.t, 0)) + '</td><td class="n">' + money3(si.reduce((a, y) => a + itemSpent(p, y.c), 0)) + '</td>' : '') + '<td></td></tr>'; }
          curSub = sub ? sk : null;
          const isp = itemSpent(p, x.c);
          h += '<tr><td class="num small">' + esc(x.c) + '</td><td>' + esc(x.d) + (x.dr ? ' <span class="pill p-warn">بانتظار موافقة الإزالة</span>' : '') + (canPrice() || me.role === 'qs' ? ' <button class="it-ed" type="button" data-act="itemEdit" data-p="' + p.id + '" data-v="' + x.id + '" title="تعديل البند" aria-label="تعديل البند ' + esc(x.c) + '">' + ico('edit') + '<span>تعديل</span></button>' : '') + '</td><td>' + (canPrice() ? deptSel(x.dept, 'class="dsel" data-bdept="' + x.id + '" aria-label="قسم البند ' + esc(x.c) + '"') : (x.dept ? '<span class="tag">' + DEPTS[x.dept] + '</span>' : '<span class="muted">—</span>')) + '</td><td class="n">' + x.q + ' ' + esc(x.u) + '</td>' + (cm$ ? '<td class="n">' + money3(x.r) + '</td><td class="n">' + money3(x.t) + '</td><td class="n"' + (isp > x.t ? ' style="color:var(--bad)" title="تجاوز قيمة البند"' : '') + '>' + money3(isp) + '</td>' : '') + '<td style="min-width:150px"><div class="barrow">' + bar(x.p, x.p >= 100 ? 'ok' : '') + (canProg && myItem(x) ? '<input class="prog-in num" type="number" min="0" max="100" value="' + x.p + '" data-prog="' + x.id + '" aria-label="نسبة إنجاز البند ' + esc(x.c) + '">' : '<span>' + x.p + '%</span>') + '</div></td></tr>';
        });
      });
      if (!cm$) h += '</tbody></table></div>';
      else if (bf) { const fl = p.boq.filter(match); h += '<tr class="sec"><td></td><td>إجمالي ' + (bf === 'none' ? 'البنود بدون قسم' : 'بنود ' + DEPTS[bf]) + '</td><td></td><td></td><td></td><td class="n">' + money3(fl.reduce((a, x) => a + x.t, 0)) + '</td><td class="n">' + money3(fl.reduce((a, x) => a + itemSpent(p, x.c), 0)) + '</td><td></td></tr></tbody></table></div>'; }
      else {
        h += '<tr class="sec"><td></td><td>الإجمالي بدون الضريبة</td><td></td><td></td><td></td><td class="n">' + money3(c) + '</td><td class="n">' + money3(p.boq.reduce((a, x) => a + itemSpent(p, x.c), 0)) + '</td><td></td></tr>';
        h += '<tr><td></td><td class="muted">ضريبة القيمة المضافة ' + p.vat + '%</td><td></td><td></td><td></td><td class="n muted">' + money3(c * p.vat / 100) + '</td><td></td><td></td></tr><tr><td></td><td><b>الإجمالي الكلي</b></td><td></td><td></td><td></td><td class="n"><b>' + money3(c * (1 + p.vat / 100)) + '</b></td><td></td><td></td></tr></tbody></table></div>';
      }
    }
  } else if (ui.tab === 'time') h += timeTab(p);
  else if (ui.tab === 'req') h += reqTable(reqs, false);
  else if (ui.tab === 'ma') { const l = S.mas.filter(a => a.pid === p.id).slice().reverse();
    h += '<div class="ch" style="margin-bottom:8px"><span class="muted small">موافقة العميل على المواد قبل الشراء، مربوطة ببند BOQ أو خارج BOQ مع السبب.</span><span class="actions"><button class="btn pri" data-act="newMa" data-v="' + p.id + '">+ اعتماد مادة جديد</button></span></div>' +
      (l.length ? maTable(l, false) : '<div class="empty">لا توجد اعتمادات مواد لهذا المشروع بعد.</div>'); }
  else if (ui.tab === 'pc') h += pettyTable(pcs, false);
  else if (ui.tab === 'vo') h += voTab(p, vos) + (vos.length ? voTable(vos, false) : '<div class="empty">لا توجد Variation Orders لهذا المشروع.</div>') + '<p class="muted small">العمل الإضافي (خارج العقد) يحتاج مرفق موافقة الوزارة أو العميل، وبعدها ينعتمد ويُضاف لقيمة المشروع وميزانيته.</p>';
  else if (ui.tab === 'docs') h += docsTab(p);
  else if (ui.tab === 'rec' && canSeeRec()) h += recTab(p);
  else if (ui.tab === 'log' && me.role === 'admin') {
    ui.plog = ui.plog || {};
    if (!ui.plog[p.id]) { ui.plog[p.id] = 'busy'; sb.from('audit_log').select('*').eq('project_id', p.id).order('at', { ascending: false }).limit(300).then(({ data }) => { ui.plog[p.id] = data || []; render(); }); }
    h += Array.isArray(ui.plog[p.id]) ? '<p class="muted small">كل ما جرى على هذا المشروع: البنود والطلبات والمصروفات النثرية وأوامر التغيير والمستندات. <a href="#log">السجل الكامل</a></p>' + logTable(ui.plog[p.id], false) : '<div class="empty">جاري التحميل…</div>';
  }
  h += '</div></div>';
  return h;
}
const atCell = a => a ? '<b>' + esc(whoNames(a.ppl)) + '</b><div class="muted">' + ago(a.since) + '</div>' : '<span class="muted">—</span>';
function reqTable(list, showProj) {
  if (!list.length) return '<div class="empty">لا توجد طلبات.</div>';
  return '<div class="tbl"><table class="dt" data-name="requests"><thead><tr><th>رقم الطلب</th>' + (showProj ? '<th>المشروع</th>' : '') + '<th>المواد</th><th>البند</th><th class="n">المبلغ</th><th>التاريخ</th><th>الحالة</th><th>لدى من الآن</th></tr></thead><tbody>' +
    list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(r => { const si = stageInfo(r), p = P(r.pid); return '<tr class="click" data-go="r-' + r.id + '"><td class="num small"><b>' + esc(r.no) + '</b></td>' + (showProj ? '<td>' + esc(pName(p)) + '</td>' : '') + '<td>' + esc(r.items[0] ? r.items[0].d : '') + (r.items.length > 1 ? ' <span class="muted small">+' + (r.items.length - 1) + '</span>' : '') + '</td><td class="num small">' + (r.boq ? esc(r.boq) : '<span style="color:var(--warn)">خارج BOQ</span>') + '</td><td class="n">' + (reqAmt(r) ? moneyReq(reqAmt(r)) : '<span class="muted">—</span>') + '</td><td class="small">' + fd(r.date) + '</td><td><span class="pill ' + si.c + '">' + si.l + '</span></td><td class="small">' + atCell(reqAt(r)) + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function pettyTable(list, showProj) {
  if (!list.length) return '<div class="empty">لا توجد طلبات بيتي كاش.</div>';
  const gm = can('pc.approve');
  return '<div class="tbl"><table class="dt" data-name="petty"><thead><tr><th>الرقم</th>' + (showProj ? '<th>المشروع</th>' : '') + '<th>التفاصيل</th><th class="n">المبلغ</th><th>مقدم الطلب</th><th>الحالة</th>' + (me.role === 'admin' ? '<th></th>' : '') + '</tr></thead><tbody>' +
    list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(c => '<tr><td class="num small"><b>' + esc(c.no) + '</b><div class="muted">' + fd(c.date) + '</div></td>' + (showProj ? '<td><a href="#p-' + c.pid + '">' + esc(pName(P(c.pid))) + '</a></td>' : '') + '<td>' + esc(c.d) + '<div class="muted small">' + (c.boq ? 'بند ' + esc(c.boq) : 'مصروف عام للمشروع') + ' ' + fileLink(c.file, 'مرفق الطلب') + '</div>' + (c.note ? '<div class="small">ملاحظة المدير: ' + esc(c.note) + '</div>' : '') + '</td><td class="n">' + (c.byId === me.id ? moneyRaw : money)(c.amt) + '</td><td class="small">' + esc(c.by) + '</td><td>' +
      (c.status === 'pending' ? (gm ? '<div class="actions"><button class="btn sm ok" data-act="pcOk" data-v="' + c.id + '">اعتماد</button><button class="btn sm bad" data-act="pcNo" data-v="' + c.id + '">رفض</button></div>' : '<span class="pill p-warn">بانتظار الموافقة</span>') : c.status === 'approved' ? (c.inv ? '<span class="pill p-ok">معتمد · الفاتورة مرفقة</span>' + fileLink(c.inv, 'الفاتورة') : c.byId === me.id || me.role === 'admin' ? '<span class="pill p-warn">معتمد · بانتظار الفاتورة</span><div class="actions" style="margin-top:6px"><button class="btn sm pri" data-act="pcInv" data-v="' + c.id + '">ارفق الفاتورة</button></div>' : '<span class="pill p-warn">معتمد · بانتظار فاتورة ' + esc(c.by) + '</span>') : '<span class="pill p-bad">مرفوض</span>') + '</td>' + (me.role === 'admin' ? '<td>' + '<button class="x" data-act="adminDel" data-t="petty_cash" data-v="' + c.id + '" data-l="' + esc('بيتي كاش ' + c.no) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
}
function vRequests() {
  const f = ui.reqFilter; const q = myQueue();
  let list = S.requests;
  if (f === 'mine') list = q.reqs; else if (f === 'open') list = list.filter(r => !['done', 'rejected'].includes(r.stage)); else if (f === 'done') list = list.filter(r => r.stage === 'done'); else if (f === 'me') list = list.filter(r => r.byId === me.id);
  return '<div class="head"><div class="t"><h1>طلبات المواد</h1><span class="muted">من الموقع حتى أمر الشراء</span></div><div class="actions"><button class="btn pri" data-act="newReq">+ طلب مواد جديد</button></div></div>' +
    '<div class="card"><div class="ch"><div class="seg">' + [['mine', 'بانتظار إجرائي (' + q.reqs.length + ')'], ['me', 'طلباتي'], ['open', 'قيد الإجراء'], ['done', 'صدر لها PO'], ['all', 'الكل']].map(([k, l]) => '<button data-act="reqFilter" data-v="' + k + '" class="' + (f === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div></div>' + reqTable(list, true) + '</div>' +
    '<div class="card"><h2>مسار الطلب</h2><div class="steps">' + STAGES.map((s, i) => '<div class="step"><span class="dot">' + (i + 1) + '</span>' + s.l + (s.perm ? '<span class="muted small">' + (stepOn(s.perm) || !['mr.head', 'mr.qs'].includes(s.perm) ? permWho(s.perm) : 'موقفة') + '</span>' : '') + '</div>').join('') + '</div></div>';
}
function rejStage(r) { const last = r.hist[r.hist.length - 1] || {}; return ({ head: 'dept', procurement: 'procurement', qs: 'qs', finance: 'finance', gm: 'gm', owner: 'gm' })[last.role] || 'dept'; }
function vRequest(id) {
  const r = R(id); if (!r) return '<div class="empty">الطلب غير موجود</div>';
  const p = P(r.pid), si = stageInfo(r), idx = STAGES.findIndex(s => s.k === r.stage);
  const rejIdx = r.stage === 'rejected' ? STAGES.findIndex(s => s.k === rejStage(r)) : -1;
  const bi = r.boq ? itemByCode(p, r.boq) : null;
  let h = '<div class="head"><div class="t"><span class="crumb"><a href="#requests">طلبات المواد</a> / ' + esc(r.no) + '</span><h1>طلب مواد ' + esc(r.no) + '</h1><div class="actions"><span class="pill ' + si.c + '">' + si.l + '</span><a class="tag" href="#p-' + p.id + '">' + esc(pName(p)) + '</a><span class="tag">' + DEPTS[r.dept] + '</span>' + (me.role === 'admin' ? '<button class="btn sm bad" data-act="adminDel" data-t="material_requests" data-v="' + r.id + '" data-l="' + esc('طلب المواد ' + r.no) + '">حذف الطلب</button>' : '') + '</div></div></div>';
  h += '<div class="card"><div class="steps">' + STAGES.map((s, i) => { let c = ''; if (r.stage === 'rejected') { c = i < rejIdx ? 'done' : i === rejIdx ? 'rej' : ''; } else if (r.stage === 'done' || i < idx) c = 'done'; else if (i === idx) c = 'cur'; const at = c === 'cur' ? reqAt(r) : null; return '<div class="step ' + c + '"><span class="dot">' + (c === 'done' ? '✓' : c === 'rej' ? '✕' : i + 1) + '</span>' + s.l + (at ? '<span class="small" style="color:var(--warn)">عند ' + esc(whoNames(at.ppl)) + ' · ' + ago(at.since) + '</span>' : '') + '</div>'; }).join('') + '</div>' + (reqAt(r) ? '<p class="small" style="margin:10px 0 0">📍 <span>الطلب الآن لدى</span> <b>' + esc(whoNames(reqAt(r).ppl)) + '</b> (' + esc(reqAt(r).step) + ')، ' + ago(reqAt(r).since) + '.</p>' : '') + '</div>';
  h += '<div class="grid2"><div style="display:flex;flex-direction:column;gap:18px;min-width:0">';
  h += actionPanel(r, p);
  const priced = r.items.some(it => it.pr != null), itot = r.items.reduce((a, it) => a + (it.pr || 0) * it.q, 0);
  if (!(r.stage === 'procurement' && canActOn(r))) h += '<div class="card"><h2>المواد المطلوبة</h2><div class="tbl"><table><thead><tr><th>#</th><th>الوصف</th><th class="n">الكمية</th><th>الوحدة</th>' + (priced ? '<th class="n">سعر الوحدة</th><th class="n">الإجمالي</th>' : '') + '</tr></thead><tbody>' + r.items.map((it, i) => '<tr><td class="num">' + (i + 1) + '</td><td>' + esc(it.d) + '</td><td class="n">' + it.q + '</td><td>' + esc(it.u) + '</td>' + (priced ? '<td class="n">' + (it.pr != null ? moneyReq(it.pr) : '—') + '</td><td class="n">' + (it.pr != null ? moneyReq(it.pr * it.q) : '—') + '</td>' : '') + '</tr>').join('') + (priced ? '<tr class="sec"><td></td><td>إجمالي المواد</td><td></td><td></td><td></td><td class="n">' + moneyReq(itot) + '</td></tr>' : '') + '</tbody></table></div>' + (r.note ? '<p class="muted small" style="margin:10px 0 0">ملاحظة: ' + esc(r.note) + '</p>' : '') + '</div>';
  if (r.quotes.length && !(r.stage === 'procurement' && canActOn(r))) h += '<div class="card"><h2>عروض الأسعار</h2>' + quotesTable(r, false) + '</div>';
  if (r.po) h += canMoney() || can('mr.price') || can('mr.po') ? poDoc(r, p) : '<div class="card"><h2>أمر الشراء</h2><p class="muted">صدر أمر الشراء رقم <b class="num">' + esc(r.po.no) + '</b> بتاريخ ' + fd(r.po.date) + '.</p></div>';
  h += '</div><div style="display:flex;flex-direction:column;gap:18px;min-width:0"><div class="card"><h2>تفاصيل الطلب</h2><dl class="dl"><dt>المشروع</dt><dd><a href="#p-' + p.id + '">' + esc(pName(p)) + '</a></dd><dt>بند BOQ</dt><dd>' + (bi ? esc(bi.c + ' ' + bi.d) : '<span style="color:var(--warn)">خارج BOQ</span>') + '</dd>' + '<dt>اعتماد العميل</dt><dd>' + (r.maId && S.mas.find(a => a.id === r.maId) ? (a => '<a href="#approvals">' + esc(a.no + ' · ' + a.t) + '</a> ' + fileLink(a.file, 'الموافقة'))(S.mas.find(a => a.id === r.maId)) : r.clientOk ? fileLink(r.clientOk, 'عرض موافقة العميل') : '<span class="muted">لا يحتاج</span>') + '</dd>' + '<dt>القسم</dt><dd>' + DEPTS[r.dept] + '</dd><dt>مقدم الطلب</dt><dd>' + esc(r.by) + '</dd><dt>تاريخ الطلب</dt><dd>' + fd(r.date) + '</dd><dt>مطلوب قبل</dt><dd>' + fd(r.need) + '</dd></dl></div>' +
    '<div class="card"><h2>سجل الإجراءات</h2><ul class="log">' + r.hist.map(x => '<li class="' + (/رفض/.test(x.a) ? 'r' : '') + '"><div><b>' + esc(x.a) + '</b><div class="muted small">' + esc(x.by) + ' · ' + ftime(x.t) + '</div>' + (x.note ? '<div class="small">' + esc(x.note) + '</div>' : '') + '</div></li>').join('') + '</ul></div></div></div>';
  return h;
}
function budgetCheck(r, p) {
  if (!canMoney()) return '';
  const amt = reqAmt(r); const b = r.boq ? itemByCode(p, r.boq) : null;
  const pb = budget(p), ps = spent(p), pc = committed(p, undefined, r.id); const premain = pb - ps - pc - amt;
  let h = '<div class="check">';
  if (b) {
    const is = itemSpent(p, b.c), ic = committed(p, b.c, r.id), rem = b.t - is - ic - amt;
    h += '<div class="flag ok">✓ الطلب ضمن بند BOQ رقم ' + esc(b.c) + ': ' + esc(b.d) + '</div>' +
      '<div class="row"><span>قيمة البند في BOQ</span><b class="num">' + money(b.t) + '</b></div>' +
      '<div class="row"><span>المصروف على البند</span><b class="num">' + money(is) + '</b></div>' +
      '<div class="row"><span>طلبات أخرى معتمدة قيد الشراء</span><b class="num">' + money(ic) + '</b></div>' +
      '<div class="row"><span>قيمة هذا الطلب</span><b class="num">' + money(amt) + '</b></div>' +
      '<div class="row"><span>المتبقي في البند بعد الطلب</span><b class="num" style="color:' + (rem < 0 ? 'var(--bad)' : 'var(--ok)') + '">' + money(rem) + '</b></div>';
    if (rem < 0) h += '<div class="flag bad">الطلب يتجاوز قيمة البند ب ' + money(-rem) + ' ر.ع</div>';
  } else h += '<div class="flag warn">الطلب غير مرتبط ببند في BOQ. إذا كان عملاً خارج العقد، يُسجّل كعمل إضافي مع موافقة العميل.</div>';
  h += '<div class="row"><span>ميزانية المشروع / المتبقي بعد الطلب</span><b class="num">' + money(pb) + ' / <span style="color:' + (premain < 0 ? 'var(--bad)' : 'inherit') + '">' + money(premain) + '</span></b></div></div>';
  return h;
}
function quotesTable(r, edit) {
  if (!r.quotes.length) return '<div class="empty">لم تُسجّل عروض أسعار بعد.</div>';
  return '<div class="tbl"><table><thead><tr>' + (edit ? '<th>اختيار</th>' : '') + '<th>المورّد</th><th class="n">المبلغ</th><th>الدفع</th><th class="n">مدة التوريد</th><th>الكوتيشن</th>' + (edit ? '<th></th>' : '') + '</tr></thead><tbody>' + r.quotes.map(q => '<tr' + (q.sel && !edit ? ' style="font-weight:600"' : '') + '>' + (edit ? '<td><input type="radio" name="qsel" data-act="qsel" data-v="' + q.id + '" data-r="' + r.id + '" ' + (q.sel ? 'checked' : '') + ' style="width:auto" aria-label="اختيار ' + esc(q.sup) + '"></td>' : '') + '<td>' + esc(q.sup) + (q.sel && !edit ? ' <span class="pill p-ok">المختار</span>' : '') + '</td><td class="n">' + moneyReq(q.amt) + '</td><td>' + TERMS[q.terms] + '</td><td class="n">' + q.days + ' يوم</td><td>' + (q.file ? fileLink(q.file, 'الكوتيشن') : (edit ? '<button class="btn sm" data-act="qfile" data-v="' + q.id + '">ارفق الكوتيشن</button>' : '<span style="color:var(--bad)" class="small">بدون ملف</span>')) + '</td>' + (edit ? '<td><button class="x" data-act="qdel" data-v="' + q.id + '" data-r="' + r.id + '" aria-label="حذف">×</button></td>' : '') + '</tr>').join('') + '</tbody></table></div>';
}
const clName = k => ({ dept: 'رئيس القسم', procurement: 'المشتريات', qs: 'مهندس الكميات (QS)' })[k] || '';
const askerName = r => r.clarifyBy === 'qs' ? 'مهندس الكميات (QS)' : 'المدير العام';
function clarifyNote(r) {
  if (!r.clarify) return '';
  const x = r.hist.slice().reverse().find(h => /طلب (المدير العام|صاحب الشركة) توضيح|أرجع مهندس الكميات/.test(h.a)) || {};
  return '<div class="flag warn"><b>' + askerName(r) + ' يطلب توضيح من ' + clName(r.clarify) + ':</b> ' + esc(x.note || '') + '</div>';
}
function answerPanel(r) {
  return '<div class="panel"><h2>رد على استيضاح ' + askerName(r) + '</h2><span class="small">اكتب التوضيح المطلوب. بعد الإرسال يعود الطلب مباشرة إلى ' + askerName(r) + '.</span><label class="fld"><span>التوضيح (إلزامي)</span><textarea id="actnote" required></textarea></label><div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '">إرسال التوضيح</button><button class="btn bad" data-act="reject" data-v="' + r.id + '">رفض</button></div></div>';
}
function actionPanel(r, p) {
  const st = STAGES.find(s => s.k === r.stage);
  if (r.stage === 'done') return '<div class="flag ok">تم إصدار أمر الشراء ' + esc(r.po.no) + ' وإرساله للمورّد.</div>';
  if (r.stage === 'rejected') { const l = r.hist[r.hist.length - 1] || {}; return '<div class="flag bad">رُفض الطلب: ' + esc(l.note || l.a) + '</div>'; }
  const cl = clarifyNote(r);
  if (!canActOn(r)) return cl + '<div class="panel wait"><b>بانتظار ' + (st.perm ? permWho(st.perm) : ROLES[st.role]) + (st.k === 'dept' ? ' ' + DEPTS[r.dept] : '') + '</b><span class="muted small">' + st.l + '</span>' + (['finance', 'qs', 'gm'].includes(r.stage) ? budgetCheck(r, p) : '') + '</div>';
  const noteF = '<label class="fld"><span>ملاحظة (اختياري، وإلزامية عند الرفض)</span><textarea id="actnote" placeholder="سبب الرفض أو أي توجيه"></textarea></label>';
  const btns = (ok) => '<div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '">' + ok + '</button><button class="btn bad" data-act="reject" data-v="' + r.id + '">' + (r.stage === 'procurement' ? 'إلغاء الطلب' : 'رفض') + '</button></div>';
  if (r.stage === 'dept' && r.clarify) return cl + answerPanel(r);
  if (r.stage === 'dept') return '<div class="panel"><h2>موافقة رئيس القسم</h2><span class="small">راجع المواد والكميات. بعد موافقتك ينتقل الطلب إلى الخطوة التالية.</span>' + noteF + btns('موافقة وإرسال') + '</div>';
  if (r.stage === 'procurement') return cl + '<div class="panel"><h2>تسعير المواد وإرفاق الكوتيشن</h2><span class="small">اكتب اسم كل مادة كما ستُشترى بالضبط وسعر الوحدة، ثم سجّل عرض المورّد وأرفق ملف عرض السعر.</span>' +
    '<div class="tbl"><table><thead><tr><th>المادة (الاسم الدقيق)</th><th class="n">الكمية</th><th>الوحدة</th><th class="n">سعر الوحدة (ر.ع)</th></tr></thead><tbody>' + r.items.map(it => '<tr><td><input class="ri" data-ri="' + it.id + '" data-k="d" value="' + esc(it.d) + '" aria-label="اسم المادة"></td><td class="n">' + it.q + '</td><td>' + esc(it.u) + '</td><td><input class="ri num" type="number" min="0" step="0.001" data-ri="' + it.id + '" data-k="price" value="' + (it.pr != null ? it.pr : '') + '" aria-label="سعر الوحدة"></td></tr>').join('') + '</tbody></table></div>' +
    '<div class="actions" style="margin:8px 0 14px"><button class="btn" data-act="reqItemsSave" data-v="' + r.id + '">حفظ المواد والأسعار</button>' + (r.items.every(it => it.pr != null) ? '<span class="muted small">إجمالي المواد ' + moneyReq(r.items.reduce((a, it) => a + it.pr * it.q, 0)) + ' ر.ع</span>' : '<span class="muted small" style="color:var(--warn)">باقي مواد بدون سعر</span>') + '</div>' +
    '<h2>عرض المورّد</h2>' + quotesTable(r, true) +
    '<form class="f" data-form="quote" data-v="' + r.id + '"><div class="fr"><label class="fld"><span>المورّد (من قائمة الموردين)</span><select id="q-sup" required>' + supOptions() + '</select><a href="#suppliers" class="small">+ تسجيل مورّد جديد</a></label><label class="fld"><span>المبلغ (ر.ع)</span><input id="q-amt" type="number" min="0" step="0.001" required></label></div><div class="fr"><label class="fld"><span>طريقة الدفع</span><select id="q-terms"><option value="credit30">آجل 30 يوم (كردت)</option><option value="advance">دفعة مقدّمة</option></select></label><label class="fld"><span>مدة التوريد (يوم)</span><input id="q-days" type="number" min="0" value="3"></label></div><label class="fld"><span>ملف الكوتيشن من المورّد (PDF أو صورة، إلزامي)</span><input id="q-f" type="file" accept="image/*,.pdf" required></label><div><button class="btn" type="submit">+ إضافة العرض</button></div></form>' +
    (r.clarify ? '<label class="fld"><span>التوضيح ل' + askerName(r) + ' (إلزامي)</span><textarea id="actnote" required></textarea></label>' : noteF) + '<div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '" ' + (selQuote(r) && selQuote(r).file && selQuote(r).supId && r.items.every(it => it.pr != null) ? '' : 'disabled title="اكتب الأسعار واختر عرض مورّد مسجل وارفق الكوتيشن أولاً"') + '>' + (r.clarify ? 'إرسال التوضيح ل' + askerName(r) : 'إرسال للموافقة') + '</button><button class="btn bad" data-act="reject" data-v="' + r.id + '">إلغاء الطلب</button></div></div>';
  if (r.stage === 'qs' && r.clarify) return cl + answerPanel(r);
  if (r.stage === 'qs') { const q = selQuote(r) || {}; const sp = SUP(q.supId); return '<div class="panel"><h2>مراجعة مهندس الكميات (QS)</h2><span class="small">راجع المواد والكميات والأسعار مقابل بند BOQ وميزانية المشروع وعرض السعر. بعد موافقتك يُرسل للاعتماد النهائي.</span><div class="check"><div class="row"><span>المورّد</span><b>' + esc(q.sup || '—') + (sp ? ' · سجل ' + esc(sp.cr) : '') + '</b></div><div class="row"><span>المبلغ</span><b class="num">' + moneyReq(q.amt || 0) + ' ر.ع</b></div><div class="row"><span>الكوتيشن</span><b>' + (q.file ? fileLink(q.file, 'عرض الكوتيشن') : '—') + '</b></div></div>' + budgetCheck(r, p) + noteF + '<div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '">موافقة وإرسال</button><button class="btn" data-act="clarify" data-v="' + r.id + '">إرجاع للتوضيح</button><button class="btn bad" data-act="reject" data-v="' + r.id + '">رفض</button></div></div>'; }
  if (r.stage === 'gm') { const q = selQuote(r); return '<div class="panel"><h2>الاعتماد النهائي للشراء</h2><div class="check"><div class="row"><span>المورّد</span><b>' + esc(q.sup) + '</b></div><div class="row"><span>المبلغ</span><b class="num">' + moneyReq(q.amt) + ' ر.ع</b></div><div class="row"><span>الدفع</span><b>' + TERMS[q.terms] + '</b></div><div class="row"><span>الكوتيشن</span><b>' + (q.file ? fileLink(q.file, 'عرض الكوتيشن') : '—') + '</b></div></div>' + budgetCheck(r, p) + noteF + '<div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '">اعتماد الشراء</button><button class="btn" data-act="clarify" data-v="' + r.id + '">طلب توضيح</button><button class="btn bad" data-act="reject" data-v="' + r.id + '">رفض</button></div></div>'; }
  if (r.stage === 'po') { const q = selQuote(r); return '<div class="panel"><h2>إصدار أمر الشراء</h2><span class="small">تم اعتماد الشراء. أصدر أمر الشراء للمورّد <b>' + esc(q.sup) + '</b> بمبلغ <b class="num">' + moneyReq(q.amt) + '</b> ر.ع (' + TERMS[q.terms] + ').</span><div class="actions"><button class="btn ok" data-act="approve" data-v="' + r.id + '">إصدار PO وإرساله للمورّد</button></div></div>'; }
  return '';
}
function poDoc(r, p) {
  const q = selQuote(r); if (!q) return '';
  const due = (() => { const d = D(r.po.date); if (q.terms === 'credit30') d.setDate(d.getDate() + 30); return iso(d); })();
  const step = re => r.hist.slice().reverse().find(h => re.test(h.a));
  const sig = (l, x) => '<div><span class="muted small">' + l + '</span><b>' + esc((x && x.by) || '—') + '</b><span class="small muted">' + (x && x.t ? fd(x.t) : '') + '</span></div>';
  const head = step(/^وافق رئيس القسم/), proc = step(/سعّر المواد|حدد المواد/), qs = step(/^راجع مهندس الكميات/), sp = SUP(q.supId), gm = step(/^اعتمد (المدير العام|صاحب الشركة)/), iss = step(/^أصدر أمر الشراء/);
  const priced = r.items.every(it => it.pr != null), tot = r.items.reduce((a, it) => a + (it.pr || 0) * it.q, 0);
  return '<div class="po"><div class="top"><div><h2>أمر شراء</h2><span class="num">' + esc(r.po.no) + '</span><div class="muted small">التاريخ ' + fd(r.po.date) + '</div></div><div class="po-logo">' + BRAND + '</div></div>' +
    '<dl class="dl"><dt>المورّد</dt><dd>' + esc(q.sup) + (sp ? '<div class="small muted">سجل تجاري ' + esc(sp.cr) + ' · ' + esc(sp.phone) + (sp.email ? ' · ' + esc(sp.email) : '') + '</div>' + (sp.bank || sp.iban ? '<div class="small muted">' + esc([sp.bank, sp.accName, sp.acc, sp.iban].filter(Boolean).join(' · ')) + '</div>' : '') : '') + '</dd><dt>المشروع</dt><dd>' + esc(pName(p)) + '</dd><dt>موقع التوريد</dt><dd>' + esc(locText(p) || '—') + '</dd><dt>مرجع الطلب</dt><dd>' + esc(r.no) + ' · قسم ' + DEPTS[r.dept] + (r.boq ? ' · بند BOQ ' + esc(r.boq) : '') + '</dd><dt>شروط الدفع</dt><dd>' + TERMS[q.terms] + (q.terms === 'credit30' ? ' · تاريخ الاستحقاق ' + fd(due) : ' · يُدفع قبل التوريد') + '</dd><dt>مدة التوريد</dt><dd>' + q.days + ' يوم</dd></dl>' +
    '<div class="tbl"><table><thead><tr><th>#</th><th>الوصف</th><th class="n">الكمية</th>' + (priced ? '<th class="n">سعر الوحدة</th><th class="n">الإجمالي</th>' : '') + '</tr></thead><tbody>' + r.items.map((it, i) => '<tr><td class="num">' + (i + 1) + '</td><td>' + esc(it.d) + '</td><td class="n">' + it.q + '</td>' + (priced ? '<td class="n">' + moneyReq(it.pr) + '</td><td class="n">' + moneyReq(it.pr * it.q) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' +
    '<div class="ch"><span class="noprint">' + (q.file ? fileLink(q.file, 'كوتيشن المورّد') : '') + '</span><b class="num">الإجمالي ' + moneyReq(priced ? tot : q.amt) + ' ر.ع</b></div>' +
    '<div class="po-sign">' + sig('طلب المواد', { by: r.by, t: r.date }) + (head ? sig('موافقة رئيس القسم', head) : '') + sig('التسعير والكوتيشن (المشتريات)', proc) + (qs ? sig('مراجعة مهندس الكميات (QS)', qs) : '') + sig('اعتماد الشراء', gm) + sig('أصدر أمر الشراء', iss) + '</div>' +
    '<div class="noprint"><button class="btn sm" data-act="printPO">🖨 طباعة أمر الشراء</button></div></div>';
}
function vSuppliers() {
  if (!canSeeSup()) return '<div class="empty">قائمة الموردين للمشتريات والإدارة.</div>';
  const qy = (ui.supQ || '').trim().toLowerCase(), list = S.suppliers.filter(x => !qy || (x.name + ' ' + x.cr + ' ' + (x.act || '')).toLowerCase().includes(qy));
  let h = '<div class="head"><div class="t"><h1>الموردين</h1><span class="muted">الموردون المسجلون في الشركة. تختار المشتريات المورّد من هذه القائمة فقط.</span></div><div class="actions">' + (canEditSup() ? '<button class="btn pri" data-act="supNew">+ تسجيل مورّد</button>' : '') + '</div></div>';
  h += '<div class="card"><div class="ch" style="margin-bottom:8px"><input id="sup-q" placeholder="بحث بالاسم أو السجل التجاري أو النشاط" value="' + esc(ui.supQ || '') + '" style="max-width:360px"><span class="muted small">' + S.suppliers.filter(x => x.active).length + ' مورّد فعّال</span></div>' +
    (list.length ? '<div class="tbl"><table class="dt" data-name="suppliers"><thead><tr><th>المورّد</th><th>السجل التجاري</th><th>التواصل</th><th>البيانات البنكية</th><th>الحالة</th>' + (canEditSup() ? '<th></th>' : '') + '</tr></thead><tbody>' + list.map(x => '<tr><td><b>' + esc(x.name) + '</b>' + (x.act ? '<div class="small muted">' + esc(x.act) + '</div>' : '') + '</td><td class="num">' + esc(x.cr) + '<div>' + fileLink(x.crPath, 'نسخة السجل') + '</div></td><td class="small">' + esc(x.contact || '') + '<div dir="ltr" style="text-align:end">' + esc(x.phone) + '</div>' + (x.email ? '<div dir="ltr" style="text-align:end">' + esc(x.email) + '</div>' : '') + '</td><td class="small">' + (x.bank || x.iban || x.acc ? esc(x.bank || '') + (x.accName ? '<div>' + esc(x.accName) + '</div>' : '') + (x.acc ? '<div class="num">' + esc(x.acc) + '</div>' : '') + (x.iban ? '<div class="num" dir="ltr" style="text-align:end">' + esc(x.iban) + '</div>' : '') : '<span style="color:var(--warn)">ناقصة</span>') + '</td><td>' + (x.active ? '<span class="pill p-ok">فعّال</span>' : '<span class="pill p-idle">موقوف</span>') + '</td>' + (canEditSup() ? '<td><div class="actions"><button class="btn sm" data-act="supEdit" data-v="' + x.id + '">تعديل</button>' + (me.role === 'admin' ? '<button class="x" data-act="adminDel" data-t="suppliers" data-v="' + x.id + '" data-l="' + esc('المورّد ' + x.name) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' : '') + '</div></td>' : '') + '</tr>').join('') + '</tbody></table></div>' : '<div class="empty">' + (S.suppliers.length ? 'لا توجد نتائج.' : 'لا يوجد موردون مسجلون بعد.') + '</div>') + '</div>';
  return h;
}
function supForm(id) {
  const x = id ? SUP(id) : {}; const f = (k, l, v, o) => '<label class="fld"><span>' + l + '</span><input id="sp-' + k + '" value="' + esc(v || '') + '"' + (o || '') + '></label>';
  modal(id ? 'تعديل بيانات المورّد' : 'تسجيل مورّد جديد', '<form class="f" data-form="sup" data-v="' + (id || '') + '">' +
    '<div class="fr">' + f('n', 'اسم المورّد (الشركة)', x.name, ' required') + f('a', 'النشاط / المواد التي يوفرها', x.act) + '</div>' +
    '<div class="fr">' + f('cr', 'رقم السجل التجاري', x.cr, ' required dir="ltr"') + '<label class="fld"><span>نسخة السجل التجاري' + (id ? ' (اختياري، لاستبدال النسخة)' : ' (إلزامي)') + '</span><input id="sp-crf" type="file" accept="image/*,.pdf"' + (id ? '' : ' required') + '></label></div>' +
    '<b class="small">التواصل</b><div class="fr">' + f('c', 'اسم الشخص المسؤول', x.contact) + f('ph', 'رقم الهاتف', x.phone, ' required dir="ltr"') + '</div><div class="fr">' + f('e', 'البريد الإلكتروني', x.email, ' type="email" dir="ltr"') + f('ad', 'العنوان', x.addr) + '</div>' +
    '<b class="small">البيانات البنكية</b><div class="fr">' + f('b', 'اسم البنك', x.bank) + f('an', 'اسم صاحب الحساب', x.accName) + '</div><div class="fr">' + f('ac', 'رقم الحساب', x.acc, ' dir="ltr"') + f('ib', 'IBAN', x.iban, ' dir="ltr"') + '</div>' +
    f('no', 'ملاحظات', x.notes) + (id ? '<label class="fld" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="sp-act" style="width:auto"' + (x.active ? ' checked' : '') + '><span>المورّد فعّال (يظهر للمشتريات)</span></label>' : '') +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>', 'wide');
}
function vPetty() {
  const pend = S.petty.filter(c => c.status === 'pending'), tot = S.petty.filter(c => c.status === 'approved').reduce((a, c) => a + c.amt, 0);
  return '<div class="head"><div class="t"><h1>بيتي كاش</h1><span class="muted">مصروفات سريعة تحتاج موافقة وتُحسب على المشروع</span></div><div class="actions"><button class="btn pri" data-act="newPetty">+ طلب بيتي كاش</button></div></div>' +
    '<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kpi"><span class="l">بانتظار الاعتماد</span><span class="v">' + pend.length + '</span><span class="s num">' + money(pend.reduce((a, c) => a + c.amt, 0)) + ' ر.ع</span></div><div class="kpi"><span class="l">إجمالي المعتمد</span><span class="v">' + money(tot) + ' <small>ر.ع</small></span><span class="s">محسوب ضمن مصروفات المشاريع</span></div></div>' +
    '<div class="card">' + pettyTable(S.petty, true) + '</div>';
}
// Accountant view: every expense per project with its attachments (petty cash, purchase orders, approved extra works).
function vExpenses() {
  if (!canFinance()) return '<div class="empty">صفحة المصروفات للمحاسب والإدارة.</div>';
  const pid = ui.expP || '', inP = x => !pid || x.pid === pid;
  const pcs = S.petty.filter(c => inP(c) && c.status === 'approved'), reqs = S.requests.filter(r => inP(r) && r.po), vos = S.variations.filter(v => inP(v) && v.gm === 'approved');
  const sumPc = pcs.reduce((a, c) => a + c.amt, 0), sumPo = reqs.reduce((a, r) => a + reqAmt(r), 0), noInv = pcs.filter(c => !c.inv);
  let h = '<div class="head"><div class="t"><h1>المصروفات</h1><span class="muted">كل مصروفات المشاريع ومرفقاتها</span></div><div class="actions"><select id="exp-p" aria-label="المشروع"><option value="">كل المشاريع</option>' + S.projects.map(p => '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(pName(p)) + '</option>').join('') + '</select></div></div>';
  h += '<div class="kpis"><div class="kpi"><span class="l">أوامر الشراء</span><span class="v">' + money(sumPo) + ' <small>ر.ع</small></span><span class="s">' + reqs.length + ' أمر شراء</span></div>' +
    '<div class="kpi"><span class="l">بيتي كاش معتمد</span><span class="v">' + money(sumPc) + ' <small>ر.ع</small></span><span class="s">' + pcs.length + ' طلب</span></div>' +
    '<div class="kpi' + (noInv.length ? ' alert' : '') + '"><span class="l">بيتي كاش بدون فاتورة</span><span class="v">' + noInv.length + '</span><span class="s">' + money(noInv.reduce((a, c) => a + c.amt, 0)) + ' ر.ع</span></div>' +
    '<div class="kpi"><span class="l">إجمالي المصروف</span><span class="v">' + money(sumPo + sumPc) + ' <small>ر.ع</small></span><span class="s">&nbsp;</span></div></div>';
  h += '<div class="card"><h2>بيتي كاش</h2>' + pettyTable(pcs, !pid) + '</div>';
  h += '<div class="card"><h2>أوامر الشراء</h2>' + (reqs.length ? '<div class="tbl"><table class="dt" data-name="po"><thead><tr><th>أمر الشراء</th>' + (pid ? '' : '<th>المشروع</th>') + '<th>المواد والأسعار</th><th>المورّد</th><th class="n">المبلغ</th></tr></thead><tbody>' +
    reqs.slice().sort((a, b) => String(b.po.date).localeCompare(String(a.po.date))).map(r => { const q = selQuote(r); return '<tr class="click" data-go="r-' + r.id + '"><td class="num small"><b>' + esc(r.po.no) + '</b><div class="muted">' + fd(r.po.date) + ' · طلب ' + esc(r.no) + '</div></td>' + (pid ? '' : '<td>' + esc(pName(P(r.pid))) + '</td>') + '<td class="small">' + r.items.map(i => esc(i.d) + ' · ' + i.q + ' ' + esc(i.u) + (i.pr != null ? ' × ' + money(i.pr) : '')).join('<br>') + '</td><td class="small">' + (q ? esc(q.sup) : '—') + '</td><td class="n">' + money(reqAmt(r)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">لا توجد أوامر شراء.</div>') + '</div>';
  h += '<div class="card"><h2>Variation Orders المعتمدة (منفصلة عن قيمة العقد)</h2>' + (vos.length ? voTable(vos, !pid) : '<div class="empty">لا توجد أعمال إضافية معتمدة.</div>') + '</div>';
  return h;
}
// Variation Orders stay separate from the contract: the original BOQ value and the VO totals are shown side by side, never added.
function voTab(p, vos) {
  const v = voStats(p), c = contract(p);
  return '<div class="ch" style="margin-bottom:10px"><span class="muted small">التغييرات والأعمال الإضافية على المشروع مع قيمتها. تُعرض منفصلة ولا تنضاف لقيمة العقد الأصلية.</span>' + (p.approval === 'approved' && !ended(p) ? '<div class="actions"><button class="btn pri" data-act="newVO" data-p="' + p.id + '">+ Variation Order</button></div>' : '') + '</div>' +
    (!canMoney() ? '' : '<div class="kpis vo4"><div class="kpi"><span class="l">قيمة العقد الأصلية</span><span class="v">' + money(c) + ' <small>ر.ع</small></span><span class="s">بدون تعديل</span></div>' +
    '<div class="kpi vo"><span class="l">إجمالي VO المعتمدة</span><span class="v">' + money(v.ok) + ' <small>ر.ع</small></span><span class="s">' + v.nOk + ' أمر تغيير' + (c ? ' · ' + (v.ok / c * 100).toFixed(1) + '% من العقد' : '') + '</span></div>' +
    '<div class="kpi"><span class="l">بانتظار الاعتماد</span><span class="v">' + money(v.wait) + ' <small>ر.ع</small></span><span class="s">' + v.nWait + ' أمر</span></div>' +
    '<div class="kpi"><span class="l">المرفوضة</span><span class="v">' + money(v.no) + ' <small>ر.ع</small></span><span class="s">' + (v.n - v.nOk - v.nWait) + ' أمر</span></div></div>');
}
function voTable(list, showProj) {
  return '<div class="tbl"><table class="dt" data-name="vo"><thead><tr><th>الرقم</th><th>العمل الإضافي</th>' + (showProj ? '<th>المشروع</th>' : '') + '<th class="n">القيمة</th><th>موافقة الوزارة / العميل</th><th>الاعتماد</th><th>التاريخ</th>' + (me.role === 'admin' ? '<th></th>' : '') + '</tr></thead><tbody>' +
    list.map(v => { const p = P(v.pid);
      return '<tr><td class="num small">' + esc(v.no) + '</td><td><b>' + esc(v.title) + '</b><div class="muted small">' + esc(v.d) + '</div><div class="muted small">طلبه ' + esc(v.by) + '</div></td>' + (showProj ? '<td class="small"><a href="#p-' + v.pid + '">' + esc(pName(p)) + '</a></td>' : '') + '<td class="n">' + ((v.byId === me.id ? moneyRaw : money))(v.amt) + '</td>' +
        '<td class="small">' + (v.file ? fileLink(v.file, 'عرض الموافقة') : ((v.byId === me.id || isAdmin()) ? '<button class="btn sm" data-act="voApprove" data-v="' + v.id + '">إرفاق الموافقة</button>' : '<span class="pill p-warn">لم تُرفق</span>')) + '</td>' +
        '<td>' + (v.gm === 'approved' ? '<span class="pill p-ok">معتمد' + (v.gmBy ? ' من ' + esc(nameOf(v.gmBy)) : '') + '</span>' : v.gm === 'rejected' ? '<span class="pill p-bad">مرفوض</span>' + (v.gmNote ? '<div class="muted small">' + esc(v.gmNote) + '</div>' : '') :
          (can('vo.approve') ? (v.file ? '<span class="actions"><button class="btn sm ok" data-act="voOk" data-v="' + v.id + '">اعتماد</button><button class="btn sm bad" data-act="voNo" data-v="' + v.id + '">رفض</button></span>' : '<span class="muted small">بانتظار إرفاق الموافقة</span>') : '<span class="pill p-warn">بانتظار الموافقة</span>')) + '</td>' +
        '<td class="small">' + fd(v.date) + '</td>' + (me.role === 'admin' ? '<td>' + '<button class="x" data-act="adminDel" data-t="variations" data-v="' + v.id + '" data-l="' + esc('Variation Order ' + v.no) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>';
}
function recKpis(t) {
  return '<div class="kpis"><div class="kpi"><span class="l">قيمة العقد + VO المعتمدة</span><span class="v">' + money(t.value) + ' <small>ر.ع</small></span><span class="s">بدون الضريبة</span></div>' +
    '<div class="kpi"><span class="l">الفواتير المسلمة للعميل</span><span class="v">' + money(t.invoiced) + ' <small>ر.ع</small></span><span class="s">' + (t.value ? Math.round(t.invoiced / t.value * 100) : 0) + '% من القيمة</span></div>' +
    '<div class="kpi"><span class="l">المبالغ المستلمة</span><span class="v" style="color:var(--ok)">' + money(t.received) + ' <small>ر.ع</small></span><span class="s">' + (t.last ? 'آخر مبلغ ' + fd(t.last) : 'لم يصل شيء بعد') + '</span></div>' +
    '<div class="kpi' + (t.due > 0 ? ' alert' : '') + '"><span class="l">باقي عند العميل</span><span class="v">' + money(t.due) + ' <small>ر.ع</small></span><span class="s">فواتير مسلمة وما انستلمت</span></div></div>';
}
function invTable(list, showProj) {
  if (!list.length) return '<div class="empty">لا توجد فواتير مسلّمة للعميل بعد.</div>';
  return '<div class="tbl"><table class="dt" data-name="invoices"><thead><tr><th>رقم الفاتورة</th>' + (showProj ? '<th>المشروع</th>' : '') + '<th>التاريخ</th><th>العمل المنجز</th><th class="n">مبلغ الفاتورة</th><th class="n">المستلم</th><th class="n">الباقي</th><th>الحالة</th><th></th></tr></thead><tbody>' +
    list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(x => { const pd = invPaid(x.id), rest = x.amt - pd;
      return '<tr><td class="num"><b>' + esc(x.no) + '</b></td>' + (showProj ? '<td class="small"><a href="#p-' + x.pid + '">' + esc(pName(P(x.pid))) + '</a></td>' : '') + '<td class="small">' + fd(x.date) + '</td><td class="small">' + esc(x.desc || '—') + (x.pct != null ? '<div class="muted">نسبة الإنجاز ' + x.pct + '%</div>' : '') + '</td><td class="n">' + money(x.amt) + '</td><td class="n">' + money(pd) + '</td><td class="n">' + money(rest) + '</td><td>' +
        (rest <= 0.0005 ? '<span class="pill p-ok">مستلمة بالكامل</span>' : pd > 0 ? '<span class="pill p-warn">مستلمة جزئياً</span>' : '<span class="pill p-idle">بانتظار الدفع</span>') + '</td><td class="small">' + fileLink(x.file, 'الفاتورة') +
        (me.role === 'admin' ? ' <button class="x" data-act="adminDel" data-t="client_invoices" data-v="' + x.id + '" data-l="' + esc('الفاتورة ' + x.no) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
// a payment saved without an invoice (e.g. received before the invoice was issued) can be tied to one later
function payLink(x) {
  const open = can('fin.record') ? S.cinv.filter(i => i.pid === x.pid && i.amt - invPaid(i.id) > 0.0005) : [];
  if (!open.length) return '<span class="muted">بدون فاتورة</span>';
  return '<select class="sm" data-payinv="' + x.id + '" title="ربط المبلغ بفاتورة"><option value="">بدون فاتورة · اربطه بفاتورة</option>' + open.map(i => '<option value="' + i.id + '">' + esc(i.no) + ' · باقي ' + money(i.amt - invPaid(i.id)) + '</option>').join('') + '</select>';
}
function payTable(list, showProj) {
  if (!list.length) return '<div class="empty">لا توجد مبالغ مستلمة بعد.</div>';
  return '<div class="tbl"><table class="dt" data-name="payments"><thead><tr><th>تاريخ الاستلام</th>' + (showProj ? '<th>المشروع</th>' : '') + '<th class="n">المبلغ</th><th>مقابل الفاتورة</th><th>طريقة الدفع</th><th>المرجع</th><th>سجّله</th><th></th></tr></thead><tbody>' +
    list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(x => { const iv = S.cinv.find(i => i.id === x.inv);
      return '<tr><td class="small"><b>' + fd(x.date) + '</b></td>' + (showProj ? '<td class="small"><a href="#p-' + x.pid + '">' + esc(pName(P(x.pid))) + '</a></td>' : '') + '<td class="n"><b>' + money(x.amt) + '</b></td><td class="num small">' + (iv ? esc(iv.no) : payLink(x)) + '</td><td class="small">' + (PAYM[x.method] || '—') + '</td><td class="small">' + esc(x.ref || '') + (x.note ? '<div class="muted">' + esc(x.note) + '</div>' : '') + '</td><td class="small">' + esc(nameOf(x.byId)) + '</td><td class="small">' + fileLink(x.file, 'الإيصال') +
        (me.role === 'admin' ? ' <button class="x" data-act="adminDel" data-t="client_payments" data-v="' + x.id + '" data-l="' + esc('مبلغ ' + money(x.amt) + ' ر.ع') + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function recTab(p) {
  const t = recStats(p);
  return '<div class="ch" style="margin-bottom:8px"><span class="muted small">الفواتير المسلّمة للعميل حسب العمل المنجز، والمبالغ المستلمة مقابلها.</span>' + (canEditRec() ? '<div class="actions"><button class="btn" data-act="invNew" data-v="' + p.id + '">+ فاتورة للعميل</button><button class="btn pri" data-act="payNew" data-v="' + p.id + '">+ مبلغ مستلم</button></div>' : '') + '</div>' +
    recKpis(t) + '<h2 style="margin-top:14px">الفواتير المسلمة للعميل</h2>' + invTable(t.inv, false) + '<h2 style="margin-top:14px">المبالغ المستلمة</h2>' + payTable(t.pay, false);
}
function vReceipts() {
  if (!canSeeRec()) return '<div class="empty">المبالغ المستلمة للمالية والإدارة.</div>';
  const ps = S.projects.map(p => Object.assign({ p }, recStats(p)));
  const tot = ps.reduce((a, x) => ({ value: a.value + x.value, invoiced: a.invoiced + x.invoiced, received: a.received + x.received, due: a.due + x.due, last: [a.last, x.last].filter(Boolean).sort().pop() || null }), { value: 0, invoiced: 0, received: 0, due: 0, last: null });
  let h = '<div class="head"><div class="t"><h1>المبالغ المستلمة</h1><span class="muted">من العملاء لجميع المشاريع. اضغط على أي مشروع لعرض تفاصيل فواتيره ومبالغه.</span></div></div>' + recKpis(tot);
  h += '<div class="card"><h2>حسب المشروع</h2><div class="tbl"><table class="dt" data-name="receipts"><thead><tr><th>المشروع</th><th class="n">قيمة العقد + VO</th><th class="n">المفوتر</th><th class="n">المستلم</th><th>نسبة المستلم</th><th class="n">باقي عند العميل</th><th>آخر مبلغ</th></tr></thead><tbody>' +
    ps.sort((a, b) => b.received - a.received).map(x => '<tr class="click" data-go="p-' + x.p.id + '" data-tab="rec"><td><b>' + esc(pName(x.p)) + '</b><div class="muted small">' + KIND[x.p.kind] + '</div></td><td class="n">' + money(x.value) + '</td><td class="n">' + money(x.invoiced) + '</td><td class="n" style="color:var(--ok)"><b>' + money(x.received) + '</b></td><td style="min-width:120px"><div class="barrow">' + bar(x.value ? x.received / x.value * 100 : 0, '') + '<span>' + (x.value ? Math.round(x.received / x.value * 100) : 0) + '%</span></div></td><td class="n"' + (x.due > 0 ? ' style="color:var(--warn)"' : '') + '>' + money(x.due) + '</td><td class="small">' + (x.last ? fd(x.last) : '—') + '</td></tr>').join('') + '</tbody></table></div></div>';
  h += '<div class="card"><h2>آخر المبالغ المستلمة</h2>' + payTable(S.cpay.slice(), true) + '</div>';
  return h;
}
function invForm(pid) {
  // the project's overall progress (from its BOQ items) fills in by itself, with the amount it makes due
  const p = P(pid), hasBoq = p.boq.length > 0, pr = Math.round(progress(p) * 10) / 10, rs = recStats(p);
  const earned = rs.value * pr / 100, due = Math.max(0, Math.round((earned - rs.invoiced) * 1000) / 1000);
  const hint = hasBoq ? 'إنجاز المشروع حالياً ' + pr + '% من بنود BOQ' + (rs.value > 0 ? ' · يعني ' + money(earned) + ' ر.ع من قيمة ' + money(rs.value) + (rs.invoiced > 0 ? ' · انفوتر قبل ' + money(rs.invoiced) : '') + ' · المستحق حالياً ' + money(due) + ' ر.ع' : '') : 'لا توجد بنود BOQ في المشروع بعد، لذا لا تُحسب النسبة تلقائياً. أضف البنود وحدّث إنجازها، أو أدخل النسبة يدوياً.';
  modal('فاتورة للعميل - ' + pName(p), '<form class="f" data-form="cinv" data-v="' + pid + '"><div class="fr"><label class="fld"><span>رقم الفاتورة</span><input id="ci-no" required dir="ltr"></label><label class="fld"><span>تاريخ الفاتورة</span><input id="ci-d" type="date" required value="' + iso(today) + '"></label></div>' +
    '<div class="fr"><label class="fld"><span>مبلغ الفاتورة (ر.ع)</span><input id="ci-a" type="number" min="0.001" step="0.001" required' + (hasBoq && due > 0 ? ' value="' + due + '"' : '') + '></label><label class="fld"><span>' + (hasBoq ? 'نسبة إنجاز المشروع % (تلقائي)' : 'نسبة الإنجاز في الفاتورة %') + '</span><input id="ci-p" type="number" min="0" max="100" step="any"' + (hasBoq ? ' value="' + pr + '"' : '') + '></label></div>' +
    '<p class="muted small" style="margin:-4px 0 8px">' + hint + '</p>' +
    '<label class="fld"><span>العمل المنجز الذي تشمله الفاتورة</span><input id="ci-w" placeholder="مثال: الدفعة الثانية - أعمال الهيكل"></label><label class="fld"><span>نسخة الفاتورة (اختياري)</span><input id="ci-f" type="file" accept="image/*,.pdf"></label>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
function payForm(pid) {
  const open = S.cinv.filter(x => x.pid === pid && x.amt - invPaid(x.id) > 0.0005);
  modal('مبلغ مستلم - ' + pName(P(pid)), '<form class="f" data-form="cpay" data-v="' + pid + '"><label class="fld"><span>مقابل الفاتورة</span><select id="cp-i">' + open.map(x => '<option value="' + x.id + '">' + esc(x.no) + ' · ' + fd(x.date) + ' · باقي ' + money(x.amt - invPaid(x.id)) + ' ر.ع</option>').join('') + '<option value="">بدون فاتورة (دفعة مقدمة أو غيرها)</option></select></label>' +
    '<div class="fr"><label class="fld"><span>المبلغ المستلم (ر.ع)</span><input id="cp-a" type="number" min="0.001" step="0.001" required></label><label class="fld"><span>تاريخ الاستلام</span><input id="cp-d" type="date" required value="' + iso(today) + '"></label></div>' +
    '<div class="fr"><label class="fld"><span>طريقة الدفع</span><select id="cp-m">' + Object.entries(PAYM).map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join('') + '</select></label><label class="fld"><span>رقم المرجع (التحويل أو الشيك)</span><input id="cp-r" dir="ltr"></label></div>' +
    '<label class="fld"><span>ملاحظة</span><input id="cp-n"></label><label class="fld"><span>إيصال أو إشعار التحويل (اختياري)</span><input id="cp-f" type="file" accept="image/*,.pdf"></label>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
function docsTab(p) {
  const ko = Object.keys(DOCK), ds = S.docs.filter(x => x.pid === p.id).sort((a, b) => ko.indexOf(a.kind) - ko.indexOf(b.kind));
  let h = '<div class="ch" style="margin-bottom:8px"><span class="muted small">العقد وجدول الكميات والمخططات وموافقات الوزارة وأي مستند يخص المشروع.</span><span class="actions">' + '<button class="btn pri" data-act="newDoc" data-v="' + p.id + '">+ إضافة مستند</button></span></div>';
  // the client's ID or CR copy (kept with the project's client details) is listed with the documents
  const cl = p.cIdFile ? '<tr><td><b>' + (p.kind === 'company' ? 'نسخة السجل التجاري' : 'نسخة البطاقة الشخصية') + '</b><div class="small muted">' + esc(p.client || '') + '</div></td><td><span class="tag">مستندات العميل</span></td><td class="small">—</td><td class="small">' + fd(p.start) + '</td><td>' + fileLink(p.cIdFile, 'فتح') + '</td></tr>' : '';
  if (!ds.length && !cl) return h + '<div class="empty">لا توجد مستندات لهذا المشروع بعد.</div>';
  h += '<p class="muted small" style="margin:0 0 8px">🧊 يمكنك عرض المبنى ثلاثي الأبعاد والتجول داخله: ارفع نموذج IFC (من Revit أو Archicad) أو GLB (من SketchUp)، أو مخطط AutoCAD بصيغة DWG أو DXF أو PDF، أو صورة المخطط (PNG / JPG)، ويتحول إلى 3D تلقائياً. وإذا كان المخطط مرسوماً بأسلوب لا يقرؤه النظام، يقرؤه الذكاء الاصطناعي عند فتحه.</p>';
  return h + '<div class="tbl"><table class="dt" data-name="docs"><thead><tr><th>المستند</th><th>النوع</th><th>رفعه</th><th>التاريخ</th><th></th></tr></thead><tbody>' + cl + ds.map(d => '<tr><td><b>' + esc(d.title) + '</b>' + (d.priv ? ' <span class="pill p-warn">🔒 خاص</span>' : '') + '</td><td><span class="tag">' + (DOCK[d.kind] || d.kind) + '</span></td><td class="small">' + esc(nameOf(d.byId)) + '</td><td class="small">' + fd(d.date) + '</td><td>' + (isAiDoc(d) ? '' : fileLink(d.path, 'فتح')) + (ext3dDoc(d) ? ' <a class="btn sm pri" href="#v3d-' + d.id + '">🧊 عرض 3D</a>' : '') + (can('docs.private') && !isAiDoc(d) ? ' <button class="linkbtn small" data-act="docPriv" data-v="' + d.id + '">' + (d.priv ? 'اجعله عاماً' : 'اجعله خاصاً') + '</button>' : '') + (me.role === 'admin' ? ' <button class="linkbtn small" style="color:var(--bad)" data-act="docDel" data-v="' + d.id + '">حذف</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
}
/* ---------- 3D viewer ---------- */
const ext3d = path => { const m = /\.(ifc|glb|gltf|dxf|dwg|fbx|obj|dae|3ds|layout)$/i.exec(path || ''); return m ? m[1].toLowerCase() : null; };
// a building the AI designed from a written brief: no file, the design lives on the document itself
const isAiDoc = d => /\.layout$/i.test(d.path || '');
const canAi = () => can('ai.use');
// CAD drawings plotted to PDF (with layers) also open in 3D when filed as drawings or 3D models.
const ext3dDoc = d => { if (ext3d(d.path)) return ext3d(d.path); const m = /\.(pdf|png|jpe?g|webp|zip)$/i.exec(d.path || ''); return m && ['drawing', 'cad', 'municipality', 'model3d'].includes(d.kind) ? m[1].toLowerCase().replace('jpeg', 'jpg') : null; };
let V3 = null;
function vModel3d(id) {
  const d = S.docs.find(x => x.id === id); if (!d) return '<div class="empty">المستند غير موجود.</div>';
  const p = P(d.pid), others = S.docs.filter(x => x.pid === d.pid && ext3dDoc(x));
  return '<div class="head"><div class="t"><span class="crumb"><a href="#p-' + d.pid + '" data-act="goDocs" data-v="' + d.pid + '">' + esc(pName(p)) + '</a> / عرض 3D</span><h1>' + esc(d.title) + '</h1><span class="muted small">' + ({ ifc: 'نموذج IFC', glb: 'نموذج GLB', gltf: 'نموذج glTF', dxf: 'مخطط AutoCAD (DXF) محوّل تلقائياً', dwg: 'مخطط AutoCAD (DWG) محوّل تلقائياً', pdf: 'مخطط PDF محوّل تلقائياً', layout: 'تصميم بالـ AI', png: 'صورة مخطط محوّلة تلقائياً', jpg: 'صورة مخطط محوّلة تلقائياً', webp: 'صورة مخطط محوّلة تلقائياً' })[ext3dDoc(d)] + '</span></div><div class="actions">' +
    (others.length > 1 ? '<select id="v3-doc" aria-label="النموذج">' + others.map(x => '<option value="' + x.id + '"' + (x.id === id ? ' selected' : '') + '>' + esc(x.title) + '</option>').join('') + '</select>' : '') +
    '<button class="btn" data-act="v3shot">📷 صورة</button>' + (isAiDoc(d) ? '' : fileLink(d.path, 'تنزيل الملف')) + '</div></div><div id="v3d-mount" data-doc="' + id + '"></div>';
}
async function mount3d() {
  const mt = document.getElementById('v3d-mount');
  if (!mt) { if (V3) { if (V3.viewer) V3.viewer.dispose(); V3 = null; } return; }
  const id = mt.dataset.doc;
  if (V3 && V3.doc === id) { mt.appendChild(V3.viewer.el); V3.viewer.resize(); return; }
  if (V3) { if (V3.viewer) V3.viewer.dispose(); V3 = null; }
  const d = S.docs.find(x => x.id === id); if (!d) return;
  const me3 = V3 = { doc: id, viewer: null };
  let mod; try { mod = await import('./viewer3d.js?v=69'); } catch (e) { mt.innerHTML = '<div class="empty">تعذّر تحميل العارض. حدّث الصفحة.</div>'; V3 = null; return; }
  if (V3 !== me3) return;
  // furniture comes from the drawing itself (read automatically), nothing is added by hand
  // finishes read from the design renders in the file (Claude, once per document, saved for everyone)
  // what was read before for this file (by the AI or in a browser) comes back with it, so a drawing is read only once,
  // even when it is uploaded again as a new document. The file is known by the SHA-256 of its bytes.
  let fileHash = null;
  const looks = {
    load: async () => {
      if (fileHash) { const { data, error } = await sb.rpc('doc_open', { p_doc: id, p_hash: fileHash }); if (!error) return data || null; console.warn(error); }
      const { data } = await sb.from('project_docs').select('look').eq('id', id).single(); return (data && data.look) || null;
    },
    keep: async (key, val) => { if (!fileHash) return; const { error } = await sb.rpc('file_read_put', { p_hash: fileHash, p_key: key, p_val: val }); if (error) console.warn(error); },
  };
  const aiCall = async body => { const { data, error } = await sb.functions.invoke('analyze-renders', { body: { doc_id: id, ...body } }); let msg = data && data.error; if (error && !msg) { try { msg = (await error.context.json()).error; } catch (e) { msg = errMsg(error); } } if (msg) throw new Error(msg); return data; };
  const ai = {}; // the paid AI steps: only the system admin, owner and general manager start them
  if (canAi()) { looks.analyze = aiCall; ai.plan = body => aiCall({ mode: 'plan', ...body }); ai.design = body => aiCall({ mode: 'design', ...body }); }
  const viewer = me3.viewer = new mod.Viewer({ canEdit: false, looks, ai,
    pdfjs: async () => { const L = await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'pdfjsLib'); L.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; return L; } });
  (document.getElementById('v3d-mount') || mt).appendChild(viewer.el); viewer.resize();
  if (isAiDoc(d)) { await viewer.loadDesign(); return; }
  viewer.msg('جاري تنزيل الملف…');
  const { data, error } = await sb.storage.from('attachments').download(d.path);
  if (V3 !== me3) return;
  if (error) { viewer.msg('تعذّر تنزيل الملف: ' + errMsg(error)); return; }
  const buf = await data.arrayBuffer();
  try { fileHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch (e) { console.warn(e); }
  if (V3 !== me3) return;
  await viewer.load(buf, ext3dDoc(d));
}

/* ---------- reports (GM, owner, admin) ---------- */
const canReports = () => can('reports.view');
const BRAND = '<div class="brandmark"><img src="assets/mark.svg" alt="شعار كربون"><div><b>CARBON</b><span>ENGINEERING DESIGN</span></div></div>';
const REPORTS = [
  ['projects', 'ملخص المشاريع', 'قيمة كل مشروع، الإنجاز، المصروف، المستلم من العميل، وموعد التسليم'],
  ['suppliers', 'الموردين', 'بيانات كل مورّد، أوامر الشراء منه، المشاريع، وإجمالي المشتريات'],
  ['purchases', 'المشتريات وأوامر الشراء', 'كل أمر شراء بالمواد والأسعار والمورّد، ومن طلب ومن اعتمد'],
  ['workflow', 'سير طلبات المواد', 'موقف كل طلب ولدى من ومنذ كم يوم، ومتوسط وقت كل خطوة'],
  ['expenses', 'المصروفات', 'أوامر الشراء والبيتي كاش لكل مشروع مقابل ميزانيته'],
  ['budget', 'الصرف حسب بنود BOQ', 'ميزانية كل بند والمصروف عليه والبنود المتجاوزة'],
  ['petty', 'البيتي كاش', 'كل الطلبات بحالتها، ومن طلب، والفواتير الناقصة'],
  ['vo', 'الأعمال الإضافية VO', 'الأعمال خارج العقد وموافقة العميل والاعتماد'],
  ['receipts', 'الفواتير والمبالغ المستلمة', 'فواتير العملاء، المستلم منها، والباقي عند كل عميل']
];
const rf = () => (ui.rf = ui.rf || { pid: '', from: '', to: '', sup: '' });
const inRange = d => { const f = rf(), x = String(d || '').slice(0, 10); return (!f.from || x >= f.from) && (!f.to || x <= f.to); };
const inProj = pid => !rf().pid || pid === rf().pid;
const poApprover = r => { const h = r.hist.filter(x => /^اعتمد/.test(x.a)).pop(); return h ? h.by : '—'; };
const poSup = r => { const q = selQuote(r); return q ? (SUP(q.supId) ? SUP(q.supId).name : q.sup) : '—'; };
const ageDays = d => Math.max(0, daysBetween(D(String(d).slice(0, 10)), today));
const C = (t, h) => ({ t: t == null ? '' : String(t), h: h == null ? esc(t == null ? '' : t) : h });
const projCell = pid => { const p = P(pid); return C(pName(p), esc(pName(p))); };

function repData(k) {
  const f = rf(), projs = S.projects.filter(p => inProj(p.id));
  if (k === 'projects') {
    const rec = canSeeRec(), rows = projs.map(p => { const h = health(p), st = recStats(p), b = budget(p), sp = spent(p), dl = daysLeft(p);
      return [C(pName(p), '<b>' + esc(pName(p)) + '</b><div class="muted small">' + KIND[p.kind] + (p.client ? ' · ' + esc(p.client) : '') + '</div>'), contract(p), varsApproved(p), sp, sp / b * 100, progress(p), timePct(p)]
        .concat(rec ? [st.invoiced, st.received, st.due] : []).concat([{ d: p.end }, ended(p) ? C('—') : C(dl, dl < 0 ? '<b style="color:var(--bad)">متأخر ' + (-dl) + '</b>' : dl), C(h.l, '<span class="pill ' + h.c + '">' + h.l + '</span>')]); });
    const cols = [['المشروع'], ['قيمة العقد', 'n'], ['VO معتمد', 'n'], ['المصروف', 'n'], ['المصروف من الميزانية', 'p'], ['الإنجاز', 'p'], ['الوقت المنقضي', 'p']].concat(rec ? [['المفوتر للعميل', 'n'], ['المستلم', 'n'], ['الباقي عند العميل', 'n']] : []).concat([['التسليم', 'd'], ['باقي (يوم)'], ['الحالة']]);
    const sum = fn => projs.reduce((a, p) => a + fn(p), 0), late = projs.filter(p => health(p).k === 'late').length, risk = projs.filter(p => health(p).k === 'risk').length;
    return { kpis: [['عدد المشاريع', projs.length, projs.filter(p => !ended(p)).length + ' جاري'], ['قيمة العقود', money(sum(contract)) + ' ر.ع', 'بدون الضريبة'], ['المصروف', money(sum(spent)) + ' ر.ع', Math.round(sum(spent) / (sum(budget) || 1) * 100) + '% من الميزانيات'], rec ? ['المستلم من العملاء', money(sum(p => recStats(p).received)) + ' ر.ع', 'باقي ' + money(sum(p => recStats(p).due)) + ' ر.ع'] : ['متأخرة أو تحتاج اهتمام', late + risk, late + ' متأخر', late]],
      secs: [{ cols, rows, foot: [C('الإجمالي'), sum(contract), sum(varsApproved), sum(spent), '', '', ''].concat(rec ? [sum(p => recStats(p).invoiced), sum(p => recStats(p).received), sum(p => recStats(p).due)] : []).concat(['', '', '']) }] };
  }
  const pos = S.requests.filter(r => r.po && inProj(r.pid) && inRange(r.po.date));
  if (k === 'suppliers') {
    const sups = S.suppliers.filter(s => !f.sup || s.id === f.sup);
    const data = sups.map(s => { const mine = pos.filter(r => { const q = selQuote(r); return q && q.supId === s.id; }); const qs = S.requests.filter(r => inProj(r.pid)).reduce((a, r) => a + r.quotes.filter(q => q.supId === s.id).length, 0);
      return { s, mine, qs, tot: mine.reduce((a, r) => a + reqAmt(r), 0), last: mine.map(r => r.po.date).sort().pop() }; }).sort((a, b) => b.tot - a.tot || a.s.name.localeCompare(b.s.name));
    const all = data.reduce((a, x) => a + x.tot, 0), noBank = sups.filter(s => !s.iban && !s.acc);
    const secs = [{ cols: [['المورّد'], ['السجل التجاري'], ['التواصل'], ['البيانات البنكية'], ['عروض الأسعار'], ['أوامر الشراء'], ['المشاريع'], ['إجمالي المشتريات', 'n'], ['النسبة', 'p'], ['آخر أمر شراء', 'd'], ['الحالة']],
      rows: data.map(x => { const s = x.s, prj = [...new Set(x.mine.map(r => pName(P(r.pid))))].join('، ');
        return [C(s.name, '<b>' + esc(s.name) + '</b>' + (s.act ? '<div class="muted small">' + esc(s.act) + '</div>' : '')), C(s.cr), C([s.contact, s.phone, s.email].filter(Boolean).join(' · '), esc(s.contact || '') + '<div dir="ltr" style="text-align:end">' + esc(s.phone || '') + '</div>'),
          C([s.bank, s.iban || s.acc].filter(Boolean).join(' · ') || 'ناقصة', s.iban || s.acc ? esc(s.bank || '') + '<div class="num" dir="ltr" style="text-align:end">' + esc(s.iban || s.acc) + '</div>' : '<span style="color:var(--warn)">ناقصة</span>'),
          C(x.qs), C(x.mine.length), C(prj || '—'), x.tot, all ? x.tot / all * 100 : 0, { d: x.last }, C(s.active ? 'فعّال' : 'موقوف')]; }),
      foot: [C('الإجمالي'), '', '', '', C(data.reduce((a, x) => a + x.qs, 0)), C(pos.filter(r => data.some(x => x.mine.includes(r))).length), '', all, '', '', ''] }];
    if (f.sup) secs.push(poSec(data[0] ? data[0].mine : [], 'أوامر الشراء من هذا المورّد'));
    return { kpis: [['الموردين', sups.length, sups.filter(s => s.active).length + ' فعّال'], ['تعاملنا معهم', data.filter(x => x.mine.length).length, 'في الفترة المختارة'], ['إجمالي المشتريات', money(all) + ' ر.ع', pos.length + ' أمر شراء'], ['بيانات بنكية ناقصة', noBank.length, noBank.length ? 'يجب أن تكتمل قبل الدفع' : 'كلها مكتملة', noBank.length]], secs };
  }
  if (k === 'purchases') {
    const list = pos.filter(r => !f.sup || (selQuote(r) || {}).supId === f.sup), tot = list.reduce((a, r) => a + reqAmt(r), 0);
    const byT = t => list.filter(r => (selQuote(r) || {}).terms === t).reduce((a, r) => a + reqAmt(r), 0);
    const byP = {}; list.forEach(r => { (byP[r.pid] = byP[r.pid] || []).push(r); });
    return { kpis: [['أوامر الشراء', list.length, 'في الفترة المختارة'], ['الإجمالي', money(tot) + ' ر.ع', ''], ['دفعة مقدّمة', money(byT('advance')) + ' ر.ع', ''], ['آجل 30 يوم', money(byT('credit30')) + ' ر.ع', '']],
      secs: [poSec(list, 'أوامر الشراء'), { h: 'حسب المشروع', cols: [['المشروع'], ['أوامر الشراء'], ['المبلغ', 'n'], ['من ميزانية المشروع', 'p']], rows: Object.keys(byP).map(pid => { const s = byP[pid].reduce((a, r) => a + reqAmt(r), 0); return [projCell(pid), C(byP[pid].length), s, s / budget(P(pid)) * 100]; }) }] };
  }
  if (k === 'workflow') {
    const reqs = S.requests.filter(r => inProj(r.pid) && inRange(r.date)), open = reqs.filter(r => !['done', 'rejected'].includes(r.stage));
    const since = r => ageDays(r.hist.length ? r.hist[r.hist.length - 1].t : r.date);
    const waitOn = r => { if (r.clarify) return clName(r.clarify); const s = STAGES.find(x => x.k === r.stage); return s && s.role ? (s.role === 'head' ? 'رئيس القسم' : ROLES[s.role]) : '—'; };
    const st = {}; reqs.forEach(r => { for (let i = 1; i < r.hist.length; i++) { const key = r.hist[i].role === 'owner' ? 'gm' : r.hist[i].role, dd = (new Date(r.hist[i].t) - new Date(r.hist[i - 1].t)) / 864e5; (st[key] = st[key] || []).push(dd); } });
    const done = reqs.filter(r => r.stage === 'done' && r.hist.length > 1), avgAll = done.length ? done.reduce((a, r) => a + (new Date(r.hist[r.hist.length - 1].t) - new Date(r.hist[0].t)) / 864e5, 0) / done.length : null;
    const slow = open.filter(r => since(r) > 3);
    const d1 = n => n == null ? '—' : n < 1 ? 'أقل من يوم' : (Math.round(n * 10) / 10) + ' يوم';
    return { kpis: [['طلبات مفتوحة', open.length, 'من ' + reqs.length + ' طلب'], ['متأخرة بخطوة أكثر من 3 أيام', slow.length, slow.length ? 'تحتاج متابعة' : 'لا يوجد تأخير', slow.length], ['اكتملت (PO)', reqs.filter(r => r.stage === 'done').length, reqs.filter(r => r.stage === 'rejected').length + ' مرفوض'], ['متوسط مدة الطلب', d1(avgAll), 'من الإنشاء لإصدار PO']],
      secs: [{ h: 'الطلبات المفتوحة: أين وصلت', note: 'مرتبة من الأطول انتظار. الأحمر = أكثر من 3 أيام في نفس الخطوة.', cols: [['الطلب'], ['المشروع'], ['القسم'], ['طلبه'], ['التاريخ', 'd'], ['الخطوة الحالية'], ['بانتظار'], ['في الخطوة من'], ['عمر الطلب'], ['المبلغ', 'n']],
        rows: open.slice().sort((a, b) => since(b) - since(a)).map(r => { const s = since(r); return [C(r.no, '<a href="#r-' + r.id + '"><b>' + esc(r.no) + '</b></a>'), projCell(r.pid), C(r.dept ? DEPTS[r.dept] : '—'), C(r.by), { d: r.date }, C(stageInfo(r).l), C(waitOn(r)), C(s + ' يوم', '<b' + (s > 3 ? ' style="color:var(--bad)"' : '') + '>' + s + ' يوم</b>'), C(ageDays(r.date) + ' يوم'), reqAmt(r) || '']; }) },
        { h: 'متوسط الوقت الذي تستغرقه كل خطوة', note: 'محسوب من سجل كل طلب: الوقت من الإجراء السابق حتى تنفيذ صاحب الخطوة إجراءه.', cols: [['الخطوة'], ['عدد الإجراءات'], ['المتوسط'], ['الأطول']],
          rows: ['head', 'procurement', 'qs', 'gm', 'admin'].filter(x => st[x]).map(x => [C(x === 'gm' ? 'المدير العام / صاحب الشركة' : x === 'head' ? 'رئيس القسم' : ROLES[x]), C(st[x].length), C(d1(st[x].reduce((a, b) => a + b, 0) / st[x].length)), C(d1(Math.max.apply(null, st[x])))]) },
        { h: 'كل الطلبات حسب الحالة', cols: [['الحالة'], ['العدد'], ['المبلغ', 'n']], rows: STAGES.map(s => [s.k, s.k === 'done' ? 'أُرسل PO للمورّد' : 'بانتظار ' + s.l]).concat([['rejected', 'مرفوض']]).map(([k2, l]) => { const l2 = reqs.filter(r => r.stage === k2); return [C(l), C(l2.length), l2.reduce((a, r) => a + reqAmt(r), 0)]; }).filter(x => x[1].t !== '0') }] };
  }
  if (k === 'expenses') {
    const pcs = S.petty.filter(c => c.status === 'approved' && inProj(c.pid) && inRange(c.date));
    const rows = projs.map(p => { const a = pos.filter(r => r.pid === p.id).reduce((s, r) => s + reqAmt(r), 0), b = pcs.filter(c => c.pid === p.id).reduce((s, c) => s + c.amt, 0); return [projCell(p.id), budget(p), a, b, a + b, (a + b) / budget(p) * 100, budget(p) - spent(p)]; });
    const sa = rows.reduce((s, x) => s + x[2], 0), sb2 = rows.reduce((s, x) => s + x[3], 0), byD = {};
    pos.forEach(r => { const k2 = r.dept || ''; byD[k2] = (byD[k2] || 0) + reqAmt(r); });
    return { kpis: [['أوامر الشراء', money(sa) + ' ر.ع', pos.length + ' أمر'], ['بيتي كاش معتمد', money(sb2) + ' ر.ع', pcs.length + ' طلب'], ['إجمالي المصروف', money(sa + sb2) + ' ر.ع', 'في الفترة المختارة'], ['بيتي كاش بدون فاتورة', pcs.filter(c => !c.inv).length, money(pcs.filter(c => !c.inv).reduce((s, c) => s + c.amt, 0)) + ' ر.ع', pcs.filter(c => !c.inv).length]],
      secs: [{ h: 'حسب المشروع', note: 'المتبقي من الميزانية محسوب على كل المصروف من بداية المشروع.', cols: [['المشروع'], ['الميزانية (عقد + VO)', 'n'], ['أوامر الشراء', 'n'], ['بيتي كاش', 'n'], ['الإجمالي', 'n'], ['من الميزانية', 'p'], ['المتبقي من الميزانية', 'n']], rows, foot: [C('الإجمالي'), rows.reduce((s, x) => s + x[1], 0), sa, sb2, sa + sb2, '', rows.reduce((s, x) => s + x[6], 0)] },
        { h: 'المشتريات حسب القسم', cols: [['القسم'], ['المبلغ', 'n'], ['النسبة', 'p']], rows: Object.keys(byD).sort((a, b) => byD[b] - byD[a]).map(d => [C(d ? DEPTS[d] : 'بدون قسم'), byD[d], sa ? byD[d] / sa * 100 : 0]) }] };
  }
  if (k === 'budget') {
    const rows = []; projs.forEach(p => p.boq.forEach(b => { const s = itemSpent(p, b.c); if (f.pid || s > 0) rows.push([p, b, s]); }));
    rows.sort((a, b) => b[2] / (b[1].t || 1) - a[2] / (a[1].t || 1));
    const over = rows.filter(x => x[2] > x[1].t);
    return { kpis: [['بنود عليها صرف', rows.filter(x => x[2] > 0).length, f.pid ? 'من ' + rows.length + ' بند' : ''], ['ميزانية هذه البنود', money(rows.reduce((a, x) => a + x[1].t, 0)) + ' ر.ع', ''], ['المصروف عليها', money(rows.reduce((a, x) => a + x[2], 0)) + ' ر.ع', ''], ['بنود متجاوزة الميزانية', over.length, over.length ? money(over.reduce((a, x) => a + x[2] - x[1].t, 0)) + ' ر.ع تجاوز' : 'لا يوجد تجاوز', over.length]],
      secs: [{ note: f.pid ? 'كل بنود المشروع، مرتبة من الأعلى صرفاً نسبةً لميزانيته.' : 'البنود التي عليها صرف فقط. اختر مشروعاً لعرض جميع بنوده.', cols: (f.pid ? [] : [['المشروع']]).concat([['البند'], ['الوصف'], ['القسم'], ['الميزانية', 'n'], ['المصروف', 'n'], ['المصروف من الميزانية', 'p'], ['الإنجاز', 'p'], ['الحالة']]),
        rows: rows.map(([p, b, s]) => (f.pid ? [] : [projCell(p.id)]).concat([C(b.c), C(String(b.d || '').slice(0, 90)), C(b.dept ? DEPTS[b.dept] : '—'), b.t, s, b.t ? s / b.t * 100 : 0, b.p, s > b.t ? C('متجاوز', '<span class="pill p-bad">متجاوز ' + money(s - b.t) + '</span>') : b.t && s / b.t * 100 > b.p + 15 ? C('الصرف أعلى من الإنجاز', '<span class="pill p-warn">الصرف أعلى من الإنجاز</span>') : C('ضمن الميزانية', '<span class="pill p-ok">ضمن الميزانية</span>')])) }] };
  }
  if (k === 'petty') {
    const l = S.petty.filter(c => inProj(c.pid) && inRange(c.date)), sum = st => l.filter(c => c.status === st).reduce((a, c) => a + c.amt, 0), noInv = l.filter(c => c.status === 'approved' && !c.inv);
    const ST = c => c.status === 'pending' ? 'بانتظار الموافقة' : c.status === 'rejected' ? 'مرفوض' : c.inv ? 'معتمد · الفاتورة مرفقة' : 'معتمد · بدون فاتورة';
    return { kpis: [['معتمد', money(sum('approved')) + ' ر.ع', l.filter(c => c.status === 'approved').length + ' طلب'], ['بانتظار الاعتماد', money(sum('pending')) + ' ر.ع', l.filter(c => c.status === 'pending').length + ' طلب'], ['مرفوض', money(sum('rejected')) + ' ر.ع', l.filter(c => c.status === 'rejected').length + ' طلب'], ['معتمد بدون فاتورة', noInv.length, money(noInv.reduce((a, c) => a + c.amt, 0)) + ' ر.ع', noInv.length]],
      secs: [{ cols: [['الرقم'], ['التاريخ', 'd'], ['المشروع'], ['التفاصيل'], ['البند'], ['طلبه'], ['المبلغ', 'n'], ['الحالة']], rows: l.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(c => [C(c.no), { d: c.date }, projCell(c.pid), C(c.d), C(c.boq || 'عام'), C(c.by), c.amt, C(ST(c), '<span class="pill ' + (c.status === 'rejected' ? 'p-bad' : c.status === 'pending' || !c.inv ? 'p-warn' : 'p-ok') + '">' + ST(c) + '</span>')]), foot: [C('الإجمالي'), '', '', '', '', '', l.reduce((a, c) => a + c.amt, 0), ''] }] };
  }
  if (k === 'vo') {
    const l = S.variations.filter(v => inProj(v.pid) && inRange(v.date)), sum = st => l.filter(v => v.gm === st).reduce((a, v) => a + v.amt, 0);
    const GS = { approved: 'معتمد', rejected: 'مرفوض', pending: 'بانتظار الموافقة' };
    return { kpis: [['عدد الأعمال الإضافية', l.length, ''], ['معتمد', money(sum('approved')) + ' ر.ع', 'منفصل عن قيمة العقد'], ['بانتظار الاعتماد', money(sum('pending')) + ' ر.ع', ''], ['بدون موافقة العميل', l.filter(v => !v.file).length, 'لم تُرفق الموافقة', l.filter(v => !v.file).length]],
      secs: [{ cols: [['الرقم'], ['التاريخ', 'd'], ['المشروع'], ['العمل الإضافي'], ['طلبه'], ['موافقة العميل'], ['الاعتماد'], ['القيمة', 'n']], rows: l.map(v => [C(v.no), { d: v.date }, projCell(v.pid), C(v.title + (v.d ? ' - ' + v.d : ''), '<b>' + esc(v.title) + '</b><div class="muted small">' + esc(v.d || '') + '</div>'), C(v.by), C(v.file ? 'مرفقة' : 'لم تُرفق'), C(GS[v.gm] + (v.gmBy && v.gm !== 'pending' ? ' (' + nameOf(v.gmBy) + ')' : ''), '<span class="pill ' + (v.gm === 'approved' ? 'p-ok' : v.gm === 'rejected' ? 'p-bad' : 'p-warn') + '">' + GS[v.gm] + '</span>'), v.amt]), foot: [C('الإجمالي'), '', '', '', '', '', '', l.reduce((a, v) => a + v.amt, 0)] }] };
  }
  if (k === 'receipts') {
    const inv = S.cinv.filter(x => inProj(x.pid) && inRange(x.date)), pay = S.cpay.filter(x => inProj(x.pid) && inRange(x.date));
    const ti = inv.reduce((a, x) => a + x.amt, 0), tp = pay.reduce((a, x) => a + x.amt, 0), open = inv.filter(x => invPaid(x.id) < x.amt);
    return { kpis: [['الفواتير المسلمة للعملاء', money(ti) + ' ر.ع', inv.length + ' فاتورة'], ['المبالغ المستلمة', money(tp) + ' ر.ع', pay.length + ' دفعة'], ['فواتير لم يكتمل استلامها', open.length, money(open.reduce((a, x) => a + x.amt - invPaid(x.id), 0)) + ' ر.ع باقي', open.length], ['قيمة المشاريع', money(projs.reduce((a, p) => a + recStats(p).value, 0)) + ' ر.ع', 'عقد + VO معتمد']],
      secs: [{ h: 'حسب المشروع', cols: [['المشروع'], ['قيمة العقد + VO', 'n'], ['المفوتر', 'n'], ['المستلم', 'n'], ['الباقي عند العميل', 'n'], ['المستلم من القيمة', 'p'], ['آخر مبلغ', 'd']], rows: projs.map(p => { const s = recStats(p); return [projCell(p.id), s.value, s.invoiced, s.received, s.due, s.value ? s.received / s.value * 100 : 0, { d: s.last }]; }) },
        { h: 'الفواتير', cols: [['رقم الفاتورة'], ['التاريخ', 'd'], ['المشروع'], ['العمل المنجز'], ['نسبة الإنجاز'], ['المبلغ', 'n'], ['المستلم', 'n'], ['الباقي', 'n']], rows: inv.map(x => [C(x.no), { d: x.date }, projCell(x.pid), C(x.desc || '—'), C(x.pct == null ? '—' : x.pct + '%'), x.amt, invPaid(x.id), x.amt - invPaid(x.id)]), foot: [C('الإجمالي'), '', '', '', '', ti, inv.reduce((a, x) => a + invPaid(x.id), 0), inv.reduce((a, x) => a + x.amt - invPaid(x.id), 0)] },
        { h: 'المبالغ المستلمة', cols: [['تاريخ الاستلام', 'd'], ['المشروع'], ['مقابل الفاتورة'], ['طريقة الدفع'], ['المرجع'], ['المبلغ', 'n']], rows: pay.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(x => { const iv = S.cinv.find(i => i.id === x.inv); return [{ d: x.date }, projCell(x.pid), C(iv ? iv.no : 'بدون فاتورة'), C(PAYM[x.method] || '—'), C(x.ref || '—'), x.amt]; }), foot: [C('الإجمالي'), '', '', '', '', tp] }] };
  }
  return null;
}
function poSec(list, h) {
  return { h, cols: [['أمر الشراء'], ['التاريخ', 'd'], ['المشروع'], ['البند'], ['المواد'], ['المورّد'], ['الدفع'], ['طلبه'], ['اعتمده'], ['المبلغ', 'n']],
    rows: list.slice().sort((a, b) => String(b.po.date).localeCompare(String(a.po.date))).map(r => { const q = selQuote(r) || {}, it = r.items.map(i => i.d + ' (' + i.q + ' ' + (i.u || '') + (i.pr != null ? ' × ' + i.pr : '') + ')');
      return [C(r.po.no, '<a href="#r-' + r.id + '"><b>' + esc(r.po.no) + '</b></a><div class="muted small">' + esc(r.no) + '</div>'), { d: r.po.date }, projCell(r.pid), C(r.boq || '—'), C(it.join('، '), '<span class="small">' + it.map(esc).join('<br>') + '</span>'), C(poSup(r)), C(TERMS[q.terms] || '—'), C(r.by), C(poApprover(r)), reqAmt(r)]; }),
    foot: [C('الإجمالي'), '', '', '', '', '', '', '', '', list.reduce((a, r) => a + reqAmt(r), 0)] };
}
const cellH = (v, t) => v && typeof v === 'object' ? ('d' in v ? fd(v.d) : v.h) : v === '' || v == null ? '' : t === 'n' ? money(v) : t === 'p' ? Math.round(v) + '%' : esc(v);
const cellT = (v, t) => v && typeof v === 'object' ? ('d' in v ? (v.d ? fd(v.d) : '') : v.t) : v === '' || v == null ? '' : t === 'n' ? (Math.round(v * 1000) / 1000) : t === 'p' ? Math.round(v) + '%' : String(v);
function repTable(s) {
  if (!s.rows.length) return '<p class="muted small">لا توجد بيانات في هذا التقرير حسب الاختيار.</p>';
  const cls = t => t === 'n' || t === 'p' ? ' class="n"' : '';
  return '<div class="tbl"><table class="rtbl"><thead><tr>' + s.cols.map(c => '<th' + cls(c[1]) + '>' + c[0] + '</th>').join('') + '</tr></thead><tbody>' +
    s.rows.map(r => '<tr>' + r.map((v, i) => '<td' + cls(s.cols[i][1]) + '>' + cellH(v, s.cols[i][1]) + '</td>').join('') + '</tr>').join('') + '</tbody>' +
    (s.foot ? '<tfoot><tr>' + s.foot.map((v, i) => '<td' + cls(s.cols[i][1]) + '>' + cellH(v, s.cols[i][1]) + '</td>').join('') + '</tr></tfoot>' : '') + '</table></div>';
}
function repFilterText(k) {
  const f = rf(), p = f.pid ? P(f.pid) : null, s = f.sup ? SUP(f.sup) : null;
  return [p ? 'المشروع: ' + pName(p) : 'كل المشاريع', k === 'projects' ? 'الوضع كما هو اليوم' : f.from || f.to ? 'الفترة: ' + (f.from ? fd(f.from) : 'البداية') + ' إلى ' + (f.to ? fd(f.to) : 'اليوم') : 'كل الفترات', s ? 'المورّد: ' + s.name : ''].filter(Boolean).join(' · ');
}
function vReports() {
  if (!canReports()) return '<div class="empty">التقارير للمدير العام وصاحب الشركة.</div>';
  return '<div class="head"><div class="t"><h1>التقارير</h1><span class="muted">اختر التقرير، حدد المشروع أو الفترة، واطبعه PDF أو صدّره Excel.</span></div></div>' +
    '<div class="rhub">' + REPORTS.map(([k, l, d], i) => '<a class="rcard" href="#rep-' + k + '"><span class="rn">' + (i + 1) + '</span><b>' + l + '</b><span class="muted small">' + d + '</span></a>').join('') + '</div>';
}
function vReport(k) {
  if (!canReports()) return '<div class="empty">التقارير للمدير العام وصاحب الشركة.</div>';
  const def = REPORTS.find(x => x[0] === k); if (!def) return vReports();
  const f = rf(), d = repData(k);
  const opt = (v, l, sel) => '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + esc(l) + '</option>';
  let h = '<div class="head noprint"><div class="t"><span class="crumb"><a href="#reports">التقارير</a> / ' + def[1] + '</span></div><div class="actions"><button class="btn pri" data-act="print">🖨 طباعة أو حفظ PDF</button><button class="btn" data-act="repCsv" data-v="' + k + '">⬇ تصدير Excel</button></div></div>';
  h += '<div class="card noprint rfil"><label class="fld"><span>المشروع</span><select id="rp-p">' + opt('', 'كل المشاريع', f.pid) + S.projects.map(p => opt(p.id, pName(p), f.pid)).join('') + '</select></label>' +
    (k === 'projects' ? '' : '<label class="fld"><span>من تاريخ</span><input type="date" id="rp-f" value="' + esc(f.from) + '"></label><label class="fld"><span>إلى تاريخ</span><input type="date" id="rp-t" value="' + esc(f.to) + '"></label>') +
    (k === 'suppliers' || k === 'purchases' ? '<label class="fld"><span>المورّد</span><select id="rp-s">' + opt('', 'كل الموردين', f.sup) + S.suppliers.map(s => opt(s.id, s.name, f.sup)).join('') + '</select></label>' : '') +
    (f.pid || f.from || f.to || f.sup ? '<button class="btn sm" data-act="repClear">مسح الاختيار</button>' : '') + '</div>';
  h += '<div class="card rep rdoc"><div class="lhd">' + BRAND + '<div class="lhd-m small"><div>تاريخ التقرير <b>' + fd(iso(today)) + '</b></div><div>أعدّه <b>' + esc(me.full_name) + '</b> · ' + ROLES[me.role] + '</div></div></div><div class="stripe lhd-s" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
    '<div class="rtitle"><h1>تقرير ' + def[1] + '</h1><div class="muted small">' + esc(repFilterText(k)) + '</div></div>';
  h += '<div class="kpis rk">' + d.kpis.map(x => '<div class="kpi' + (x[3] ? ' alert' : '') + '"><span class="l">' + x[0] + '</span><span class="v">' + x[1] + '</span><span class="s">' + (x[2] || '&nbsp;') + '</span></div>').join('') + '</div>';
  d.secs.forEach(s => { h += (s.h ? '<h2>' + s.h + '</h2>' : '') + (s.note ? '<p class="muted small">' + s.note + '</p>' : '') + repTable(s); });
  h += '<div class="rfoot small muted"><span>Carbon Engineering Design</span><span>تقرير داخلي للإدارة · طُبع ' + fd(iso(today)) + '</span></div></div>';
  return h;
}
function repCsv(k) {
  const def = REPORTS.find(x => x[0] === k), d = repData(k); if (!d) return;
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', lines = [[q('Carbon Engineering Design'), q('تقرير ' + def[1])].join(','), q(repFilterText(k)), q('تاريخ التقرير ' + fd(iso(today))), ''];
  d.kpis.forEach(x => lines.push([q(x[0]), q(String(x[1]).replace(/<[^>]+>/g, '')), q(x[2] || '')].join(',')));
  d.secs.forEach(s => { lines.push(''); if (s.h) lines.push(q(s.h)); lines.push(s.cols.map(c => q(c[0])).join(','));
    s.rows.forEach(r => lines.push(r.map((v, i) => q(cellT(v, s.cols[i][1]))).join(',')));
    if (s.foot) lines.push(s.foot.map((v, i) => q(cellT(v, s.cols[i][1]))).join(',')); });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = 'Carbon-' + k + '-' + iso(today) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ---------- permissions per role (system admin) ---------- */
// kind: 'any' = any one ticked role is enough, 'all' = every ticked role has to approve, 'step' = a request step that is skipped when nobody holds it
const PERMS = [
  ['المشاريع', [
    ['proj.create', 'يضيف مشروع جديد مباشرة (بدون موافقة)'],
    ['proj.request', 'يقترح مشروع جديد (يحتاج اعتماد)'],
    ['proj.approve', 'يعتمد المشاريع المقترحة', 'any'],
    ['proj.edit', 'يعدل بيانات المشروع وحالته وقيمة العقد والجدول الزمني'],
    ['sched.approve', 'يعتمد الجدول الزمني', 'any'],
    ['docs.private', 'يطّلع على مستندات المشاريع الخاصة ويغيّر المستند بين عام وخاص']]],
  ['بنود BOQ', [
    ['boq.add', 'يضيف بند BOQ لمشروع شغال'],
    ['boq.approve', 'يوافق على البنود المضافة', 'all'],
    ['boq.edit', 'يعدل الكميات والأسعار وأقسام البنود'],
    ['boq.progress', 'يحدث نسبة الإنجاز ومدة البنود (رئيس القسم ومهندس الموقع لأقسامهم فقط)']]],
  ['طلبات المواد', [
    ['mr.head', 'موافقة القسم على الطلب (رئيس القسم لقسمه)', 'step'],
    ['mr.price', 'يسعّر المواد ويرفق الكوتيشن'],
    ['mr.qs', 'مراجعة الطلب مقابل BOQ والميزانية', 'step'],
    ['mr.final', 'الاعتماد النهائي للطلب', 'any'],
    ['mr.po', 'يصدر أمر الشراء للمورّد']]],
  ['بيتي كاش والأعمال الإضافية', [
    ['pc.approve', 'يعتمد البيتي كاش', 'any'],
    ['vo.approve', 'يعتمد الأعمال الإضافية (VO)', 'any']]],
  ['المالية والموردين والتقارير', [
    ['money.view', 'يطّلع على الأرقام المالية: قيمة العقد وأسعار BOQ والميزانية والصرف'],
    ['fin.view', 'يطّلع على المبالغ المستلمة والفواتير والمصروفات'],
    ['fin.record', 'يسجل فواتير العملاء والمبالغ المستلمة'],
    ['sup.view', 'يطّلع على سجل الموردين'],
    ['sup.edit', 'يضيف ويعدل الموردين'],
    ['reports.view', 'يطّلع على التقارير'],
    ['ai.use', 'يستخدم الـ AI في قراءة BOQ وتوزيع البنود']]],
  ['الموارد البشرية', [
    ['hr.view', 'يطّلع على ملفات الموظفين ومستنداتهم'],
    ['hr.edit', 'يضيف ويعدل الموظفين ومستنداتهم وتجديداتها'],
    ['hr.salary', 'يطّلع على رواتب الموظفين ويعدّلها']]],
  ['الإدارة', [
    ['users.add', 'يضيف مستخدمين جدد للبرنامج'],
    ['att.kiosk', 'حساب جهاز الحضور (يفتح شاشة البصمة فقط)'],
    ['att.phone', 'يبصم حضوره من هاتفه بوجهه'],
    ['att.enroll', 'يسجل بصمات العمال من جهاز الموقع'], ['mfa.off', 'الدخول دون تحقق بخطوتين (مثل أجهزة الحضور). لا يشمل مدير النظام']]]
];
// Given to each person from the Users page, not by role.
const PER_PERSON = k => false;
const PERM_ROLES = ['owner', 'gm', 'hr', 'head', 'site', 'procurement', 'qs', 'finance', 'device'];
function vPerms() {
  if (me.role !== 'admin') return '<div class="empty">الصلاحيات لمدير النظام فقط.</div>';
  const KN = { any: 'تكفي موافقة واحدة', all: 'يجب أن يوافق الجميع', step: 'خطوة' };
  let h = '<div class="head"><div class="t"><h1>الصلاحيات</h1><span class="muted">حدّد صلاحيات كل دور في النظام. يسري التغيير فوراً على جميع المستخدمين. لمدير النظام جميع الصلاحيات دائماً.</span><span class="muted small">لمنح شخص معيّن صلاحية إضافية أو سحبها منه: من صفحة المستخدمين اضغط "الصلاحيات" بجانب اسمه.</span></div></div>';
  h += '<div class="card"><p class="muted small" style="margin-top:0"><span>• <b>تكفي موافقة واحدة</b>: يمكن لأي دور محدد الاعتماد منفرداً.</span> <span>• <b>يجب أن يوافق الجميع</b>: يجب أن يوافق كل دور محدد.</span> <span>• <b>خطوة</b>: إذا لم تحدد أي دور، تُحذف الخطوة من مسار الطلب.</span></p>';
  PERMS.forEach(([g, list]) => {
    h += '<h2 style="margin:18px 0 8px">' + g + '</h2><div class="tbl"><table class="perm"><thead><tr><th>الصلاحية</th>' + PERM_ROLES.map(r => '<th class="c">' + ROLES[r] + '</th>').join('') + '<th class="c">' + ROLES.admin + '</th></tr></thead><tbody>' +
      list.map(([k, l, kind]) => { const n = (S.perms[k] || []).length;
        return '<tr><td><b>' + l + '</b>' + (kind ? ' <span class="tag">' + KN[kind] + '</span>' : '') + (PER_PERSON(k) ? '<div class="small muted">تنعطى لكل شخص: المستخدمين ← الصلاحيات</div>' : '') + (!n ? '<div class="small" style="color:var(--warn)">' + (kind === 'step' ? 'الخطوة موقفة، الطلب يتعداها' : 'لا أحد سوى مدير النظام') + '</div>' : '') + '</td>' +
          PERM_ROLES.map(r => '<td class="c"><input type="checkbox"' + (PER_PERSON(k) ? ' disabled title="تنعطى لكل شخص من صفحة المستخدمين"' : '') + ' data-perm="' + k + '" data-role="' + r + '"' + ((S.perms[k] || []).includes(r) ? ' checked' : '') + ' aria-label="' + esc(l + ' - ' + ROLES[r]) + '"></td>').join('') +
          '<td class="c"><input type="checkbox" checked disabled aria-label="مدير النظام"></td></tr>'; }).join('') + '</tbody></table></div>';
  });
  return h + '</div>';
}
// One person's permissions: each one follows the role, or is allowed / taken away for this person only.
function vUserPerms(id) {
  if (me.role !== 'admin') return '<div class="empty">الصلاحيات لمدير النظام فقط.</div>';
  const u = S.profiles.find(x => x.id === id);
  if (!u) return '<div class="empty">المستخدم غير موجود.</div>';
  const o = (S.uperm || {})[u.id] || {};
  let h = '<div class="head"><div class="t"><a class="muted small" href="#users">← المستخدمين</a><h1>صلاحيات ' + esc(u.full_name) + '</h1><span class="muted">' + (ROLES[u.role] || '') + '</span><span class="muted">ما تختاره هنا يخص هذا الشخص فقط، ولا يتأثر بقية من لهم الدور نفسه.</span></div></div>';
  if (u.role === 'admin') return h + '<div class="card"><p class="muted">لمدير النظام جميع الصلاحيات دائماً.</p></div>';
  h += '<div class="card"><p class="muted small" style="margin-top:0"><b>حسب الدور</b> <span>يأخذ صلاحية دوره.</span> · <b>سماح</b> <span>يمنحه الصلاحية حتى لو لم تكن لدوره.</span> · <b>منع</b> <span>يسحبها منه حتى لو كانت لدوره.</span></p>';
  PERMS.forEach(([g, list]) => {
    const rows = list.filter(([k]) => k !== 'boq.approve');
    if (!rows.length) return;
    h += '<h2 style="margin:18px 0 8px">' + g + '</h2><div class="tbl"><table class="perm"><thead><tr><th>الصلاحية</th><th class="c">دوره</th><th class="c">لهذا الشخص</th><th class="c">النتيجة</th></tr></thead><tbody>' +
      rows.map(([k, l]) => { const st = o[k] === true ? 'allow' : o[k] === false ? 'deny' : 'role', rc = roleCan(u, k), fin = userCan(u, k);
        return '<tr' + (st !== 'role' ? ' class="hl"' : '') + '><td><b>' + l + '</b></td><td class="c">' + (rc ? '<span class="pill p-ok">ممنوحة</span>' : '<span class="pill p-idle">غير ممنوحة</span>') + '</td>' +
          '<td class="c"><select data-uperm="' + k + '" data-user="' + u.id + '" aria-label="' + esc(l) + '"><option value="role"' + (st === 'role' ? ' selected' : '') + '>حسب الدور</option><option value="allow"' + (st === 'allow' ? ' selected' : '') + '>سماح</option><option value="deny"' + (st === 'deny' ? ' selected' : '') + '>منع</option></select></td>' +
          '<td class="c">' + (fin ? '<span class="pill p-ok">مسموح</span>' : '<span class="pill p-bad">غير مسموح</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  });
  return h + '<p class="hint">موافقة البنود المضافة للـ BOQ تبقى حسب الدور، لأن كل دور محدد يجب أن يوافق.</p></div>';
}
/* ---------- material approvals: the client's approval of a material, per project ---------- */
const MA_DEC = { approved: ['معتمد', 'p-ok'], approved_notes: ['معتمد مع ملاحظات', 'p-warn'], rejected: ['مرفوض', 'p-bad'] };
const boqItem = id => { for (const p of S.projects.concat(S.pending)) { const b = p.boq.find(x => x.id === id); if (b) return b; } return null; };
function vApprovals() {
  const pid = ui.maP || '', list = S.mas.filter(a => !pid || a.pid === pid).slice().reverse();
  const c = k => list.filter(a => a.dec === k).length;
  let h = '<div class="head"><div class="t"><h1>اعتمادات المواد</h1><span class="muted">موافقة العميل على المواد قبل الشراء، لكل مشروع، مربوطة ببند BOQ أو خارج BOQ مع السبب.</span></div><div class="actions"><button class="btn pri" data-act="newMa">+ اعتماد مادة جديد</button></div></div>';
  h += '<div class="kpis k5">' + kpiC('check', 'k', 'كل الاعتمادات', list.length, '') + kpiC('check', 'g', 'معتمد', c('approved'), '') + kpiC('alert', 'y', 'معتمد مع ملاحظات', c('approved_notes'), '') + kpiC('alert', 'r', 'مرفوض', c('rejected'), '') + kpiC('proj', 'b', 'خارج BOQ', list.filter(a => a.out).length, '') + '</div>';
  h += '<div class="card"><div class="ch" style="margin-bottom:10px"><label class="fld" style="max-width:360px"><span>المشروع</span><select id="ma-filter"><option value="">كل المشاريع</option>' + S.projects.map(p => '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(pName(p)) + '</option>').join('') + '</select></label></div>';
  if (!list.length) return h + '<div class="empty">لا توجد اعتمادات مواد بعد. اضغط "+ اعتماد مادة جديد" وأرفق موافقة العميل.</div></div>';
  h += maTable(list, true) + '</div>';
  return h;
}
function maTable(list, withP) {
  return '<div class="tbl"><table class="dt" data-name="material-approvals"><thead><tr><th class="srt">الرقم</th>' + (withP ? '<th class="srt">المشروع</th>' : '') + '<th class="srt">المادة</th><th>بند BOQ</th><th class="srt">قرار العميل</th><th class="srt">التاريخ</th><th>أضافه</th><th></th></tr></thead><tbody>' +
    list.map(a => { const p = P(a.pid), b = a.boqId ? boqItem(a.boqId) : null, d = MA_DEC[a.dec] || MA_DEC.approved;
      return '<tr><td class="small" dir="ltr">' + esc(a.no) + '</td>' + (withP ? '<td><a href="#p-' + a.pid + '">' + esc(p ? pName(p) : '—') + '</a></td>' : '') + '<td><b>' + esc(a.t) + '</b>' + (a.spec ? '<div class="small muted">' + esc(a.spec) + '</div>' : '') + '</td>' +
        '<td>' + (a.out ? '<span class="pill p-acc">خارج BOQ</span><div class="small muted">' + esc(a.why || '') + '</div>' : b ? '<b class="small">' + esc(b.c) + '</b> <span class="small">' + esc(String(b.d || '').slice(0, 60)) + '</span>' : '<span class="muted small">' + esc(a.boq || '—') + '</span>') + '</td>' +
        '<td><span class="pill ' + d[1] + '">' + d[0] + '</span>' + (a.notes ? '<div class="small muted">' + esc(a.notes) + '</div>' : '') + '</td><td>' + fd(a.date) + '</td><td class="small">' + esc(a.by) + '</td>' +
        '<td><div class="actions">' + fileLink(a.file, 'موافقة العميل') + (me.role === 'admin' ? '<button class="x" data-act="adminDel" data-t="material_approvals" data-v="' + a.id + '" data-l="' + esc('الاعتماد ' + a.no) + '" title="حذف (مدير النظام)" aria-label="حذف">🗑</button>' : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>';
}
function newMaForm(pid) {
  const p = P(pid) || P(ui.maP) || curProject(); if (!p) return toast('لا توجد مشاريع جارية', true);
  modal('اعتماد مادة جديد', '<form class="f" data-form="ma"><div class="fr"><label class="fld"><span>المشروع</span><select id="ma-p"' + (P(pid) ? ' class="ro"' : '') + '>' + projOptions(p.id, !!P(pid)) + '</select></label><label class="fld"><span>تاريخ اعتماد العميل</span><input id="ma-date" type="date" value="' + iso(today) + '" required></label></div>' +
    '<div class="fr"><label class="fld"><span>المادة</span><input id="ma-t" required placeholder="مثال: بلاط بورسلان 60×60"></label><label class="fld"><span>المواصفات / الماركة / المورّد (اختياري)</span><input id="ma-spec" placeholder="مثال: RAK Ceramics، لون رمادي فاتح"></label></div>' +
    '<label class="mfa-rem"><input type="checkbox" id="ma-out"> المادة خارج BOQ</label>' +
    '<div class="fr" id="ma-boqw"><label class="fld"><span>بند BOQ</span><select id="ma-b" required>' + boqOptions(p, '', false) + '</select></label></div>' +
    '<label class="fld" id="ma-whyw" hidden><span>لماذا المادة خارج BOQ؟</span><textarea id="ma-why" placeholder="اكتب السبب"></textarea></label>' +
    '<div class="fr"><label class="fld"><span>قرار العميل</span><select id="ma-dec">' + Object.entries(MA_DEC).map(([k, [l]]) => '<option value="' + k + '">' + l + '</option>').join('') + '</select></label><label class="fld"><span>موافقة العميل (الملف إلزامي)</span><input id="ma-f" type="file" accept="image/*,.pdf" required></label></div>' +
    '<label class="fld"><span>ملاحظات العميل (اختياري)</span><input id="ma-notes"></label>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ الاعتماد</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>', 'wide');
}
// Material request form: offer the client approvals recorded for the chosen BOQ item (optional).
function reqMaFill() {
  const pe = document.getElementById('nr-p'), be = document.getElementById('nr-b'), me2 = document.getElementById('nr-ma'); if (!pe || !be || !me2) return;
  const pid = pe.value, bid = be.value, ok = S.mas.filter(a => a.pid === pid && a.dec !== 'rejected');
  const mine = bid ? ok.filter(a => a.boqId === bid) : [], other = ok.filter(a => !mine.includes(a));
  const opt = a => '<option value="' + a.id + '">' + esc(a.no + ' · ' + a.t) + (a.dec === 'approved_notes' ? ' (مع ملاحظات)' : '') + '</option>';
  me2.innerHTML = '<option value="">لا تحتاج اعتماد العميل</option>' + (mine.length ? '<optgroup label="اعتمادات هذا البند">' + mine.map(opt).join('') + '</optgroup>' : '') + (other.length ? '<optgroup label="اعتمادات أخرى في المشروع">' + other.map(opt).join('') + '</optgroup>' : '') + '<option value="upload">رفع موافقة العميل الآن</option>';
  me2.value = mine.length ? mine[0].id : '';
  reqMaShow();
}
function reqMaShow() { const s = document.getElementById('nr-ma'), w = document.getElementById('nr-okf'); if (s && w) w.hidden = s.value !== 'upload'; }
/* ---------- HR: employees, their documents (renewals) and pay ---------- */
const EMP_ST = { active: ['على رأس العمل', 'p-ok'], leave: ['في إجازة', 'p-acc'], suspended: ['موقوف', 'p-warn'], resigned: ['مستقيل', 'p-idle'], terminated: ['منتهي الخدمة', 'p-idle'] };
const EMP_CAT = { office: 'مكتب', site: 'موقع' };
const EMP_CT = { limited: 'محدد المدة', unlimited: 'غير محدد المدة', temporary: 'مؤقت', probation: 'تحت التجربة' };
const EDOC = { passport: 'جواز السفر', civil_id: 'البطاقة الشخصية', resident_card: 'بطاقة الإقامة', visa: 'التأشيرة', labour_card: 'بطاقة العمل', contract: 'عقد العمل', insurance: 'التأمين الصحي', medical: 'الفحص الطبي', driving_license: 'رخصة السياقة', certificate: 'شهادة', other: 'مستند آخر' };
const canHR = () => can('hr.view') || can('hr.edit');
const hrEdit = () => can('hr.edit');
const EMP = id => S.emps.find(e => e.id === id);
const empLeft = e => ['resigned', 'terminated'].includes(e.status);
// days until a document expires (negative = expired); null = no expiry date
const docDays = d => d.exp ? Math.round((new Date(d.exp + 'T00:00:00') - new Date(iso(today) + 'T00:00:00')) / 864e5) : null;
const docPill = d => { const n = docDays(d); if (n == null) return '<span class="muted small">بدون تاريخ انتهاء</span>'; if (d.renewed) return '<span class="pill p-idle">تم التجديد</span>';
  return n < 0 ? '<span class="pill p-bad">منتهي من ' + (-n) + ' يوم</span>' : n <= 30 ? '<span class="pill p-bad">باقي ' + n + ' يوم</span>' : n <= 60 ? '<span class="pill p-warn">باقي ' + n + ' يوم</span>' : '<span class="pill p-ok">ساري · ' + fd(d.exp) + '</span>'; };
// documents that need action: expired or expiring within `days`, of people still working, not renewed yet
const renewDue = (days = 60) => S.edocs.filter(d => { const n = docDays(d), e = EMP(d.emp); return n != null && n <= days && !d.renewed && e && !empLeft(e); }).sort((a, b) => docDays(a) - docDays(b));
const empNext = e => S.edocs.filter(d => d.emp === e.id && !d.renewed && docDays(d) != null).sort((a, b) => docDays(a) - docDays(b))[0];
const empPay = id => S.epay[id] || null;
const om3 = v => (+v || 0).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' ر.ع';
const payTotal = p => p ? (+p.basic || 0) + (+p.housing || 0) + (+p.transport || 0) + (+p.other || 0) : 0;

function vHR() {
  if (!canHR()) return '<div class="empty">قسم الموارد البشرية لأصحاب صلاحية HR فقط.</div>';
  const f = ui.hrF || (ui.hrF = { st: 'working', cat: '', pid: '' });
  const list = S.emps.filter(e => (f.st === 'all' || (f.st === 'working' ? !empLeft(e) : empLeft(e))) && (!f.cat || e.cat === f.cat) && (!f.pid || e.pid === f.pid) && (!f.site || (e.sites || []).includes(f.site)));
  const work = S.emps.filter(e => !empLeft(e)), due30 = renewDue(30), expired = due30.filter(d => docDays(d) < 0);
  let h = '<div class="head"><div class="t"><h1>الموظفين</h1><span class="muted">' + work.length + ' على رأس العمل · ملفات الموظفين ومستنداتهم وتجديداتها</span></div>' + (hrEdit() ? '<div class="actions"><button class="btn pri" data-act="newEmp">+ موظف جديد</button></div>' : '') + '</div>';
  h += '<div class="kpis k5">' + kpiC('users', 'k', 'على رأس العمل', work.length, '') + kpiC('proj', 'y', 'في المواقع', work.filter(e => e.cat === 'site').length, '') + kpiC('dash', 'b', 'في المكتب', work.filter(e => e.cat === 'office').length, '') +
    '<a class="kpi-link" href="#hr-renew">' + kpiC('clock', 'y', 'تنتهي خلال 30 يوم', due30.length - expired.length, 'مستندات تحتاج تجديد', due30.length - expired.length > 0) + '</a>' +
    '<a class="kpi-link" href="#hr-renew">' + kpiC('alert', 'r', 'مستندات منتهية', expired.length, '', expired.length > 0) + '</a></div>';
  h += '<div class="card"><div class="filters"><div class="seg" role="group" aria-label="الحالة">' + [['working', 'على رأس العمل'], ['left', 'تركوا العمل'], ['all', 'الكل']].map(([k, l]) => '<button data-act="hrSt" data-v="' + k + '" class="' + (f.st === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
    '<select id="hr-site" aria-label="موقع العمل"><option value="">كل مواقع العمل</option>' + (S.sites || []).map(w => '<option value="' + w.id + '"' + (f.site === w.id ? ' selected' : '') + '>' + esc(siteName(w)) + '</option>').join('') + '</select>' +
    '<select id="hr-cat" aria-label="مكان العمل"><option value="">المكتب والمواقع</option>' + Object.entries(EMP_CAT).map(([k, l]) => '<option value="' + k + '"' + (f.cat === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
    '</div>';
  if (!S.emps.length) return h + '<div class="empty">لا يوجد موظفون مسجلون بعد.' + (hrEdit() ? ' اضغط "+ موظف جديد" لبدء إضافة الموظفين.' : '') + '</div></div>';
  h += '<div class="tbl"><table class="dt" data-name="employees" data-size="20"><thead><tr><th class="srt">الموظف</th><th class="srt">الرقم الوظيفي</th><th class="srt">الوظيفة</th><th class="srt">مكان العمل</th><th class="srt">الجنسية</th><th>الهاتف</th><th class="srt">الحالة</th><th>أقرب انتهاء</th></tr></thead><tbody>' +
    list.map(e => { const p = e.pid ? P(e.pid) : null, nx = empNext(e), st = EMP_ST[e.status] || EMP_ST.active;
      return '<tr class="click" data-go="emp-' + e.id + '"><td><div class="who">' + avatar(e.name, true) + '<div><b>' + esc(e.name) + '</b>' + (e.nameAr ? '<div class="small muted">' + esc(e.nameAr) + '</div>' : '') + '</div></div></td><td class="small" dir="ltr">' + esc(e.no) + '</td>' +
        '<td>' + esc(e.job || '—') + (e.dept ? '<div class="small muted">' + esc(e.dept) + '</div>' : '') + '</td><td>' + (EMP_CAT[e.cat] || '') + ((e.sites || []).length ? '<div class="small muted">' + esc(e.sites.map(x => siteName(SITE(x))).filter(Boolean).join('، ')) + '</div>' : p ? '<div class="small muted">' + esc(pName(p)) + '</div>' : '') + '</td><td>' + esc(e.nat || '—') + '</td><td class="small" dir="ltr">' + esc(e.phone || '') + '</td>' +
        '<td><span class="pill ' + st[1] + '">' + st[0] + '</span></td><td>' + (nx ? '<div class="small">' + EDOC[nx.kind] + '</div>' + docPill(nx) : '<span class="muted small">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  return h;
}

function vEmp(id) {
  if (!canHR()) return '<div class="empty">قسم الموارد البشرية لأصحاب صلاحية HR فقط.</div>';
  const e = EMP(id); if (!e) return '<div class="empty">الموظف غير موجود.</div>';
  const st = EMP_ST[e.status] || EMP_ST.active, p = e.pid ? P(e.pid) : null, mgr = e.mgr ? EMP(e.mgr) : null, acc = e.profile ? S.profiles.find(u => u.id === e.profile) : null;
  const docs = S.edocs.filter(d => d.emp === e.id).sort((a, b) => (a.renewed - b.renewed) || ((docDays(a) ?? 1e9) - (docDays(b) ?? 1e9)));
  const dd = (l, v) => '<dt>' + l + '</dt><dd>' + (v || '<span class="muted">—</span>') + '</dd>';
  let h = '<div class="head"><div class="t"><span class="crumb"><a href="#hr">الموظفين</a> / ' + esc(e.no) + '</span>' +
    '<div class="emp-h">' + (e.photo ? '<img class="emp-ph" data-sp="' + esc(e.photo) + '" alt="">' : avatar(e.name)) + '<div><h1>' + esc(e.name) + '</h1><span class="muted">' + esc([e.job, e.dept].filter(Boolean).join(' · ')) + '</span> <span class="pill ' + st[1] + '">' + st[0] + '</span></div></div></div>' +
    (hrEdit() ? '<div class="actions"><button class="btn" data-act="editEmp" data-v="' + e.id + '">' + ico('edit') + ' تعديل البيانات</button><button class="btn pri" data-act="newEdoc" data-v="' + e.id + '">+ مستند</button><button class="btn" data-act="newXdoc" data-v="' + e.id + '">+ مستند إضافي</button>' + (me.role === 'admin' ? '<button class="btn bad" data-act="adminDel" data-t="employees" data-v="' + e.id + '" data-l="' + esc('ملف ' + e.name) + '">حذف</button>' : '') + '</div>' : '') + '</div>';
  h += '<div class="emp-g"><div class="card"><h2>البيانات الشخصية</h2><dl class="dl">' + dd('الاسم بالعربي', esc(e.nameAr)) + dd('الجنسية', esc(e.nat)) + dd('الجنس', e.gender === 'm' ? 'ذكر' : e.gender === 'f' ? 'أنثى' : '') + dd('تاريخ الميلاد', e.birth ? fd(e.birth) : '') +
    dd('الحالة الاجتماعية', esc(e.marital)) + dd('الرقم المدني', e.civil ? '<bdi dir="ltr">' + esc(e.civil) + '</bdi>' : '') + dd('رقم الجواز', e.passport ? '<bdi dir="ltr">' + esc(e.passport) + '</bdi>' : '') + '</dl></div>' +
    '<div class="card"><h2>التواصل</h2><dl class="dl">' + dd('الهاتف', e.phone ? '<bdi dir="ltr">' + esc(e.phone) + '</bdi>' : '') + dd('البريد', e.email ? '<bdi dir="ltr">' + esc(e.email) + '</bdi>' : '') + dd('العنوان', esc(e.addr)) +
    dd('للطوارئ', esc([e.emName, e.emPhone].filter(Boolean).join(' · '))) + dd('حساب البرنامج', acc ? esc(acc.full_name) + ' <span class="muted small" dir="ltr">' + esc(acc.username || '') + '</span>' : '') + '</dl></div>' +
    '<div class="card"><h2>العمل</h2><dl class="dl">' + dd('الرقم الوظيفي', '<bdi dir="ltr">' + esc(e.no) + '</bdi>') + dd('الوظيفة', esc(e.job)) + dd('القسم', esc(e.dept)) + dd('مكان العمل', EMP_CAT[e.cat]) + dd('مواقع العمل', esc((e.sites || []).map(x => siteName(SITE(x))).filter(Boolean).join('، '))) + dd('مكان البصمة', e.pid && P(e.pid) ? 'مواقع العمل + مشروع: ' + esc(pName(P(e.pid))) : (e.sites || []).length ? 'مواقع العمل' : '') +
    dd('المسؤول المباشر', mgr ? '<a href="#emp-' + mgr.id + '">' + esc(mgr.name) + '</a>' : '') + dd('تاريخ الالتحاق', e.join ? fd(e.join) + ' <span class="muted small">(' + svc(e) + ')</span>' : '') + dd('نوع العقد', EMP_CT[e.ct]) + (empLeft(e) ? dd('تاريخ ترك العمل', e.leave ? fd(e.leave) : '') : '') + '</dl></div></div>';
  const fc = (S.faces || {})[e.id];
  h += '<div class="card"><div class="ch"><h2>بصمة الوجه للحضور</h2>' + (me.role === 'admin' && fc ? '<button class="btn sm bad" data-act="faceDel" data-v="' + e.id + '">حذف البصمة</button>' : '') + (hrEdit() && !empLeft(e) ? '<button class="btn sm' + (fc ? '' : ' pri') + '" data-act="faceEnroll" data-v="' + e.id + '">' + ico('face') + (fc ? ' إعادة التسجيل' : ' تسجيل بصمة الوجه') + '</button>' : '') + '</div>' +
    (fc ? '<p style="margin:0"><span class="pill p-ok">مسجلة</span> <span class="small muted">موافقة الموظف بتاريخ ' + fd(fc.consent_on) + ' · آخر تحديث ' + fd(String(fc.updated_at).slice(0, 10)) + '</span> ' + fileLink(fc.consent_path, 'الموافقة الموقّعة') + '</p>'
      : '<p class="muted small" style="margin:0">غير مسجلة. سجّلها ليتمكن الموظف من البصمة بوجهه. تتطلب موافقة الموظف الكتابية.</p>') +
    (fc && (S.faceClash || {})[e.id] ? '<div class="face-warn">' + ico('alert') + '<div><b>بصمة هذا الموظف تشبه بصمة: ' + S.faceClash[e.id].map(x => { const o = EMP(x); return o ? '<a href="#emp-' + o.id + '">' + esc(o.name) + '</a>' : ''; }).filter(Boolean).join('، ') + '</b><div class="small">غالباً سُجّل وجه شخص آخر بالخطأ. أعد التسجيل بوجه صاحب الملف نفسه.</div></div></div>' : '') +
    (me.role === 'admin' && acc && acc.role !== 'admin' ? '<div class="ph-row"><label class="sw"><input type="checkbox" data-attphone="' + acc.id + '"' + (userCan(acc, 'att.phone') ? ' checked' : '') + '><i></i></label><div><b>البصمة من الهاتف</b><div class="small muted">يسجّل حضوره بوجهه من هاتفه داخل مواقع عمله' + (e.pid && P(e.pid) ? ' ومشروع ' + esc(pName(P(e.pid))) : '') + '.</div></div></div>'
      : me.role === 'admin' && !acc ? '<p class="small muted" style="margin:10px 0 0">للبصمة من الهاتف اربط الموظف بحساب في البرنامج (تعديل ← حساب النظام).</p>' : '') + '</div>';
  h += '<div class="card"><div class="ch"><h2>المستندات والتجديدات</h2></div>' + (docs.length ? '<div class="tbl"><table><thead><tr><th>المستند</th><th>الرقم</th><th>الإصدار</th><th>الانتهاء</th><th>الحالة</th><th></th></tr></thead><tbody>' +
    docs.map(d => '<tr' + (d.renewed ? ' class="muted"' : '') + '><td><b>' + (isExtra(d) && d.title ? esc(d.title) : (EDOC[d.kind] || '')) + '</b>' + (d.title && !isExtra(d) ? '<div class="small muted">' + esc(d.title) + '</div>' : isExtra(d) ? '<div class="small muted">' + EDOC[d.kind] + '</div>' : '') + '</td><td class="small" dir="ltr">' + esc(d.no || '') + '</td><td>' + (d.issue ? fd(d.issue) : '—') + '</td><td>' + (d.exp ? fd(d.exp) : '—') + '</td><td>' + docPill(d) + '</td>' +
      '<td><div class="actions">' + fileLink(d.file, 'عرض') + (hrEdit() ? (!d.renewed && d.exp ? '<button class="btn sm" data-act="renewEdoc" data-v="' + d.id + '">تجديد</button>' : '') + '<button class="btn sm" data-act="editEdoc" data-v="' + d.id + '">تعديل</button><button class="x" data-act="delEdoc" data-v="' + d.id + '" title="حذف" aria-label="حذف">🗑</button>' : '') + '</div></td></tr>').join('') +
    '</tbody></table></div>' : '<div class="empty">لا توجد مستندات لهذا الموظف بعد.' + (hrEdit() ? ' أضف الجواز والإقامة وبطاقة العمل والعقد مع تواريخ انتهائها، والبرنامج ينبهك قبل الانتهاء.' : '') + '</div>') + '</div>';
  if (can('hr.salary')) { const pay = empPay(e.id);
    h += '<div class="card"><div class="ch"><h2>الراتب</h2>' + '<button class="btn sm" data-act="editPay" data-v="' + e.id + '">' + ico('edit') + ' تعديل</button></div>' + (pay ? '<div class="kpis k5">' +
      [['الأساسي', pay.basic], ['السكن', pay.housing], ['المواصلات', pay.transport], ['بدلات أخرى', pay.other], ['الإجمالي', payTotal(pay)]].map(([l, v]) => '<div class="kpi"><span class="l">' + l + '</span><span class="v pay">' + om3(v) + '</span></div>').join('') + '</div>' +
      (pay.bank || pay.iban ? '<p class="small muted">' + esc(pay.bank || '') + ' <bdi dir="ltr">' + esc(pay.iban || '') + '</bdi></p>' : '') : '<div class="empty">لم يُسجَّل الراتب بعد.</div>') + '<p class="hint">يطّلع على الراتب أصحاب الصلاحية فقط.</p></div>'; }
  if (e.notes) h += '<div class="card"><h2>ملاحظات</h2><p>' + esc(e.notes).replace(/\n/g, '<br>') + '</p></div>';
  return h;
}
function svc(e) { const m = Math.max(0, Math.round((today - new Date(e.join + 'T00:00:00')) / (30.44 * 864e5))); const y = Math.floor(m / 12); return (y ? y + ' سنة' : '') + (y && m % 12 ? ' و ' : '') + (m % 12 || !y ? (m % 12) + ' شهر' : ''); }

function vRenew() {
  if (!canHR()) return '<div class="empty">قسم الموارد البشرية لأصحاب صلاحية HR فقط.</div>';
  const days = ui.rnD == null ? 60 : ui.rnD;
  const list = days === 'all' ? S.edocs.filter(d => d.exp && !d.renewed && EMP(d.emp) && !empLeft(EMP(d.emp))).sort((a, b) => docDays(a) - docDays(b)) : days === 'exp' ? renewDue(0).filter(d => docDays(d) < 0) : renewDue(days);
  let h = '<div class="head"><div class="t"><h1>التجديدات</h1><span class="muted">المستندات المنتهية والقريبة من الانتهاء للموظفين على رأس العمل.</span></div></div>';
  h += '<div class="card"><div class="filters"><div class="seg" role="group" aria-label="المدة">' + [['exp', 'منتهية'], [30, '30 يوم'], [60, '60 يوم'], [90, '90 يوم'], ['all', 'الكل']].map(([k, l]) => '<button data-act="rnD" data-v="' + k + '" class="' + (String(days) === String(k) ? 'on' : '') + '">' + l + '</button>').join('') + '</div></div>';
  if (!list.length) return h + '<div class="empty">لا توجد مستندات تحتاج إلى تجديد في هذه المدة.</div></div>';
  return h + '<div class="tbl"><table class="dt" data-name="renewals" data-size="25"><thead><tr><th class="srt">الموظف</th><th class="srt">المستند</th><th>الرقم</th><th class="srt">تاريخ الانتهاء</th><th>الحالة</th><th></th></tr></thead><tbody>' +
    list.map(d => { const e = EMP(d.emp); return '<tr><td><a href="#emp-' + e.id + '"><b>' + esc(e.name) + '</b></a><div class="small muted">' + esc([e.job, e.pid && P(e.pid) ? pName(P(e.pid)) : EMP_CAT[e.cat]].filter(Boolean).join(' · ')) + '</div></td><td>' + EDOC[d.kind] + '</td><td class="small" dir="ltr">' + esc(d.no || '') + '</td><td>' + fd(d.exp) + '</td><td>' + docPill(d) + '</td>' +
      '<td><div class="actions">' + fileLink(d.file, 'عرض') + (hrEdit() ? '<button class="btn sm pri" data-act="renewEdoc" data-v="' + d.id + '">تجديد</button>' : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div></div>';
}

// Fixed lists (stored in Arabic, shown in the chosen language); a value saved earlier that is not in the list stays selectable.
const NATS = ['عُماني', 'هندي', 'باكستاني', 'بنغلاديشي', 'مصري', 'فلبيني', 'نيبالي', 'سريلانكي', 'أردني', 'سوري', 'يمني', 'سوداني', 'إماراتي', 'سعودي', 'كويتي', 'بحريني', 'قطري', 'أخرى'];
const EMP_DEPTS = () => Object.values(DEPTS).concat(['الإدارة', 'المالية', 'المشتريات', 'الموارد البشرية', 'أخرى']);
const MARITAL = ['أعزب', 'متزوج', 'مطلق', 'أرمل'];
// Next free employee number (the system suggests it; HR can change it).
const nextEmpNo = () => String(Math.max(1000, ...S.emps.map(x => /^\d+$/.test(x.no || '') ? +x.no : 0)) + 1);
const withCur = (list, cur) => Object.fromEntries((cur && !list.includes(cur) ? list.concat([cur]) : list).map(x => [x, x]));
// Identity documents asked for when adding an employee: Omanis the civil ID, others the passport and the resident card.
const isOmani = nat => nat === 'عُماني';
const ID_DOCS = nat => isOmani(nat) ? [['civil_id', 'civil']] : [['passport', 'passport'], ['resident_card', 'resident']];
function idDocsBlock(nat) {
  if (!nat) return '<p class="hint">اختر الجنسية أولاً: العُماني يحتاج البطاقة الشخصية، وغير العُماني يحتاج الجواز وبطاقة الإقامة.</p>';
  return ID_DOCS(nat).map(([kind, k]) => '<div class="sub-card"><b>' + EDOC[kind] + '</b><div class="fr"><label class="fld"><span>الرقم</span><input id="em-' + k + '-no" dir="ltr" required></label><label class="fld"><span>تاريخ الانتهاء</span><input id="em-' + k + '-exp" type="date" required></label><label class="fld"><span>نسخة المستند</span><input id="em-' + k + '-f" type="file" accept="image/*,.pdf" required></label></div></div>').join('');
}
// Extra documents (certificates and others) with a name the user writes: up to 5 per employee.
const EXTRA_MAX = 5;
const isExtra = d => ['certificate', 'other'].includes(d.kind);
const XKINDS = ['certificate', 'contract', 'insurance', 'medical', 'driving_license', 'visa', 'labour_card', 'other'];
const extraRow = () => '<div class="fr xdoc"><label class="fld"><span>نوع المستند</span><select class="xd-k">' + XKINDS.map(k => '<option value="' + k + '">' + EDOC[k] + '</option>').join('') + '</select></label><label class="fld"><span>اسم المستند</span><input class="xd-t" placeholder="مثال: شهادة البكالوريوس"></label><label class="fld"><span>تاريخ الانتهاء (اختياري)</span><input class="xd-e" type="date"></label><label class="fld"><span>الملف</span><input class="xd-f" type="file" accept="image/*,.pdf"></label><div style="display:flex;align-items:flex-end"><button type="button" class="btn sm bad" style="width:auto" data-act="delXrow">× إزالة</button></div></div>';
function empForm(id) {
  const e = id ? EMP(id) : { cat: 'site', status: 'active' };
  const t = (k, l, v, x) => '<label class="fld"><span>' + l + '</span><input id="em-' + k + '" value="' + esc(v || '') + '"' + (x || '') + '></label>';
  const sel = (k, l, o, v, none) => '<label class="fld"><span>' + l + '</span><select id="em-' + k + '">' + (none ? '<option value="">—</option>' : '') + Object.entries(o).map(([a, b]) => '<option value="' + a + '"' + (v === a ? ' selected' : '') + '>' + (Array.isArray(b) ? b[0] : b) + '</option>').join('') + '</select></label>';
  const mgrs = Object.fromEntries(S.emps.filter(x => x.id !== id && !empLeft(x)).map(x => [x.id, x.name]));
  const accs = Object.fromEntries(S.profiles.filter(u => !S.emps.some(x => x.profile === u.id && x.id !== id)).map(u => [u.id, u.full_name + (u.username ? ' (' + u.username + ')' : '')]));
  modal(id ? 'تعديل بيانات ' + e.name : 'موظف جديد', ('<form class="f" data-form="emp" data-v="' + (id || '') + '">' +
    '<b class="small">البيانات الشخصية</b><div class="fr">' + t('name', 'الاسم الكامل بالإنجليزي (مثل الجواز أو البطاقة الشخصية)', (e.name || '').toUpperCase(), ' required dir="ltr" lang="en" autocapitalize="characters" spellcheck="false" pattern="[A-Z][A-Z .\'\-]*" title="بالحروف الإنجليزية فقط" placeholder="MOHAMMED AHMED AL DHAKHRI"') + t('nameAr', 'الاسم بالعربي', e.nameAr) + '</div>' +
    '<div class="fr">' + sel('nat', 'الجنسية', withCur(NATS, e.nat), e.nat, true) + sel('gender', 'الجنس', { m: 'ذكر', f: 'أنثى' }, e.gender, true) + t('birth', 'تاريخ الميلاد', e.birth, ' type="date"') + '</div>' +
    '<div class="fr">' + sel('marital', 'الحالة الاجتماعية', withCur(MARITAL, e.marital), e.marital, true) + '</div>' +
    (id ? '' : '<b class="small">مستندات الهوية (إلزامية)</b><div id="em-ids">' + idDocsBlock('') + '</div>' +
      '<b class="small">مستندات إضافية (اختياري، حتى ' + EXTRA_MAX + ')</b><div id="em-xdocs"></div><div><button type="button" class="btn sm" data-act="addXdoc">+ مستند إضافي</button></div>') +
    '<b class="small">التواصل</b><div class="fr">' + t('phone', 'الهاتف', e.phone, ' dir="ltr" type="tel"') + t('email', 'البريد (اختياري)', e.email, ' dir="ltr" type="email"') + t('addr', 'العنوان', e.addr) + '</div>' +
    '<div class="fr">' + t('emName', 'شخص للطوارئ', e.emName) + t('emPhone', 'هاتف الطوارئ', e.emPhone, ' dir="ltr" type="tel"') + '</div>' +
    '<b class="small">العمل</b><div class="fr">' + t('no', 'الرقم الوظيفي', id ? e.no : nextEmpNo(), ' required dir="ltr" inputmode="numeric" pattern="[0-9]{4,10}" title="رقم من 4 إلى 10 أرقام"') + '</div><div class="fr">' + t('job', 'الوظيفة', e.job, ' required placeholder="مثال: نجار، مهندس موقع، محاسب"') + sel('dept', 'القسم', withCur(EMP_DEPTS(), e.dept), e.dept, true) + sel('cat', 'مكان العمل', EMP_CAT, e.cat) + '<div class="fld"><span>مواقع العمل (يمكن اختيار أكثر من موقع)</span><div class="chips em-sites">' + (S.sites || []).filter(w => w.active !== false || (e.sites || []).includes(w.id)).map(w => '<label class="chip"><input type="checkbox" name="em-site" value="' + w.id + '"' + ((e.sites || []).includes(w.id) ? ' checked' : '') + '> ' + esc(siteName(w)) + '</label>').join('') + '</div></div>' +
      '<label class="fld"><span>مكان البصمة من الهاتف</span><select id="em-pid"><option value="">بدون مشروع (مواقع العمل فقط)</option><optgroup label="مشروع محدد">' + S.projects.filter(p => !ended(p) || p.id === e.pid).map(p => '<option value="' + p.id + '"' + (e.pid === p.id ? ' selected' : '') + '>' + esc(pName(p)) + '</option>').join('') + '</optgroup></select></label></div><p class="small muted" style="margin:-4px 0 8px">يبصم الموظف من هاتفه داخل أي موقع من مواقع العمل المختارة. ويمكنك إضافة مشروع ليبصم فيه أيضاً.</p>' +
    '<div class="fr">' + sel('mgr', 'المسؤول المباشر', mgrs, e.mgr, true) + sel('profile', 'حساب النظام (إن وُجد)', accs, e.profile, true) + '</div>' +
    '<div class="fr">' + t('join', 'تاريخ الالتحاق', e.join, ' type="date"') + sel('ct', 'نوع العقد', EMP_CT, e.ct, true) + sel('status', 'الحالة', EMP_ST, e.status) + t('leave', 'تاريخ ترك العمل', e.leave, ' type="date"') + '</div>' +
    (id ? '' : '<label class="fld"><span>صورة الموظف (اختياري)</span><input id="em-photo" type="file" accept="image/*"></label>') +
    '<label class="fld"><span>ملاحظات</span><textarea id="em-notes">' + esc(e.notes || '') + '</textarea></label>' +
    '<div class="actions"><button class="btn pri" type="submit">' + (id ? 'حفظ التعديل' : 'إضافة الموظف') + '</button><button class="btn" type="button" data-act="close">إلغاء</button>' + (id ? '<label class="btn"><input id="em-photo" type="file" accept="image/*" hidden>تغيير الصورة</label>' : '') + '</div></form>').replace(id ? '<select id="em-nat">' : '<select id="em-nat">', id ? '<select id="em-nat">' : '<select id="em-nat" required>'), 'wide');
}
function edocForm(empId, docId, renewOf, extra) {
  const d = docId ? S.edocs.find(x => x.id === docId) : renewOf ? { kind: renewOf.kind, title: renewOf.title, no: renewOf.no } : { kind: extra ? 'other' : 'passport' };
  const e = EMP(empId || d.emp);
  modal((renewOf ? 'تجديد ' : docId ? 'تعديل ' : 'مستند جديد · ') + (renewOf || docId ? EDOC[d.kind] + ' · ' : '') + e.name, '<form class="f" data-form="edoc" data-emp="' + e.id + '" data-v="' + (docId || '') + '" data-renew="' + (renewOf ? renewOf.id : '') + '">' +
    '<div class="fr"><label class="fld"><span>نوع المستند</span><select id="ed-k">' + Object.entries(EDOC).map(([k, l]) => '<option value="' + k + '"' + (d.kind === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label><label class="fld"><span>اسم المستند' + (isExtra(d) ? '' : ' (اختياري)') + '</span><input id="ed-t" value="' + esc(d.title || '') + '"' + (isExtra(d) ? ' required placeholder="مثال: شهادة البكالوريوس"' : '') + '></label></div>' +
    '<div class="fr"><label class="fld"><span>رقم المستند</span><input id="ed-no" dir="ltr" value="' + esc(d.no || '') + '"></label><label class="fld"><span>تاريخ الإصدار</span><input id="ed-i" type="date" value="' + (renewOf ? iso(today) : d.issue || '') + '"></label><label class="fld"><span>تاريخ الانتهاء</span><input id="ed-e" type="date" value="' + (renewOf ? '' : d.exp || '') + '"' + (renewOf ? ' required' : '') + '></label></div>' +
    '<label class="fld"><span>' + (docId && d.file ? 'استبدال النسخة (اختياري)' : 'نسخة المستند') + '</span><input id="ed-f" type="file" accept="image/*,.pdf"></label>' +
    (renewOf ? '<p class="hint">يُحفظ المستند القديم بحالة "تم التجديد" ويصبح الجديد هو الساري.</p>' : '') +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
function payForm(empId) {
  const e = EMP(empId), p = empPay(empId) || {};
  const n = (k, l) => '<label class="fld"><span>' + l + ' (ر.ع)</span><input id="py-' + k + '" type="number" min="0" step="0.001" value="' + (p[k] != null ? p[k] : '') + '"></label>';
  modal('راتب ' + e.name, '<form class="f" data-form="epay" data-v="' + empId + '"><div class="fr">' + n('basic', 'الراتب الأساسي') + n('housing', 'بدل السكن') + '</div><div class="fr">' + n('transport', 'بدل المواصلات') + n('other', 'بدلات أخرى') + '</div>' +
    '<div class="fr"><label class="fld"><span>البنك</span><input id="py-bank" value="' + esc(p.bank || '') + '"></label><label class="fld"><span>IBAN</span><input id="py-iban" dir="ltr" value="' + esc(p.iban || '') + '"></label></div>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
// Employee photos are private files: fetch a short-lived link after the page is drawn.
async function loadPhotos() {
  for (const img of document.querySelectorAll('img[data-sp]:not([src])')) {
    try { const { data } = await sb.storage.from('attachments').createSignedUrl(img.dataset.sp, 600); if (data) img.src = data.signedUrl; } catch (x) { }
  }
}
/* ---------- face attendance ----------
   The face is read on the device (face-api.js, models in vendor/face-api). Only the 128-number face
   signature, the GPS fix and a small snapshot go to the server, which finds the employee (att_punch). */
let FA = null;
async function faceApi() {
  if (FA) return FA;
  if (!window.faceapi) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/face-api/face-api.js?v=1'; s.onload = ok; s.onerror = () => no(new Error('تعذّر تحميل برنامج التعرف على الوجه')); document.head.appendChild(s); });
  const f = window.faceapi, m = 'vendor/face-api/model';
  await Promise.all([f.nets.tinyFaceDetector.loadFromUri(m), f.nets.faceLandmark68Net.loadFromUri(m), f.nets.faceRecognitionNet.loadFromUri(m)]);
  FA = f; return f;
}
// A delete that the database refused returns no error and no rows; say so instead of pretending it worked.
const delOk = q => q.then(r => r.error || (r.data && r.data.length) ? r : { data: null, error: { message: 'لم يتم الحذف: لا تملك صلاحية حذف هذا السجل، أو أنه حُذف مسبقاً.' } });
// Face status per employee + faces that look like another employee's (one face must belong to one person).
async function loadFaces() {
  const [r, c] = await Promise.all([sb.rpc('face_status'), sb.rpc('face_clashes')]);
  S.faces = {}; (r.data || []).forEach(x => { S.faces[x.employee_id] = x; });
  S.faceClash = {}; (c.data || []).forEach(x => { (S.faceClash[x.a] = S.faceClash[x.a] || []).push(x.b); (S.faceClash[x.b] = S.faceClash[x.b] || []).push(x.a); });
}
const faceOpts = () => new FA.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.45 });
// Check mode: 'fast' (default) records as soon as a single face looks at the camera for a moment;
// 'turn' (optional, kiosk setting) also asks the person to turn their head both ways first.
// Liveness (2026-12-27, Mohamed: a photo must never pass): default = one random head turn, then face the camera.
const liveMode = () => { const m = localStorage.getItem('att-live'); return m === 'turn' || m === 'fast' ? m : 'challenge'; };
// One step of the check for a detected face. st keeps state between frames. Returns [ready, message, cls].
function liveStep(st, f, v) {
  const w = f.detection.box.width / v.videoWidth, y = faceYaw(f.landmarks);
  if (w < .12) { st.n = 0; return [false, 'قرّب أكثر من الكاميرا']; }
  if (liveMode() === 'challenge') {
    // A small head movement either way, measured against the person's own starting pose. Turning a flat photo
    // does not change the nose-to-eyes ratio, so a photo cannot pass; a real head passes in a moment.
    if (!st.f0) { if (Math.abs(y - .5) <= .16) { st.f0 = true; st.y0 = y; } else return [false, 'انظر إلى الكاميرا', 'go']; }
    if (!st.t) { if (Math.abs(y - st.y0) >= .08) { st.t = true; st.n = 0; } else return [false, 'حرّك رأسك قليلاً', 'go']; }
    if (Math.abs(y - st.y0) > .06 && Math.abs(y - .5) > .16) { st.n = 0; return [false, 'انظر إلى الكاميرا', 'go']; }
    return [true, 'لحظة…', 'go'];
  }
  if (liveMode() === 'turn') {
    if (y < .36) st.l = true; if (y > .64) st.r = true;
    if (!(st.l && st.r)) return [false, st.l || st.r ? 'أحسنت، والآن إلى الجهة الأخرى' : 'حرّك رأسك يميناً ويساراً بهدوء', 'go'];
  }
  if (Math.abs(y - .5) > .14) { st.n = 0; return [false, 'انظر إلى الكاميرا مباشرة', 'go']; }
  st.n = (st.n || 0) + 1;
  return st.n >= (st.t ? 1 : 2) ? [true, 'لحظة…', 'go'] : [false, 'اثبت قليلاً…', 'go'];
}
// Fast path (2026-12-27): the signature is read once on the first frontal frame (while the person is asked to turn)
// and once on the frontal frame after the turn. Both must be the same face, so nobody can swap in a photo mid-check.
const liveNeedDesc = st => liveMode() === 'challenge' && (!st.d1 || st.t);
function liveFeed(st, f) { if (f.descriptor && st.f0 && !st.t && !st.d1) st.d1 = f.descriptor; }
function liveFinish(st, f) {
  if (!st.d1 || !f.descriptor) return null;
  let d = 0; for (let k = 0; k < 128; k++) d += (st.d1[k] - f.descriptor[k]) ** 2;
  if (Math.sqrt(d) > .5) return false;
  return descArr(st.d1.map((x, k) => (x + f.descriptor[k]) / 2));
}
// Warm the face models up (first run compiles them), so the first real check is quick.
let faceWarm = null;
const faceReady = () => faceWarm || (faceWarm = faceApi().then(async f => {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#b98'; g.fillRect(0, 0, 160, 160);
    await f.detectAllFaces(c, faceOpts());
    const c2 = document.createElement('canvas'); c2.width = c2.height = 150; c2.getContext('2d').drawImage(c, 0, 0, 150, 150);
    await f.nets.faceLandmark68Net.detectLandmarks(c2); await f.nets.faceRecognitionNet.computeFaceDescriptor(c2);
  } catch (x) { }
  return f;
}).catch(e => { faceWarm = null; throw e; }));
const faceRead = async (v, desc) => { const t = FA.detectAllFaces(v, faceOpts()).withFaceLandmarks(); return desc ? await t.withFaceDescriptors() : await t; };
// Head turn: where the nose tip sits between the outer eye corners (about 0.5 when facing the camera).
const faceYaw = lm => { const p = lm.positions, l = p[36], r = p[45], n = p[30]; return (n.x - l.x) / ((r.x - l.x) || 1); };
const descArr = d => Array.from(d, x => Math.round(x * 1e5) / 1e5);
async function camStart(video) {
  camStop();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('الجهاز أو المتصفح لا يدعم الكاميرا');
  const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  ui.cam = st; video.srcObject = st; await video.play(); return st;
}
function camStop() { if (ui.cam) { ui.cam.getTracks().forEach(t => t.stop()); ui.cam = null; } }
function snap(video, w) { const c = document.createElement('canvas'), s = w / (video.videoWidth || w); c.width = w; c.height = Math.round((video.videoHeight || w * .75) * s); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height); return c; }
const camErr = e => /Permission|NotAllowed/i.test(e && (e.name + e.message)) ? 'اسمح للمتصفح باستخدام الكاميرا (من إعدادات الموقع) ثم أعد المحاولة.' : errMsg(e);
const hm = d => { const x = new Date(d); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };

// HR registers an employee's face: written consent first, then 5 samples from the camera.
function faceEnroll(empId) {
  const e = EMP(empId); if (!e) return;
  ui.enr = { emp: empId, samples: [], busy: false };
  const acc = e.profile ? S.profiles.find(u => u.id === e.profile) : null, askPhone = me.role === 'admin' && acc && acc.role !== 'admin' && !userCan(acc, 'att.phone');
  modal('تسجيل بصمة الوجه · ' + esc(e.name), '<form class="f" data-form="face" data-emp="' + e.id + '"' + (askPhone ? ' data-acc="' + acc.id + '"' : '') + '>' +
    (askPhone ? '<label class="mfa-rem sub-card" style="margin:0"><input type="checkbox" id="fc-phone" checked> السماح له بتسجيل الحضور ببصمة وجهه من هاتفه</label>' : '') +
    '<div class="sub-card"><label class="mfa-rem" style="margin:0"><input type="checkbox" id="fc-ok" required> الموظف وافق كتابياً على استخدام بصمة وجهه لتسجيل الحضور فقط</label>' +
    '<div class="fr"><label class="fld"><span>تاريخ الموافقة</span><input id="fc-d" type="date" value="' + iso(new Date()) + '" required></label><label class="fld"><span>نسخة الموافقة الموقّعة (اختياري)</span><input id="fc-f" type="file" accept="image/*,.pdf"></label></div></div>' +
    '<div class="fcam"><video id="fc-v" playsinline muted></video><div class="fcam-dots" id="fc-dots">' + '<i></i>'.repeat(5) + '</div></div>' +
    '<p class="small muted" id="fc-msg">جاري تشغيل الكاميرا…</p>' +
    '<div class="actions"><button class="btn pri" type="submit" id="fc-save" disabled>حفظ البصمة</button><button class="btn" type="button" data-act="faceRetry">إعادة الالتقاط</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>', 'wide');
  enrollRun();
}
async function enrollRun() {
  const v = document.getElementById('fc-v'), msg = t => { const m = document.getElementById('fc-msg'); if (m) m.textContent = t; };
  try { await faceApi(); await camStart(v); } catch (x) { msg(camErr(x)); return; }
  const n = ui.enr; n.samples = []; let last = 0;
  msg('اطلب من الموظف النظر إلى الكاميرا وتحريك رأسه قليلاً يميناً ويساراً ببطء…');
  while (ui.enr === n && document.getElementById('fc-v') && n.samples.length < 5) {
    const r = await faceRead(v, true).catch(() => []);
    if (r.length === 1 && Date.now() - last > 500) {
      const f = r[0], w = f.detection.box.width / v.videoWidth;
      if (w < .2) msg('قرّب الوجه من الكاميرا');
      else if (f.detection.score < .7) msg('الإضاءة ضعيفة أو الوجه غير واضح');
      else { n.samples.push(descArr(f.descriptor)); last = Date.now(); document.querySelectorAll('#fc-dots i').forEach((d, i) => d.classList.toggle('on', i < n.samples.length)); msg('تم ' + n.samples.length + ' من 5'); }
    } else if (r.length > 1) msg('يجب أن يكون أمام الكاميرا شخص واحد فقط');
    await new Promise(z => setTimeout(z, 150));
  }
  if (ui.enr === n && n.samples.length >= 5) { camStop(); msg('تم التقاط البصمة. اضغط حفظ.'); const b = document.getElementById('fc-save'); if (b) b.disabled = false; }
}

// Waits for one live face: the person turns the head both ways, then looks at the camera. Returns its signature and a snapshot.
// Average three reads of the frontal face: a steadier signature and fewer wrong matches.
async function steadyDesc(v, alive) {
  const ds = [];
  for (let i = 0; i < 3 && (!alive || alive()); i++) { const full = await faceRead(v, true).catch(() => []); if (full.length === 1 && Math.abs(faceYaw(full[0].landmarks) - .5) <= .16) ds.push(full[0].descriptor); }
  if (ds.length < 2) return null;
  const avg = new Float32Array(128); ds.forEach(d => d.forEach((x, k) => { avg[k] += x / ds.length; })); return descArr(avg);
}
async function liveCapture(v, msg, alive, ms) {
  const st = {}, t0 = Date.now();
  while (alive() && Date.now() - t0 < (ms || 20000)) {
    const f = await faceRead(v, liveNeedDesc(st)).catch(() => []);
    if (!f.length) { st.n = 0; msg('ضع وجهك داخل الدائرة'); }
    else if (f.length > 1) { st.n = 0; msg('شخص واحد فقط أمام الكاميرا', 'warn'); }
    else {
      const [ok, t] = liveStep(st, f[0], v); msg(t); liveFeed(st, f[0]);
      if (ok) {
        const fin = liveFinish(st, f[0]);
        if (fin) return { desc: fin };
        if (fin === false) { for (const k in st) delete st[k]; msg('شخص واحد فقط أمام الكاميرا', 'warn'); }
        else { const desc = await steadyDesc(v, alive); if (desc) return { desc }; st.n = 0; }
      }
    }
    await new Promise(z => requestAnimationFrame(() => z()));
  }
  return st.f0 && !st.t ? { fail: 'turn' } : null;
}
/* Punch from the employee's own phone (att.phone): their own face only, with GPS. */
function vPunch() {
  if (!can('att.phone')) return '<div class="empty">تتطلب البصمة من الهاتف صلاحية من مدير النظام.</div>';
  const m = ui.punch || (ui.punch = { me: null, busy: false });
  if (!m.me && !m.loading) { m.loading = true; sb.rpc('att_me').then(r => { m.loading = false; m.me = r.data || { none: true }; render(); }); }
  let h = '<div class="head"><div class="t"><h1>بصمتي</h1><span class="muted">سجّل حضورك وانصرافك ببصمة الوجه من هاتفك. يجب أن تكون في موقع العمل وأن يكون نظام تحديد الموقع (GPS) مفعّلاً.</span></div></div>';
  if (!m.me) return h + '<div class="loading">جاري التحميل...</div>';
  if (m.me.none || !m.me.emp) return h + '<div class="card"><p>حسابك غير مرتبط بملف موظف. يمكن للموارد البشرية ربطه من ملفك (حساب البرنامج).</p></div>';
  if (!m.me.face) return h + '<div class="card"><p>بصمة وجهك غير مسجلة. تسجّلها الموارد البشرية من ملفك بعد موافقتك.</p></div>';
  // Opening the page starts the camera at once (models are warmed up in the background).
  if (!m.auto && !m.busy) { m.auto = true; setTimeout(() => punchGo(), 30); } else faceReady().catch(() => {});
  const today = m.me.today || [], last = today[today.length - 1], next = last && last.kind === 'in' ? 'out' : 'in';
  const nm = titleCase(m.me.name || ''), rs = m.res;
  h += '<div class="card punch"><div class="pc-who">' + avatar(nm) + '<div><b>' + esc(nm) + '</b><span>الرقم الوظيفي <bdi dir="ltr">' + esc(m.me.no || '—') + '</bdi></span></div></div>' +
    (rs && !m.busy ? '<div class="pc-res ' + (rs.kind === 'in' ? 'in' : 'out') + '">' + ico('check') + '<div><b>' + (rs.dup ? 'سُجّلت قبل قليل' : rs.kind === 'in' ? 'تم تسجيل الحضور' : 'تم تسجيل الانصراف') + '</b><span class="pc-t" dir="ltr">' + hm(rs.at) + '</span>' +
      '<span>' + esc(titleCase(rs.name || m.me.name || '')) + ' · <bdi dir="ltr">' + esc(rs.no || m.me.no || '') + '</bdi></span>' + (rs.place ? '<span class="small">' + esc(rs.place.trim()) + '</span>' : '') + '</div></div>' : '') +
    '<div class="fcam round" id="pc-wrap"' + (m.busy ? '' : ' hidden') + '><video id="pc-v" playsinline muted></video></div><p class="k-msg2" id="pc-msg">' + (m.msg ? esc(m.msg) : '') + '</p>' +
    (m.busy ? '<button class="btn" data-act="punchStop">إلغاء</button>' : '<button class="btn pri big" data-act="punchGo">' + ico('face') + (next === 'in' ? ' تسجيل الحضور' : ' تسجيل الانصراف') + '</button>') + '</div>';
  h += '<div class="card"><h2>اليوم</h2>' + (today.length ? '<table><tbody>' + today.map(a => '<tr><td>' + (a.kind === 'in' ? 'حضور' : 'انصراف') + '</td><td dir="ltr">' + hm(a.at) + '</td><td class="small">' + esc(placeName(a.project, a.site) || '') + (a.outside ? ' <span class="pill p-bad">خارج الموقع</span>' : '') + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">لم تسجّل أي بصمة اليوم.</p>') + '</div>';
  return h;
}
async function punchGo() {
  const m = ui.punch; if (m.busy) return; m.busy = true; m.res = null; m.msg = 'جاري تشغيل الكاميرا…'; render();
  const v = document.getElementById('pc-v'), msg = t => { m.msg = t; const el = document.getElementById('pc-msg'); if (el) el.textContent = t; };
  const gps = new Promise(ok => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords), () => ok(null), { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 }) : ok(null));
  try {
    await Promise.all([faceReady(), camStart(v)]);
    const cap = await liveCapture(v, msg, () => m.busy && !!document.getElementById('pc-v'));
    if (!m.busy) { camStop(); return; }
    if (!cap || !cap.desc) { camStop(); m.busy = false; m.msg = cap && cap.fail ? 'لم يكتمل التحقق. حرّك رأسك قليلاً ثم انظر إلى الكاميرا.' : 'تعذّرت قراءة الوجه. جرّب مكاناً بإضاءة أفضل.'; render(); return; }
    msg('جاري تحديد موقعك…'); const g = await gps;
    if (!g) { m.busy = false; m.msg = 'يجب تفعيل تحديد الموقع (GPS) والسماح للمتصفح باستخدامه.'; render(); return; }
    msg('جاري التسجيل…');
    // No photo is kept (Mohamed 2026-12-24): only the face match, time and place.
    let r, cap2 = cap;
    for (let i = 0; i < 3; i++) {
      const q = await sb.rpc('att_self_punch', { p_desc: cap2.desc, p_lat: g.latitude, p_lng: g.longitude, p_accuracy: g.accuracy, p_photo: null, p_device: (navigator.userAgent || '').slice(0, 80) });
      if (q.error) throw q.error; r = q.data;
      if (r.ok || r.reason !== 'mismatch' || i === 2 || !ui.cam) break;
      msg('لحظة، جارٍ إعادة القراءة…'); cap2 = await liveCapture(v, msg, () => m.busy && !!document.getElementById('pc-v'), 6000); if (!cap2 || !cap2.desc) break;
    }
    camStop();
    m.busy = false;
    m.msg = !r.ok ? punchRefused(r) : r.dup ? 'سُجّلت قبل قليل.' : (r.kind === 'in' ? 'تم تسجيل الحضور ' : 'تم تسجيل الانصراف ') + hm(r.at) + (r.place ? ' · ' + r.place.trim() : '') + '.';
    m.res = r.ok ? r : null; if (r.ok) m.msg = ''; toast(!r.ok ? punchRefused(r) : (r.dup ? 'سُجّلت قبل قليل' : r.kind === 'in' ? 'تم تسجيل الحضور ' : 'تم تسجيل الانصراف ') + (r.dup ? '' : hm(r.at)) + ' · ' + titleCase(r.name || '') + ' (' + (r.no || '') + ')', !r.ok); m.me = null; render();
  } catch (e) { camStop(); m.busy = false; m.msg = camErr(e); render(); }
}

// Coordinates from a Google Maps link (place pin !3d!4d, @lat,lng, q=/ll=/query=) or a plain "lat, lng".
const mapCoords = v => {
  try { v = decodeURIComponent(String(v || '')).trim(); } catch (x) { v = String(v || '').trim(); } const n = '(-?\\d{1,2}(?:\\.\\d+)?)', m2 = '(-?\\d{1,3}(?:\\.\\d+)?)';
  const m = v.match(new RegExp('!3d' + n + '!4d' + m2)) || v.match(new RegExp('[?&](?:q|ll|query|destination)=' + n + ',\\s*' + m2)) || v.match(new RegExp('@' + n + ',' + m2)) || v.match(new RegExp('^' + n + '\\s*[, ]\\s*' + m2 + '$'));
  if (!m) return null; const a = +m[1], b = +m[2];
  return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? [a, b] : null;
};
const kmTxt = m => m >= 1000 ? (m / 1000).toFixed(1) + ' كم' : m + ' متر';
// Why the server refused a phone punch (nothing was recorded).
const punchRefused = r => r.reason === 'outside' ? 'أنت على بعد ' + kmTxt(r.distance) + ' من موقع ' + r.place.trim() + '. البصمة مسموحة داخل الموقع فقط (' + r.radius + ' متر).'
  : r.reason === 'weak' ? 'إشارة تحديد الموقع ضعيفة (دقتها ' + r.accuracy + ' متر). انتظر قليلاً في مكان مكشوف ثم أعد المحاولة.'
  : r.reason === 'noloc' ? 'لم يُحدَّد موقع ' + r.place.trim() + ' على الخريطة بعد. تواصل مع الموارد البشرية.'
  : r.reason === 'noplace' ? 'لم يُحدَّد لك موقع للبصمة بعد. تواصل مع الموارد البشرية.'
  : 'الوجه لا يطابق بصمتك المسجلة. أعد المحاولة.';
/* The attendance screen on the site device. */
const KQ = 'att-queue';
const kq = () => { try { return JSON.parse(localStorage.getItem(KQ) || '[]'); } catch (x) { return []; } };
const kqSet = a => { try { localStorage.setItem(KQ, JSON.stringify(a.slice(-400))); } catch (x) { localStorage.setItem(KQ, JSON.stringify(a.slice(-100).map(z => ({ ...z, img: null })))); } };
const netErr = e => !navigator.onLine || /fetch|network|Load failed|timeout/i.test(String(e && (e.message || e)));
const IS_APP = /CarbonERPApp/.test(navigator.userAgent), IS_ANDROID = /Android/i.test(navigator.userAgent), IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const APK = 'app/carbon-erp.apk', APK_VER = '1.0';
const appBanner = () => IS_ANDROID && !IS_APP && location.hash !== '#mobile' && !localStorage.getItem('app-banner-x') ?
  '<div class="app-ban">' + ico('phone') + '<div><b>تطبيق Carbon للأندرويد</b><span>بصمة الوجه والنظام كاملاً من أيقونة واحدة</span></div><a class="btn sm pri" href="' + APK + '" download>تنزيل</a><button class="x" type="button" data-act="appBanX" aria-label="إغلاق">×</button></div>' : '';
function vMobile() {
  const dl = '<a class="btn pri lg" href="' + APK + '" download>' + ico('dl') + 'تنزيل التطبيق</a>';
  let h = '<div class="head"><div class="t"><h1>تطبيق الجوال</h1><span class="muted">Carbon ERP على جوالك: البصمة بالوجه والطلبات والمتابعة</span></div></div>';
  h += '<div class="mob"><div class="card mob-dl"><div class="mob-app"><img src="assets/icon-192.png" alt=""><div><b>Carbon ERP</b><span>أندرويد · الإصدار ' + APK_VER + ' · 3 ميجا</span></div></div>' +
    (IS_ANDROID ? dl + '<p class="small muted">بعد التنزيل افتح الملف من الإشعارات أو من التنزيلات.</p>'
      : IS_IOS ? '<p>على الآيفون لا حاجة للتنزيل: افتح النظام في Safari ← زر المشاركة ← "إضافة إلى الشاشة الرئيسية".</p>'
      : '<div class="mob-qr"><img src="assets/app-qr.png" alt="QR"><div><b>امسح الرمز بكاميرا الجوال</b><p class="small muted">يفتح رابط التنزيل على الجوال مباشرة.</p><a class="small" href="' + APK + '" download>أو نزّل الملف هنا وانقله إلى الجوال</a></div></div>') + '</div>' +
    '<div class="card"><h2>التثبيت في 3 خطوات</h2><ol class="mob-steps"><li><b>نزّل التطبيق</b><span>من الزر أو رمز QR.</span></li><li><b>افتح الملف واضغط تثبيت</b><span>إذا طلب الجوال ذلك، اسمح بالتثبيت من هذا المصدر (مرة واحدة فقط).</span></li><li><b>افتح Carbon وسجّل الدخول</b><span>وافق على استخدام الكاميرا والموقع لكي تعمل البصمة.</span></li></ol></div>' +
    (!IS_IOS ? '<div class="card"><h2>إذا اختفت نافذة التثبيت</h2><p class="small muted">يفحص Google Play Protect أي تطبيق من خارج المتجر، وقد يُغلق نافذة التثبيت. التطبيق آمن وموقَّع باسم الشركة.</p><ol class="mob-steps">' +
      '<li><b>أوقف الفحص مؤقتاً</b><span>افتح متجر Play ← صورة حسابك ← Play Protect ← ⚙ ← أوقف "فحص التطبيقات باستخدام Play Protect".</span></li>' +
      '<li><b>ثبّت الملف</b><span>افتح تطبيق الملفات ← التنزيلات ← carbon-erp.apk ← تثبيت. إذا ظهرت نافذة الفحص فاختر "التفاصيل الإضافية" ثم "التثبيت على أي حال".</span></li>' +
      '<li><b>أعد تشغيل الفحص</b><span>ارجع إلى Play Protect وشغّل الفحص من جديد. التطبيق يبقى مثبتاً.</span></li></ol>' +
      '<p class="small muted">بديل سريع دون ملف: ثبّت النظام من المتصفح، فيعمل بالطريقة نفسها مع البصمة.</p><button class="btn" type="button" data-act="install">' + ico('dl') + 'تثبيت من المتصفح</button></div>' : '') +
    '<div class="card"><h2>المزايا</h2><ul class="mob-feat">' +
    [['face', 'بصمتي', 'تسجيل الحضور والانصراف ببصمة الوجه من الجوال، مع الموقع.'], ['proj', 'جهاز الموقع', 'جوال أو جهاز لوحي في الموقع يبصم عليه جميع العمال، ويعمل حتى دون اتصال بالإنترنت.'], ['bell', 'النظام كاملاً', 'الطلبات والموافقات والمشاريع بالحساب نفسه.'], ['clock', 'تحديث تلقائي', 'يصلك أي تحديث للنظام دون الحاجة إلى إعادة التنزيل.']]
      .map(([i, t, d]) => '<li>' + ico(i) + '<div><b>' + t + '</b><span>' + d + '</span></div></li>').join('') + '</ul></div>' +
    (!IS_ANDROID && !IS_IOS ? '<div class="card"><h2>على جهاز الكمبيوتر</h2><p class="small muted">يمكنك أيضاً تثبيت النظام على الكمبيوتر وفتحه من أيقونته.</p><button class="btn" type="button" data-act="install">' + ico('dl') + 'تثبيت على الكمبيوتر</button></div>' : '') + '</div>';
  return h;
}
const isStandalone = () => IS_APP || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installEvt = e; });
const SITE = id => (S.sites || []).find(x => x.id === id);
const siteName = w => w ? w.name + (w.city ? ' - ' + w.city : '') : '';
const placeName = (pid, sid) => pid ? pName(P(pid)) : siteName(SITE(sid));
const SITE_KIND = { office: 'مكتب', workshop: 'ورشة', store: 'مخزن', other: 'أخرى' };
const kioskOnly = () => !!me && me.role !== 'admin' && can('att.kiosk');
function vKiosk() {
  const k = ui.kiosk || (ui.kiosk = { site: JSON.parse(localStorage.getItem('att-site') || 'null'), sites: null });
  if (!k.site) {
    if (!k.sites) { k.sites = []; sb.rpc('kiosk_sites').then(r => { k.sites = r.data || []; if (r.error) toast(errMsg(r.error), true); render(); }); }
    return '<div class="kiosk"><div class="k-setup"><img src="assets/mark.svg" alt="" class="k-logo"><h1>جهاز الحضور</h1><p class="muted">اختر الموقع الذي سيُستخدم فيه هذا الجهاز. يُختار مرة واحدة فقط.</p>' +
      '<form class="f" data-form="kioskSite"><label class="fld"><span>المشروع</span><select id="ks-p" required><option value="">—</option>' + k.sites.map(s => '<option value="' + s.id + '">' + esc(s.short_name || s.name) + '</option>').join('') + '</select></label>' +
      (localStorage.getItem('att-pin') ? '' : '<label class="fld"><span>رمز المسؤول (4 إلى 8 أرقام)</span><input id="ks-pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" dir="ltr"' + (can('att.enroll') ? ' required' : '') + ' autocomplete="off"></label><p class="small muted" style="margin:0">يحتاجه المسؤول لفتح الإعدادات وإضافة بصمات العمال من الجهاز، ولا يُعطى للعمال.</p>') +
      '<div class="actions"><button class="btn pri" type="submit">ابدأ</button>' + (kioskOnly() ? '<button class="btn" type="button" data-act="logout">خروج</button>' : '<a class="btn" href="#att">رجوع</a>') + '</div></form>' +
      '<p class="small muted">' + (k.sites.length && !k.sites.some(s => s.att_lat != null) ? 'ملاحظة: لا يوجد موقع محدد إحداثياته للحضور. حدده من صفحة الحضور ← مواقع الحضور، وإلا ستُسجَّل البصمات دون التحقق من الموقع.' : '') + '</p></div>' + langBtn() + '</div>';
  }
  return '<div class="kiosk"><header class="k-top"><img src="assets/mark-light.svg" alt="" class="k-logo"><div class="k-site"><b>' + esc(k.site.short_name || k.site.name) + '</b><span id="k-gps" class="small">جاري تحديد الموقع…</span></div>' +
    '<div class="k-clock"><b id="k-time"></b><span id="k-date"></span></div><button class="k-cfg" type="button" data-act="kioskCfg" title="الإعدادات">⚙</button></header>' +
    '<main class="k-stage"><video id="k-v" playsinline muted></video><div class="k-ring" id="k-ring"></div><div class="k-msg" id="k-msg">جاري التشغيل…</div><div class="k-res" id="k-res" hidden></div></main>' +
    '<footer class="k-ft"><span id="k-q"></span><span>قف أمام الكاميرا</span></footer></div>';
}
const pinHash = async p => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('carbon-kiosk:' + (me && me.id) + ':' + p)))].map(b => b.toString(16).padStart(2, '0')).join('');
function kioskMenu() {
  modal('إعدادات جهاز الحضور', '<div class="kmenu">' + (can('att.enroll') ? '<button class="btn pri big" type="button" data-act="kioskEnroll">' + ico('face') + ' إضافة بصمة موظف</button>' : '<p class="small muted">إضافة البصمات من الجهاز تحتاج صلاحية "يسجل بصمات العمال من جهاز الموقع".</p>') +
    '<button class="btn" type="button" data-act="kioskSiteChange">تغيير المشروع</button><button class="btn" type="button" data-act="logout">تسجيل خروج الجهاز</button><button class="btn" type="button" data-act="close">العودة إلى البصمة</button></div>');
}
// The supervisor registers a worker's face on the site device: only people HR added and who have no face yet.
async function kioskEnroll() {
  kioskStop(); document.getElementById('layer').innerHTML = '';
  const { data, error } = await sb.rpc('kiosk_employees'); if (error) { toast(errMsg(error), true); render(); return; }
  const list = (data || []).filter(x => !x.has_face);
  ui.enr = { emp: null, samples: [] };
  modal('إضافة بصمة موظف', '<form class="f" data-form="kface"><label class="fld"><span>الموظف</span><select id="kf-e" required><option value="">—</option>' + list.map(x => '<option value="' + x.id + '">' + esc(x.full_name) + ' (' + esc(x.emp_no) + ')' + (x.job_title ? ' · ' + esc(x.job_title) : '') + '</option>').join('') + '</select></label>' +
    (list.length ? '' : '<p class="small muted">جميع الموظفين المسجلين لديهم بصمة. يضيف قسم الموارد البشرية الموظف الجديد أولاً.</p>') +
    '<label class="mfa-rem" style="margin:0"><input type="checkbox" id="fc-ok" required> الموظف وافق على استخدام بصمة وجهه لتسجيل الحضور فقط</label>' +
    '<div class="fcam"><video id="fc-v" playsinline muted></video><div class="fcam-dots" id="fc-dots">' + '<i></i>'.repeat(5) + '</div></div><p class="small muted" id="fc-msg">جاري تشغيل الكاميرا…</p>' +
    '<div class="actions"><button class="btn pri" type="submit" id="fc-save" disabled>حفظ البصمة</button><button class="btn" type="button" data-act="faceRetry">إعادة الالتقاط</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>', 'wide');
  enrollRun();
}
function kioskStop() { const k = ui.kiosk; if (k) { k.on = false; clearInterval(k.clk); clearInterval(k.sync); if (k.geo != null) navigator.geolocation.clearWatch(k.geo); if (k.lock) k.lock.release().catch(() => { }); k.lock = null; } camStop(); }
async function kioskStart() {
  const k = ui.kiosk; if (!k || !k.site || k.on) return;
  k.on = true; k.ph = 'idle';
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { k.wl = l; }).catch(() => {});
  const v = document.getElementById('k-v'), set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  const tick = () => { const d = new Date(); set('k-time', hm(d) + ':' + String(d.getSeconds()).padStart(2, '0')); set('k-date', fd(iso(d))); const n = kq().length; set('k-q', n ? 'بصمات بانتظار الإرسال: ' + n : (navigator.onLine ? '' : 'دون اتصال بالإنترنت: تُحفظ البصمات وتُرسل لاحقاً')); };
  tick(); k.clk = setInterval(tick, 1000);
  if (navigator.geolocation) k.geo = navigator.geolocation.watchPosition(p => { k.gps = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }; set('k-gps', 'الموقع محدد (±' + Math.round(p.coords.accuracy) + ' م)'); }, () => set('k-gps', 'الموقع غير متاح: فعّل الـ GPS'), { enableHighAccuracy: true, maximumAge: 60000 });
  try { if (navigator.wakeLock) k.lock = await navigator.wakeLock.request('screen'); } catch (x) { }
  k.sync = setInterval(kioskSync, 20000); kioskSync();
  try { set('k-msg', 'جاري تحميل برنامج الوجه…'); await Promise.all([faceReady(), camStart(v)]); } catch (x) { set('k-msg', camErr(x)); k.on = false; return; }
  set('k-msg', 'قف أمام الكاميرا');
  while (k.on && document.getElementById('k-v')) {
    try { await kioskStep(v); } catch (x) { console.warn(x); }
    await new Promise(z => setTimeout(z, 40));
  }
}
async function kioskStep(v) {
  const k = ui.kiosk, msg = (t, c) => { const m = document.getElementById('k-msg'), r = document.getElementById('k-ring'); if (m) m.textContent = t; if (r) r.className = 'k-ring ' + (c || ''); };
  if (k.ph === 'busy' || k.ph === 'res' || document.querySelector('#layer .ov')) return;
  const r = await faceRead(v, !!(k.st && k.ph === 'turn' && liveNeedDesc(k.st)));
  if (!r.length) { if (k.ph !== 'idle') { k.ph = 'idle'; } k.tries = 0; msg('قف أمام الكاميرا'); return; }
  if (r.length > 1) { k.ph = 'idle'; msg('شخص واحد فقط أمام الكاميرا', 'warn'); return; }
  if (k.ph === 'idle') { k.ph = 'turn'; k.st = {}; k.t0 = Date.now(); }
  if (Date.now() - k.t0 > 12000) { k.ph = 'idle'; msg('أعد المحاولة', 'warn'); return; }
  const [ok, t, cl] = liveStep(k.st, r[0], v); liveFeed(k.st, r[0]); if (!ok) { msg(t, cl); return; }
  k.ph = 'busy'; msg('لحظة…', 'go');
  const fin = liveFinish(k.st, r[0]);
  if (fin === false) { k.ph = 'idle'; msg('شخص واحد فقط أمام الكاميرا', 'warn'); return; }
  const desc = fin || await steadyDesc(v);
  if (!desc) { k.ph = 'idle'; return; }
  await kioskPunch({ desc, at: new Date().toISOString(), site: k.site.id, lat: k.gps && k.gps.lat, lng: k.gps && k.gps.lng, acc: k.gps && k.gps.acc });
}
async function punchSend(p, queued) {
  let photo = null;
  if (p.img) { const b = await (await fetch(p.img)).blob(); photo = 'hr/att/' + p.at.slice(0, 10) + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg'; const u = await sb.storage.from('attachments').upload(photo, b, { contentType: 'image/jpeg' }); if (u.error) throw u.error; }
  const { data, error } = await sb.rpc('att_punch', { p_desc: p.desc, p_project: p.site, p_lat: p.lat ?? null, p_lng: p.lng ?? null, p_accuracy: p.acc ?? null, p_photo: photo, p_at: queued ? p.at : null, p_device: (navigator.userAgent || '').slice(0, 80) });
  if (error) throw error; return data;
}
async function kioskPunch(p) {
  const k = ui.kiosk; let res;
  try { res = navigator.onLine ? await punchSend(p, false) : null; if (!res) throw new Error('offline'); }
  catch (e) { if (!netErr(e) && e.message !== 'offline') { kioskShow('bad', 'حدث خطأ', errMsg(e)); return; } kqSet(kq().concat([p])); kioskShow('ok', 'حُفظت البصمة', 'لا يوجد اتصال بالإنترنت حالياً، وستُرسل تلقائياً عند عودته.'); return; }
  const nm = (res.name_ar && (document.documentElement.lang || 'en') === 'ar' ? res.name_ar : titleCase(res.name || '')) + (res.no ? ' · ' + res.no : '');
  if (!res.ok && (k.tries || 0) < 2) { k.tries = (k.tries || 0) + 1; k.ph = 'turn'; k.st = { n: 0, l: true, r: true }; return; }
  k.tries = 0;
  if (!res.ok) kioskShow('bad', 'لم يتم التعرف عليك', 'تأكد من تسجيل بصمة وجهك لدى الموارد البشرية، ثم أعد المحاولة.');
  else if (res.dup) kioskShow('ok', nm, (res.kind === 'in' ? 'حضورك' : 'انصرافك') + ' مسجّل قبل قليل ' + hm(res.at));
  else kioskShow(res.outside ? 'warn' : 'ok', (res.kind === 'in' ? 'صباح الخير، ' : 'مع السلامة، ') + nm, (res.kind === 'in' ? 'تم تسجيل الحضور ' : 'تم تسجيل الانصراف ') + hm(res.at) + (res.outside ? ' · أنت خارج موقع العمل، وسُجّلت مع ملاحظة' : ''));
  k.ph = 'res';
}
function kioskShow(cls, t, sub) {
  const k = ui.kiosk, el = document.getElementById('k-res');
  if (el) { el.className = 'k-res ' + cls; el.innerHTML = '<b>' + esc(t) + '</b><span>' + esc(sub) + '</span>'; el.hidden = false; }
  try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = cls === 'bad' ? 220 : 880; o.connect(a.destination); o.start(); o.stop(a.currentTime + .15); } catch (x) { }
  k.ph = 'res'; setTimeout(() => { if (el) el.hidden = true; k.ph = 'idle'; }, 2500);
}
async function kioskSync() {
  if (!navigator.onLine || ui.kSyncing) return; const q = kq(); if (!q.length) return;
  ui.kSyncing = true;
  try { for (const p of q) { try { await punchSend(p, true); } catch (e) { if (netErr(e)) break; p.fail = (p.fail || 0) + 1; if (p.fail < 3) continue; } kqSet(kq().filter(x => x.at !== p.at)); } }
  finally { ui.kSyncing = false; }
}

/* Attendance records for HR: a day (who came, in / out, hours) or a month (days and hours per person). */
function vAtt() {
  if (!canHR()) return '<div class="empty">الحضور لأصحاب صلاحية الموارد البشرية.</div>';
  const f = ui.attF || (ui.attF = { mode: 'day', date: iso(new Date()), month: iso(new Date()).slice(0, 7), pid: '' });
  if (!f.from) { f.from = iso(new Date()).slice(0, 8) + '01'; f.to = iso(new Date()); }
  const key = f.mode + (f.mode === 'day' ? f.date : f.mode === 'range' ? f.from + f.to : f.month);
  if (ui.attKey !== key && !ui.attBusy) { ui.attBusy = true; loadAtt(key); }
  const rows = ui.attRows || [], faces = S.faces || {};
  const work = S.emps.filter(e => !empLeft(e) && e.status !== 'suspended');
  const inP = r => !f.pid || r.project_id === f.pid || r.site_id === f.pid;
  let h = '<div class="head"><div class="t"><h1>الحضور</h1><span class="muted">بصمة الوجه من أجهزة المواقع. بصمات الوجه المسجلة: ' + Object.keys(faces).length + ' من ' + work.length + ' موظف</span></div><div class="actions">' +
    (hrEdit() ? '<button class="btn" data-act="attSites">' + ico('proj') + ' مواقع الحضور</button><button class="btn" data-act="attManual">+ تسجيل يدوي</button>' : '') + (can('att.kiosk') ? '<a class="btn pri" href="#kiosk">' + ico('face') + ' شاشة البصمة</a>' : '') + '</div></div>';
  const dayLbl = fdl(f.date, true);
  h += '<div class="att-tb"><div class="seg" role="group" aria-label="العرض">' + [['day', 'يومي'], ['month', 'شهري'], ['range', 'فترة']].map(([k, l]) => '<button data-act="attMode" data-v="' + k + '" class="' + (f.mode === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
    (f.mode === 'day' ? '<div class="att-dnav"><button class="btn sm ic" data-act="attStep" data-v="-1" aria-label="اليوم السابق">‹</button><label class="att-date"><b>' + esc(dayLbl) + '</b><input id="at-date" type="date" data-nosd="1" value="' + f.date + '"></label><button class="btn sm ic" data-act="attStep" data-v="1" aria-label="اليوم التالي">›</button>' + (f.date !== iso(new Date()) ? '<button class="btn sm" data-act="attStep" data-v="0">اليوم</button>' : '') + '</div>'
      : f.mode === 'range' ? '<div class="att-dnav"><label class="att-rng"><span>من</span><input id="at-from" type="date" value="' + f.from + '"></label><label class="att-rng"><span>إلى</span><input id="at-to" type="date" value="' + f.to + '"></label>' +
        [['w', 'هذا الأسبوع'], ['m', 'هذا الشهر'], ['pm', 'الشهر الماضي']].map(([k, l]) => '<button class="btn sm" data-act="attQuick" data-v="' + k + '">' + l + '</button>').join('') + '</div>'
      : '<label class="att-date"><input id="at-month" type="month" value="' + f.month + '"></label>') +
    '<select id="at-p" class="att-p" aria-label="المكان"><option value="">كل الأماكن</option><optgroup label="مواقع الشركة">' + (S.sites || []).map(w => '<option value="' + w.id + '"' + (w.id === f.pid ? ' selected' : '') + '>' + esc(siteName(w)) + '</option>').join('') + '</optgroup><optgroup label="المشاريع">' + projOptions(f.pid) + '</optgroup></select></div>';
  if (ui.attKey !== key) return h + '<div class="loading">جاري التحميل...</div>';
  const by = {}; rows.filter(inP).forEach(r => (by[r.employee_id] = by[r.employee_id] || []).push(r));
  // The day counts only the first and the last punch (Mohamed 2026-12-24).
  const hours = list => list.length < 2 ? 0 : (new Date(list[list.length - 1].at) - new Date(list[0].at)) / 36e5;
  const flags = list => [list.some(r => r.outside) && '<span class="pill p-bad">خارج الموقع</span>', list.some(r => r.offline) && '<span class="pill p-idle">دون إنترنت</span>', list.some(r => r.source === 'manual') && '<span class="pill p-acc">يدوي</span>'].filter(Boolean).join(' ');
  const who = e => '<a class="att-who" href="#emp-' + e.id + '">' + avatar(e.name, true) + '<div><b>' + esc(titleCase(e.name)) + '</b></div></a>';
  const tchip = (t, c) => t ? '<span class="tchip ' + c + '"><i></i>' + hm(t) + '</span>' : '<span class="muted">—</span>';
  const hbar = hs => hs ? '<div class="hbar"><b>' + hs.toFixed(1) + '</b><span>ساعات</span><i><em style="width:' + Math.min(100, hs / 9 * 100).toFixed(0) + '%"></em></i></div>' : '<span class="muted">—</span>';
  if (f.mode === 'day') {
    const present = work.filter(e => by[e.id]), absent = work.filter(e => !by[e.id] && (!f.pid || (e.sites || []).includes(f.pid)));
    const left = present.filter(e => by[e.id].length > 1).length;
    h += '<div class="kpis k4">' + kpiC('users', 'g', 'الحاضرون', present.length, left ? 'منهم ' + left + ' انصرفوا' : '') + kpiC('alert', 'r', 'لم يبصموا', f.pid && !SITE(f.pid) ? '—' : absent.length, '') + kpiC('proj', 'y', 'خارج الموقع', present.filter(e => by[e.id].some(r => r.outside)).length, '') + kpiC('face', 'b', 'بصمات الوجه المسجلة', Object.keys(faces).length, 'من ' + work.length) + '</div>';
    h += '<div class="card att-card"><div class="tbl"><table class="dt att" data-name="attendance-' + f.date + '"><thead><tr><th>الرقم الوظيفي</th><th>الموظف</th><th>الحالة</th><th>دخول</th><th>خروج</th><th>ساعات العمل</th><th>المكان</th><th></th></tr></thead><tbody>' +
      present.map(e => { const l = by[e.id].sort((a, b) => a.at < b.at ? -1 : 1), fi = l[0], lo = l.length > 1 ? l[l.length - 1] : null, hs = hours(l);
        const st = lo ? '<span class="pill p-idle">انصرف</span>' : '<span class="pill p-ok">حاضر</span>';
        return '<tr><td class="eno"><bdi dir="ltr">' + esc(e.no || '') + '</bdi></td><td>' + who(e) + '</td><td>' + st + '</td><td>' + tchip(fi.at, 'in') + '</td><td>' + (lo ? tchip(lo.at, 'out') : '<span class="muted small">لم ينصرف بعد</span>') + '</td><td>' + hbar(hs) + '</td>' +
          '<td class="small">' + esc(placeName(l[0].project_id, l[0].site_id) || '—') + (flags(l) ? '<div>' + flags(l) + '</div>' : '') + '</td><td class="c"><button class="btn sm" data-act="attDay" data-v="' + e.id + '">البصمات <span class="cnt">' + l.length + '</span></button></td></tr>'; }).join('') +
      absent.map(e => '<tr class="att-abs"><td class="eno"><bdi dir="ltr">' + esc(e.no || '') + '</bdi></td><td>' + who(e) + '</td><td>' + (e.status === 'leave' ? '<span class="pill p-idle">إجازة</span>' : '<span class="pill p-bad">لم يبصم</span>') + '</td><td><span class="muted">—</span></td><td><span class="muted">—</span></td><td><span class="muted">—</span></td><td class="small muted">' + (faces[e.id] ? esc(siteName(SITE(e.site)) || '—') : 'بصمة الوجه غير مسجلة') + '</td><td></td></tr>').join('') +
      '</tbody></table></div></div>';
  } else {
    const dim = f.mode === 'range' ? Math.round((new Date(f.to + 'T12:00:00') - new Date(f.from + 'T12:00:00')) / 864e5) + 1 : new Date(+f.month.slice(0, 4), +f.month.slice(5, 7), 0).getDate();
    const tot = work.reduce((n, e) => n + ((by[e.id] || []).length ? 1 : 0), 0);
    h += '<div class="att-range">' + (f.mode === 'range' ? fdl(f.from) + ' – ' + fdl(f.to) : fdl(f.month + '-01').replace(/^\S+\s/, '')) + ' · ' + dim + ' يوم · ' + tot + ' موظف سجّلوا بصمة</div>';
    h += '<div class="card att-card"><div class="tbl"><table class="dt att" data-name="attendance-' + f.month + '"><thead><tr><th>الرقم الوظيفي</th><th>الموظف</th><th>أيام الحضور</th><th>مجموع الساعات</th><th>متوسط اليوم</th><th>ملاحظات</th><th></th></tr></thead><tbody>' +
      work.map(e => { const l = (by[e.id] || []).sort((a, b) => a.at < b.at ? -1 : 1), days = {}; l.forEach(r => { const d = iso(new Date(r.at)); (days[d] = days[d] || []).push(r); });
        const n = Object.keys(days).length, hs = Object.values(days).reduce((s, x) => s + hours(x), 0);
        return '<tr><td class="eno"><bdi dir="ltr">' + esc(e.no || '') + '</bdi></td><td>' + who(e) + '</td><td><div class="hbar"><b>' + n + '</b><span>من ' + dim + '</span><i><em style="width:' + (n / dim * 100).toFixed(0) + '%"></em></i></div></td><td>' + (hs ? '<b>' + hs.toFixed(1) + '</b> <span class="small muted">ساعة</span>' : '<span class="muted">—</span>') + '</td><td>' + (n ? hbar(hs / n) : '<span class="muted">—</span>') + '</td><td>' + (flags(l) || '<span class="muted">—</span>') + '</td><td class="c">' + (n ? '<button class="btn sm" data-act="attEmpDays" data-v="' + e.id + '">التفاصيل</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  return h;
}
// All punches of one employee on the shown day. First = check-in, last = check-out, the ones between don't count.
function attDay(empId) {
  const e = EMP(empId), d = (ui.attF || {}).date, l = (ui.attRows || []).filter(r => r.employee_id === empId && (!d || iso(new Date(r.at)) === d)).sort((a, b) => a.at < b.at ? -1 : 1), adm = me.role === 'admin';
  const src = { kiosk: 'جهاز الموقع', phone: 'الهاتف', manual: 'يدوي' };
  modal('بصمات ' + e.name, '<p class="small muted">تُحتسب أول بصمة حضوراً وآخر بصمة انصرافاً، ولا تُحتسب البصمات بينهما.' + (adm ? '' : ' الحذف لمدير النظام فقط.') + '</p><table><thead><tr><th>الوقت</th><th>النوع</th><th>المكان</th><th>المصدر</th>' + (adm ? '<th></th>' : '') + '</tr></thead><tbody>' +
    l.map((r, i) => '<tr><td dir="ltr">' + hm(r.at) + '</td><td>' + (i === 0 ? '<span class="pill p-ok">حضور</span>' : i === l.length - 1 ? '<span class="pill p-acc">انصراف</span>' : '<span class="pill p-idle">لا تُحتسب</span>') + (r.outside ? ' <span class="pill p-bad">خارج الموقع</span>' : '') + '</td><td class="small">' + esc(placeName(r.project_id, r.site_id) || '—') + '</td><td class="small">' + (src[r.source] || r.source || '') + '</td>' +
      (adm ? '<td><button class="btn sm bad" data-act="attDel" data-v="' + r.id + '">حذف</button></td>' : '') + '</tr>').join('') + '</tbody></table>');
}
// Day by day for one employee over the shown month or period: first punch, last punch, hours.
function attEmpDays(empId) {
  const e = EMP(empId), days = {};
  (ui.attRows || []).filter(r => r.employee_id === empId).sort((a, b) => a.at < b.at ? -1 : 1).forEach(r => { const d = iso(new Date(r.at)); (days[d] = days[d] || []).push(r); });
  let tot = 0;
  const rows = Object.keys(days).sort().map(d => { const l = days[d], hs = l.length > 1 ? (new Date(l[l.length - 1].at) - new Date(l[0].at)) / 36e5 : 0; tot += hs;
    return '<tr><td>' + fdl(d, true) + '</td><td><span class="tchip in"><i></i>' + hm(l[0].at) + '</span></td><td>' + (l.length > 1 ? '<span class="tchip out"><i></i>' + hm(l[l.length - 1].at) + '</span>' : '<span class="muted">—</span>') + '</td><td><b>' + (hs ? hs.toFixed(1) : '—') + '</b></td><td class="small">' + esc(placeName(l[0].project_id, l[0].site_id) || '—') + (l.some(r => r.outside) ? ' <span class="pill p-bad">خارج الموقع</span>' : '') + '</td></tr>'; }).join('');
  modal(titleCase(e.name), '<p class="small muted"><bdi dir="ltr">' + esc(e.no) + '</bdi> · ' + Object.keys(days).length + ' يوم حضور · ' + tot.toFixed(1) + ' ساعة</p><div class="tbl"><table class="dt" data-name="attendance-' + esc(e.no) + '"><thead><tr><th>التاريخ</th><th>دخول</th><th>خروج</th><th>الساعات</th><th>المكان</th></tr></thead><tbody>' + rows + '</tbody></table></div>', 'wide');
  if (typeof enhanceTables === 'function') enhanceTables();
}
async function loadAtt(key) {
  const f = ui.attF; let a, b;
  if (f.mode === 'day') { a = new Date(f.date + 'T00:00:00'); b = new Date(a); b.setDate(b.getDate() + 1); }
  else if (f.mode === 'range') { a = new Date(f.from + 'T00:00:00'); b = new Date(f.to + 'T00:00:00'); b.setDate(b.getDate() + 1); }
  else { a = new Date(f.month + '-01T00:00:00'); b = new Date(a); b.setMonth(b.getMonth() + 1); }
  try {
    const [r, fs] = await Promise.all([sb.from('attendance').select('*').gte('at', a.toISOString()).lt('at', b.toISOString()).order('at').limit(20000), sb.rpc('face_status')]);
    if (r.error) throw r.error; ui.attRows = r.data; S.faces = {}; (fs.data || []).forEach(x => { S.faces[x.employee_id] = x; });
    ui.attKey = key;
  } catch (e) { toast(errMsg(e), true); ui.attKey = key; ui.attRows = []; }
  ui.attBusy = false; render();
}
const wsForm = w => '<form class="f sub-card" data-form="wsite" data-v="' + (w.id || '') + '"><div class="fr"><label class="fld"><span>اسم الموقع</span><input name="n" required value="' + esc(w.name || '') + '" placeholder="مثال: المنجرة"></label><label class="fld"><span>المدينة / الولاية</span><input name="c" value="' + esc(w.city || '') + '"></label>' +
  '<label class="fld"><span>النوع</span><select name="k">' + Object.entries(SITE_KIND).map(([k, l]) => '<option value="' + k + '"' + ((w.kind || 'office') === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label></div>' +
  '<div class="fr">' + '<label class="fld"><span>رابط Google Maps أو الإحداثيات</span><input name="gmap" dir="ltr" placeholder="الصق رابط الموقع من Google Maps"></label>' + '</div><div class="fr"><label class="fld"><span>خط العرض</span><input name="lat" dir="ltr" inputmode="decimal" value="' + (w.lat ?? '') + '"></label><label class="fld"><span>خط الطول</span><input name="lng" dir="ltr" inputmode="decimal" value="' + (w.lng ?? '') + '"></label><label class="fld"><span>نصف القطر (متر)</span><input name="r" type="number" min="30" max="5000" value="' + (w.r || 200) + '"></label></div>' +
  '<div class="actions">' + (w.id ? '<label class="mfa-rem" style="margin:0"><input type="checkbox" name="act"' + (w.active !== false ? ' checked' : '') + '> فعّال</label>' : '') + '<button class="btn sm" type="button" data-act="attHere">موقعي الحالي</button><button class="btn sm pri" type="submit">' + (w.id ? 'حفظ' : 'إضافة') + '</button>' + (w.lat != null ? '<a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + w.lat + ',' + w.lng + '">عرض على الخريطة</a>' : '') + '</div></form>';
/* Company places (offices, workshops, stores): each employee belongs to one, and phone check-ins are checked against it. */
function vSites() {
  const L = S.sites || [], on = L.filter(w => w.active !== false), mapped = on.filter(w => w.lat != null), ed = hrEdit();
  const staff = id => S.emps.filter(e => (e.sites || []).includes(id) && !empLeft(e)).length;
  let h = '<div class="head"><div class="t"><h1>مواقع الشركة</h1><span class="muted">المكاتب والورش والمخازن. يُربط كل موظف بموقع منها، وتُقبل بصمته من الهاتف داخل نطاقه فقط، إلا إذا حُدّد له مشروع.</span></div>' +
    (ed ? '<div class="acts"><button class="btn pri" data-act="siteEdit">+ إضافة موقع</button></div>' : '') + '</div>';
  h += '<div class="kpis">' + kpiC('pin', 'b', 'مواقع فعّالة', on.length) + kpiC('check', 'g', 'محددة على الخريطة', mapped.length + ' <small>من ' + on.length + '</small>', on.length > mapped.length ? 'المواقع غير المحددة لا تُقبل فيها البصمة' : '', on.length > mapped.length) +
    kpiC('users', 'y', 'موظفون مرتبطون بموقع', S.emps.filter(e => (e.sites || []).length && !empLeft(e)).length + ' <small>من ' + S.emps.filter(e => !empLeft(e)).length + '</small>') + '</div>';
  h += '<div class="card"><div class="tbl"><table class="dt" data-name="company-sites"><thead><tr><th>الموقع</th><th>النوع</th><th>الخريطة</th><th>النطاق</th><th>الموظفون</th><th>الحالة</th><th></th></tr></thead><tbody>' +
    (L.length ? L.map(w => '<tr><td><div class="att-who"><span class="ki b site-ic">' + ico('pin') + '</span><div><b>' + esc(w.name) + '</b><span>' + esc(w.city || '') + '</span></div></div></td><td>' + (SITE_KIND[w.kind] || '') + '</td><td>' +
      (w.lat != null ? '<span class="pill p-ok">محدد</span> <a class="small" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + w.lat + ',' + w.lng + '">عرض على الخريطة</a>' : '<span class="pill p-bad">غير محدد</span>') + '</td><td>' + (w.r || 200) + ' متر</td><td><b>' + staff(w.id) + '</b></td><td>' +
      (w.active !== false ? '<span class="pill p-ok">فعّال</span>' : '<span class="pill">موقوف</span>') + '</td><td class="c">' + (ed ? '<button class="btn sm" data-act="siteEdit" data-v="' + w.id + '">تعديل</button>' : '') + '</td></tr>').join('')
      : '<tr><td colspan="7" class="empty">لا توجد مواقع بعد.</td></tr>') + '</tbody></table></div></div>';
  return h;
}
function attSites() {
  modal('مواقع الحضور', '<div class="sub-card" style="display:flex;align-items:center;gap:12px"><div style="flex:1"><b>مواقع الشركة</b><div class="small muted">المكاتب والورش والمخازن لها صفحة مستقلة.</div></div><button type="button" class="btn sm" data-act="goSites">إدارة مواقع الشركة</button></div><h3 style="margin:16px 0 0">المشاريع</h3><p class="small muted">حدّد مكان كل مشروع ونصف القطر بالأمتار. بصمة الهاتف خارج هذا النطاق تُرفض. حدّد الموقع بإحدى طريقتين: اضغط "موقعي الحالي" وأنت في الموقع، أو الصق رابط الموقع من Google Maps.</p>' +
    S.projects.filter(p => !ended(p)).map(p => '<form class="f sub-card" data-form="attSite" data-v="' + p.id + '"><b>' + esc(pName(p)) + '</b><div class="fr">' + '<label class="fld"><span>رابط Google Maps أو الإحداثيات</span><input name="gmap" dir="ltr" placeholder="الصق رابط الموقع من Google Maps"></label>' + '</div><div class="fr"><label class="fld"><span>خط العرض</span><input name="lat" dir="ltr" inputmode="decimal" value="' + (p.attLat ?? '') + '"></label><label class="fld"><span>خط الطول</span><input name="lng" dir="ltr" inputmode="decimal" value="' + (p.attLng ?? '') + '"></label><label class="fld"><span>نصف القطر (متر)</span><input name="r" type="number" min="30" max="5000" value="' + (p.attR || 300) + '"></label></div>' +
      '<div class="actions">' + '<button class="btn sm" type="button" data-act="attHere">موقعي الحالي</button><button class="btn sm pri" type="submit">حفظ</button>' + (p.attLat != null ? '<a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + p.attLat + ',' + p.attLng + '">عرض على الخريطة</a>' : '') + '</div></form>').join(''), 'wide');
}
function attManual() {
  const work = S.emps.filter(e => !empLeft(e));
  const now = new Date(), loc = iso(now) + 'T' + hm(now);
  modal('تسجيل حضور يدوي', '<form class="f" data-form="attManual"><div class="fr"><label class="fld"><span>الموظف</span><select id="am-e" required><option value="">—</option>' + work.map(e => '<option value="' + e.id + '">' + esc(e.name) + ' (' + esc(e.no) + ')</option>').join('') + '</select></label>' +
    '<label class="fld"><span>النوع</span><select id="am-k"><option value="in">حضور</option><option value="out">انصراف</option></select></label></div><div class="fr"><label class="fld"><span>الوقت</span><input id="am-t" type="datetime-local" value="' + loc + '" required></label>' +
    '<label class="fld"><span>المشروع</span><select id="am-p"><option value="">—</option>' + projOptions('') + '</select></label></div><label class="fld"><span>السبب</span><input id="am-n" required placeholder="مثال: الجهاز كان عطلان"></label>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}

/* ---------- my requests: everything I sent, where it is and with whom ---------- */
function vMine() {
  const all = ui.mineAll, rows = [];
  const add = (o) => { if (all || o.open) rows.push(o); };
  S.requests.filter(r => r.byId === me.id).forEach(r => { const a = reqAt(r), si = stageInfo(r);
    add({ open: !!a, t: r.date, kind: 'طلب مواد', no: r.no, pid: r.pid, what: (r.items[0] ? r.items[0].d : '') + (r.items.length > 1 ? ' +' + (r.items.length - 1) : ''), amt: reqAmt(r), st: si, at: a, go: 'r-' + r.id,
      steps: STAGES.filter(x => x.perm).map(x => ({ l: x.l, c: r.stage === 'done' ? 'done' : x.k === r.stage ? 'cur' : STAGES.findIndex(y => y.k === x.k) < STAGES.findIndex(y => y.k === r.stage) ? 'done' : '' })) }); });
  S.petty.filter(c => c.byId === me.id).forEach(c => {
    const a = c.status === 'pending' ? { step: 'اعتماد البيتي كاش', ppl: holders('pc.approve'), since: c.date } : c.status === 'approved' && !c.inv ? { step: 'إرفاق الفاتورة', ppl: [me], since: c.decAt } : null;
    add({ open: !!a, t: c.date, kind: 'بيتي كاش', no: c.no, pid: c.pid, what: c.d, amt: c.amt, st: c.status === 'pending' ? { l: 'بانتظار الاعتماد', c: 'p-warn' } : c.status === 'rejected' ? { l: 'مرفوض', c: 'p-bad' } : c.inv ? { l: 'معتمد · الفاتورة مرفقة', c: 'p-ok' } : { l: 'معتمد · ارفق الفاتورة', c: 'p-warn' }, at: a, go: 'p-' + c.pid, tab: 'pc' }); });
  S.variations.filter(v => v.byId === me.id).forEach(v => {
    const a = v.gm === 'pending' ? { step: 'اعتماد العمل الإضافي', ppl: holders('vo.approve'), since: v.date } : null;
    add({ open: !!a, t: v.date, kind: 'Variation Order', no: v.no, pid: v.pid, what: v.title, amt: v.amt, st: v.gm === 'pending' ? { l: 'بانتظار الاعتماد', c: 'p-warn' } : v.gm === 'approved' ? { l: 'معتمد', c: 'p-ok' } : { l: 'مرفوض', c: 'p-bad' }, at: a, go: 'p-' + v.pid, tab: 'vo' }); });
  S.projects.concat(S.pending).forEach(p => (p.boqNew || []).filter(b => b.byId === me.id).forEach(b => {
    const need = (S.perms['boq.approve'] || []).filter(r => !b.oks[r]);
    const a = b.st === 'pending' ? { step: 'موافقة ' + (need.map(r => ROLES[r]).join(' و ') || ROLES.admin), ppl: need.length ? S.profiles.filter(u => need.includes(u.role)) : holders('x'), since: b.at } : null;
    add({ open: !!a, t: b.at, kind: 'بند BOQ', no: b.c, pid: p.id, what: b.d, amt: b.t, st: b.st === 'pending' ? { l: 'بانتظار الموافقة', c: 'p-warn' } : { l: 'مرفوض', c: 'p-bad' }, at: a, go: 'p-' + p.id, tab: 'boq' }); }));
  S.pending.filter(p => p.reqBy === me.id).forEach(p => {
    const a = p.approval === 'pending' ? { step: 'اعتماد المشروع', ppl: holders('proj.approve'), since: p.reqAt } : null;
    add({ open: !!a, t: p.reqAt, kind: 'مشروع جديد', no: p.code || '', pid: p.id, what: p.name, amt: contract(p), st: p.approval === 'pending' ? { l: 'بانتظار الاعتماد', c: 'p-warn' } : { l: 'مرفوض', c: 'p-bad' }, at: a, go: 'p-' + p.id }); });
  rows.sort((x, y) => String(y.t || '').localeCompare(String(x.t || '')));
  const nOpen = rows.filter(x => x.open).length;
  let h = '<div class="head"><div class="t"><h1>طلباتي</h1><span class="muted">كل ما أرسلته: أين وصل الآن، ولدى من، ومنذ متى.</span></div></div>';
  h += '<div class="card"><div class="ch"><div class="seg"><button data-act="mineAll" data-v="" class="' + (!all ? 'on' : '') + '">قيد الإجراء</button><button data-act="mineAll" data-v="1" class="' + (all ? 'on' : '') + '">الكل</button></div></div>';
  if (!rows.length) return h + '<div class="empty">' + (all ? 'ما أرسلت أي طلب بعد.' : 'ليس لديك طلبات قيد الإجراء حالياً.') + '</div></div>';
  h += '<div class="mine">' + rows.map(x => '<div class="mi click" data-go="' + x.go + '"' + (x.tab ? ' data-tab="' + x.tab + '"' : '') + ' tabindex="0" role="link"><div class="ch"><div><span class="tag">' + x.kind + '</span> <b class="num">' + esc(x.no || '') + '</b> <span class="muted small">' + esc(pName(P(x.pid))) + ' · ' + fd(x.t) + '</span></div><span class="pill ' + x.st.c + '">' + esc(x.st.l) + '</span></div>' +
    '<div class="small" style="margin:4px 0">' + esc(x.what || '') + (x.amt ? ' · <b class="num">' + moneyRaw(x.amt) + '</b> ر.ع' : '') + '</div>' +
    (x.steps ? '<div class="mini">' + x.steps.map(s => '<span class="' + s.c + '" title="' + esc(s.l) + '"></span>').join('') + '</div>' : '') +
    (x.at ? '<div class="where">📍 ' + esc(x.at.step) + ' · عند <b>' + esc(x.at.ppl.length === 1 && x.at.ppl[0].id === me.id ? 'أنت' : whoNames(x.at.ppl)) + '</b> · ' + ago(x.at.since) + '</div>' : '') + '</div>').join('') + '</div>';
  return h + '</div>';
}
function vInbox() {
  const q = myQueue();
  let h = '<div class="head"><div class="t"><h1>بانتظار إجرائي</h1><span class="muted">' + ROLES[me.role] + (myDepts().length ? ' · ' + deptNames() : '') + '</span></div></div>';
  if (!q.n) return h + '<div class="card empty">لا يوجد ما ينتظر إجراءك حالياً.</div>';
  if (q.reqs.length) h += '<div class="card"><h2>طلبات المواد</h2>' + reqTable(q.reqs, true) + '</div>';
  if (q.inv.length) h += '<div class="card"><h2>بيتي كاش معتمد: ارفق الفاتورة</h2><span class="hint">تمت الموافقة على طلبك. أرفق فاتورة الشراء لإغلاق الطلب.</span>' + pettyTable(q.inv, true) + '</div>';
  if (q.pc.length) h += '<div class="card"><h2>بيتي كاش</h2>' + pettyTable(q.pc, true) + '</div>';
  if (q.projs.length) h += '<div class="card"><h2>مشاريع جديدة بانتظار موافقتك</h2><div class="tbl"><table><tbody>' + q.projs.map(p => '<tr class="click" data-go="p-' + p.id + '"><td><b>' + esc(pName(p)) + '</b><div class="muted small">' + esc(p.name) + '</div></td><td class="small">من ' + esc(nameOf(p.reqBy)) + ' · ' + p.boq.length + ' بند · ' + money(contract(p)) + ' ر.ع</td><td><span class="pill p-warn">بانتظار الموافقة</span></td></tr>').join('') + '</tbody></table></div></div>';
  if (q.vos.length) h += '<div class="card"><h2>Variation Orders بانتظار اعتمادك</h2>' + voTable(q.vos, true) + '</div>';
  if (q.rems.length) h += '<div class="card"><h2>طلبات إزالة بنود من BOQ</h2><span class="hint">البند لا يُزال من المشروع إلا بعد موافقتك.</span><div class="tbl"><table class="dt" data-name="boq-remove"><thead><tr><th>المشروع</th><th>البند</th><th>الوصف</th><th class="n">القيمة</th><th>السبب</th><th>طلبه</th><th></th></tr></thead><tbody>' +
    q.rems.map(x => '<tr><td><a href="#p-' + x.pid + '">' + esc(pName(P(x.pid))) + '</a></td><td class="num"><bdi dir="ltr">' + esc(x.c) + '</bdi></td><td class="small">' + esc(String(x.d || '').slice(0, 140)) + '</td><td class="n">' + money(x.t) + '</td><td class="small">' + esc(x.dr.reason || '') + '</td><td class="small">' + esc(nameOf(x.dr.by)) + '<div class="muted">' + fd(String(x.dr.at || '').slice(0, 10)) + '</div></td>' +
      '<td><div class="actions"><button class="btn sm pri" data-act="boqRemOk" data-v="' + x.id + '">موافقة وإزالة</button><button class="btn sm" data-act="boqRemNo" data-v="' + x.id + '">رفض</button></div></td></tr>').join('') + '</tbody></table></div></div>';
  if (q.boqs.length) h += '<div class="card"><h2>بنود BOQ مضافة بانتظار موافقتك</h2><span class="hint">البند ينضاف للمشروع بعد الموافقة عليه.</span>' + boqNewTable(q.boqs, true) + '</div>';
  if (q.sched.length) h += '<div class="card"><h2>جداول زمنية بانتظار اعتمادك</h2><div class="tbl"><table><tbody>' + q.sched.map(p => '<tr class="click" data-go="p-' + p.id + '" data-tab="time"><td><b>' + esc(pName(p)) + '</b><div class="muted small">' + esc(p.name) + '</div></td><td class="small">' + planN(p) + (p.boq.some(b => b.ps) ? ' بند' : ' مهمة') + ' · ' + fd(p.start) + ' إلى ' + fd(p.end) + '</td><td><span class="pill p-warn">مسودة</span></td></tr>').join('') + '</tbody></table></div></div>';
  return h;
}
// "الكل" ticks every department (saved as none = all). Admin, owner and GM always cover every department.
function deptChecks(id, sel, role) {
  if (role === 'admin') return '<span class="muted small">مدير النظام: جميع الصلاحيات</span>';
  if (role === 'device') return '<span class="muted small">يفتح جهاز الحضور شاشة البصمة فقط ولا يطّلع على أي بيانات أخرى، ويمكنه تسجيل وجوه العمال برمز المسؤول.</span>';
  if (['owner', 'gm', 'procurement', 'qs', 'finance'].includes(role)) return '<span class="muted small">كل الأقسام</span>';
  const all = !sel.length || Object.keys(DEPTS).every(k => sel.includes(k));
  return '<div class="dchk" id="' + id + '"><label><input type="checkbox" value="*"' + (all ? ' checked' : '') + '> <b>الكل</b></label>' + Object.entries(DEPTS).map(([k, l]) => '<label><input type="checkbox" value="' + k + '"' + (all || sel.includes(k) ? ' checked' : '') + '> ' + l + '</label>').join('') + '</div>';
}
/* ---------- activity log (admin) ---------- */
const LOG_T = { employees: 'موظف', employee_faces: 'بصمة وجه موظف', attendance: 'حضور', work_sites: 'موقع الشركة', employee_docs: 'مستند موظف', employee_pay: 'راتب موظف', material_approvals: 'اعتماد مادة', projects: 'مشروع', boq_sections: 'قسم BOQ', boq_items: 'بند BOQ', tasks: 'مهمة', material_requests: 'طلب مواد', request_items: 'مادة في طلب', quotes: 'عرض سعر', petty_cash: 'بيتي كاش', variations: 'Variation Order', project_docs: 'مستند', profiles: 'مستخدم', suppliers: 'مورّد', client_invoices: 'فاتورة عميل', client_payments: 'مبلغ مستلم' };
const LOG_A = { insert: ['أضاف', 'p-ok'], update: ['عدّل', 'p-warn'], delete: ['حذف', 'p-bad'], login: ['سجّل دخول', 'p-idle'], logout: ['سجّل خروج', 'p-idle'], session: ['فتح البرنامج', 'p-idle'] };
const LOG_F = { name: 'الاسم', short_name: 'الاسم المختصر', client: 'العميل', type: 'النوع', client_type: 'نوع العميل', client_phone: 'هاتف العميل', client_email: 'بريد العميل', client_id_no: 'رقم البطاقة', client_id_path: 'نسخة البطاقة/السجل', client_cr: 'السجل التجاري', status: 'الحالة', stage: 'المرحلة', amount: 'المبلغ', qty: 'الكمية', unit: 'الوحدة', rate: 'سعر الوحدة', total: 'الإجمالي', start_date: 'البداية', end_date: 'النهاية', progress: 'الإنجاز %', description: 'الوصف', dept: 'القسم', depts: 'الأقسام', role: 'الدور', full_name: 'الاسم', email: 'البريد', approval: 'الاعتماد', approval_note: 'ملاحظة الاعتماد', gm_status: 'الاعتماد', gm_note: 'ملاحظة الاعتماد', client_status: 'موافقة العميل', approval_path: 'ملف الموافقة', invoice_path: 'الفاتورة', receipt_path: 'مرفق الطلب', unit_price: 'سعر الوحدة', selected: 'العرض المختار', supplier: 'المورّد', po_no: 'رقم أمر الشراء', po_date: 'تاريخ أمر الشراء', title: 'العنوان', code: 'الرقم', no: 'الرقم', governorate: 'المحافظة', wilayat: 'الولاية', location_note: 'تفاصيل الموقع', stop_reason: 'سبب التوقف', schedule_status: 'حالة الجدول', need_by: 'مطلوب قبل', note: 'ملاحظة', decision_note: 'ملاحظة القرار', terms: 'الشروط', delivery_days: 'أيام التوريد', kind: 'النوع', path: 'الملف', section_code: 'القسم', prior_spent: 'مصروف سابق', del_req: 'طلب الإزالة', removed_at: 'تاريخ الإزالة', removed_by: 'أزاله', decide_note: 'ملاحظة القرار', oks: 'الموافقات', emp_no: 'الرقم الوظيفي', name_ar: 'الاسم بالعربي', job_title: 'الوظيفة', site_id: 'موقع العمل', site_ids: 'مواقع العمل', at: 'الوقت', outside: 'خارج الموقع', source: 'المصدر', consent_on: 'تاريخ الموافقة', att_lat: 'خط العرض', att_lng: 'خط الطول', att_radius: 'نطاق البصمة (متر)', contract_value: 'قيمة العقد', username: 'اسم المستخدم', reason: 'السبب', supplier_id: 'المورد', invoice_no: 'رقم الفاتورة', invoice_date: 'تاريخ الفاتورة', profile_id: 'حساب البرنامج', manager_id: 'المسؤول المباشر', join_date: 'تاريخ الالتحاق', phone: 'الهاتف', nationality: 'الجنسية', department: 'القسم', category: 'مكان العمل'};
const LOG_SKIP = ['id', 'created_at', 'updated_at', 'project_id', 'request_id', 'requested_by', 'created_by', 'uploaded_by', 'decided_by', 'decided_at', 'gm_by', 'gm_at', 'approval_by', 'approval_at', 'requested_at', 'sort', 'boq_item_id', 'invoice_at', 'schedule_approved_by', 'schedule_approved_at'];
function logVal(k, v) {
  if (v == null || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'نعم' : 'لا';
  if (Array.isArray(v)) return v.map(x => DEPTS[x] || x).join('، ') || '—';
  if (/_path$/.test(k) || k === 'path') return '📎 ملف';
  if (k === 'del_req' && typeof v === 'object') return (v.ok_at ? 'موافق عليه · ' : 'مطلوب · ') + (v.reason || '');
  if (k === 'oks' && typeof v === 'object') return Object.keys(v).map(x => ROLES[x] || x).join('، ') || '—';
  if (/_by$|_id$/.test(k) && typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v)) { const pr = S.profiles.find(x => x.id === v), em = (S.emps || []).find(x => x.id === v), su = (S.suppliers || []).find(x => x.id === v), st = typeof SITE === 'function' && SITE(v); return pr ? pr.full_name : em ? em.name : su ? su.name : st ? siteName(st) : '—'; }
  if (typeof v === 'object') { const t = JSON.stringify(v); return t.length > 120 ? t.slice(0, 118) + '…' : t; }
  if (k === 'role') return ROLES[v] || v;
  if (k === 'dept' || k === 'section_dept') return DEPTS[v] || v;
  if (k === 'stage') { const st = STAGES.find(x => x.k === v); return st ? st.l : v === 'rejected' ? 'مرفوض' : v === 'done' ? 'منتهي' : v; }
  const W = { pending: 'بانتظار', approved: 'معتمد', rejected: 'مرفوض', active: 'جاري', stopped: 'متوقف', done: 'منجز', closed: 'مغلق', draft: 'مسودة', gov: 'حكومي', private: 'خاص', company: 'شركة', individual: 'فرد' };
  if (W[v]) return W[v];
  if (typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v))) return /amount|total|rate|price|spent/.test(k) ? money(+v) : String(v);
  if (/^\d{4}-\d{2}-\d{2}/.test(String(v))) return fd(String(v).slice(0, 10));
  const t = String(v); return t.length > 120 ? t.slice(0, 118) + '…' : t;
}
function logDevice(ua) {
  if (!ua) return '';
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
  return [os, br].filter(Boolean).join(' · ');
}
function logDetails(r) {
  const c = r.changes || {};
  if (r.action === 'update') return Object.keys(c).filter(k => !LOG_SKIP.includes(k) || k === 'progress').map(k => '<div class="lg-diff"><span class="lg-f">' + esc(LOG_F[k] || k) + '</span><span class="lg-old">' + esc(logVal(k, c[k][0])) + '</span><span class="lg-arr">→</span><span class="lg-new">' + esc(logVal(k, c[k][1])) + '</span></div>').join('');
  if (r.action === 'insert' || r.action === 'delete') {
    const ks = Object.keys(c).filter(k => !LOG_SKIP.includes(k) && c[k] != null && c[k] !== '' && !(Array.isArray(c[k]) && !c[k].length));
    const main = ks.slice(0, 4), rest = ks.slice(4);
    const line = k => '<div><b>' + esc(LOG_F[k] || k) + ':</b> ' + esc(logVal(k, c[k])) + '</div>';
    return main.map(line).join('') + (rest.length ? '<details><summary class="small muted">كل التفاصيل (' + rest.length + ')</summary>' + rest.map(line).join('') + '</details>' : '');
  }
  return '';
}
// Order-only and internal changes (re-sorting BOQ items etc.) are kept in the database but not shown.
const logUseful = r => r.action !== 'update' || Object.keys(r.changes || {}).some(k => !LOG_SKIP.includes(k) || k === 'progress');
const LOG_CC = (() => { try { return new Intl.DisplayNames([document.documentElement.lang === 'ar' ? 'ar' : 'en'], { type: 'region' }); } catch (x) { return null; } })();
const logCountry = c => { if (!c) return ''; try { return (LOG_CC && LOG_CC.of(c)) || c; } catch (x) { return c; } };
function logDev(ua) {
  if (!ua) return null;
  const app = /CarbonERPApp/.test(ua), ph = /iPhone|Android.*Mobile/.test(ua), tab = /iPad|Android(?!.*Mobile)/.test(ua);
  const ic = app || ph ? 'phone' : tab ? 'phone' : 'dash';
  const kind = app ? 'تطبيق Carbon' : ph ? 'هاتف' : tab ? 'جهاز لوحي' : 'كمبيوتر';
  return { ic, kind, name: logDevice(ua) };
}
function logTable(rows, showProj) {
  // city per person+IP from their sign-in rows, for actions recorded without it
  const city = {}; rows.forEach(r => { if (r.city && r.user_id && r.ip && !city[r.user_id + r.ip]) city[r.user_id + r.ip] = r.city; });
  rows = rows.filter(logUseful);
  if (!rows.length) return '<div class="empty">لا يوجد نشاط مسجل بهذه الفلاتر.</div>';
  return '<div class="tbl"><table class="logt dt" data-name="log" data-size="25"><thead><tr><th>الوقت</th><th>الشخص</th><th>ماذا فعل</th><th>الجهاز</th><th>الموقع</th></tr></thead><tbody>' +
    rows.map(r => { const a = LOG_A[r.action] || [r.action, 'p-idle'], pj = r.project_id ? P(r.project_id) : null, d = new Date(r.at), sys = !r.user_id && !r.user_name;
      const dv = logDev(r.user_agent), cty = r.city || (r.user_id && r.ip && city[r.user_id + r.ip]) || '', loc = [cty, logCountry(r.country)].filter(Boolean).join('، ');
      const nm = sys ? 'صيانة النظام' : (r.user_name || nameOf(r.user_id));
      const what = '<div class="lg-what"><span class="pill ' + a[1] + '">' + a[0] + '</span>' + (r.table_name ? ' <span>' + esc(LOG_T[r.table_name] || r.table_name) + '</span>' + (r.record_label ? ' <b>' + esc(r.record_label) + '</b>' : '') : '') + '</div>' +
        (pj && showProj ? '<div class="small lg-proj">' + ico('proj') + '<a href="#p-' + pj.id + '">' + esc(pName(pj)) + '</a></div>' : '') +
        (r.table_name ? '<div class="small lg-ch">' + logDetails(r) + '</div>' : '');
      return '<tr' + (sys ? ' class="lg-sys"' : '') + '><td class="num lg-t"><b>' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '<span class="muted">:' + String(d.getSeconds()).padStart(2, '0') + '</span></b><div class="small muted">' + fd(iso(d)) + '</div></td>' +
        '<td><div class="who">' + (sys ? '<span class="av sm lg-sysav">' + ico('perms') + '</span>' : avatar(nm, 1)) + '<div><b>' + esc(nm) + '</b><div class="muted small">' + (sys ? 'تعديل مباشر في قاعدة البيانات' : esc(ROLES[r.user_role] || r.user_role || '')) + '</div></div></div></td>' +
        '<td class="lg-c">' + what + '</td>' +
        '<td class="small">' + (dv ? '<div class="lg-dev">' + ico(dv.ic) + '<div><b>' + dv.kind + '</b><div class="muted">' + esc(dv.name) + '</div></div></div>' : '<span class="muted">—</span>') + '</td>' +
        '<td class="small">' + (r.ip || loc ? '<div class="lg-loc">' + ico('pin') + '<div><b>' + esc(loc || '—') + '</b><div class="muted num" dir="ltr">' + esc(r.ip || '') + '</div></div></div>' : '<span class="muted">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
async function loadLog() {
  const f = ui.logF || (ui.logF = { user: '', act: '', tbl: '', proj: '', from: '', to: '' });
  let q = sb.from('audit_log').select('*').order('at', { ascending: false }).limit(400);
  if (f.user) q = q.eq('user_id', f.user);
  if (f.act === 'auth') q = q.in('action', ['login', 'logout', 'session']); else if (f.act) q = q.eq('action', f.act);
  if (f.tbl) q = q.eq('table_name', f.tbl);
  if (f.proj) q = q.eq('project_id', f.proj);
  if (f.from) q = q.gte('at', f.from + 'T00:00:00+04:00');
  if (f.to) q = q.lte('at', f.to + 'T23:59:59+04:00');
  const { data, error } = await q; ui.logRows = error ? [] : data; ui.logErr = error ? errMsg(error) : ''; ui.logBusy = false; render();
}
function vLog() {
  if (me.role !== 'admin') return '<div class="empty">سجل النشاط لمدير النظام فقط.</div>';
  const f = ui.logF || (ui.logF = { user: '', act: '', tbl: '', proj: '', from: '', to: '' });
  if (!ui.logRows && !ui.logBusy) { ui.logBusy = true; loadLog(); }
  const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>';
  let h = '<div class="head"><div class="t"><h1>سجل النشاط</h1><span class="muted">كل عملية دخول وإضافة وتعديل وحذف في النظام، مع الشخص والوقت وعنوان IP والموقع التقريبي</span></div><div class="actions"><button class="btn" data-act="logReload">' + ico('log') + 'تحديث</button></div></div>';
  if (ui.logRows) {
    const rows = ui.logRows.filter(logUseful), td = iso(new Date()), isT = r => iso(new Date(r.at)) === td, tr = rows.filter(isT), c = (l, a) => l.filter(r => a.includes(r.action)).length;
    h += '<div class="kpis k6">' + kpiC('log', 'k', 'عمليات اليوم', tr.length, rows.length + ' في الفترة المعروضة') + kpiC('login', 'b', 'تسجيلات الدخول اليوم', c(tr, ['login', 'session']), c(rows, ['login']) + ' دخول في الفترة') +
      kpiC('plus', 'g', 'إضافات', c(rows, ['insert']), c(tr, ['insert']) + ' اليوم') + kpiC('edit', 'y', 'تعديلات', c(rows, ['update']), c(tr, ['update']) + ' اليوم') +
      kpiC('trash', 'r', 'عمليات حذف', c(rows, ['delete']), c(tr, ['delete']) + ' اليوم') + kpiC('users', 'v', 'المستخدمين النشطين', new Set(rows.map(r => r.user_id).filter(Boolean)).size, new Set(tr.map(r => r.user_id).filter(Boolean)).size + ' اليوم') + '</div>';
  }
  h += '<div class="card"><div class="fr logf">' +
    '<label class="fld"><span>الشخص</span><select data-logf="user">' + opt('', 'الكل', f.user) + S.profiles.map(u => opt(u.id, u.full_name, f.user)).join('') + '</select></label>' +
    '<label class="fld"><span>العملية</span><select data-logf="act">' + opt('', 'الكل', f.act) + opt('auth', 'الدخول والخروج', f.act) + opt('insert', 'إضافة', f.act) + opt('update', 'تعديل', f.act) + opt('delete', 'حذف', f.act) + '</select></label>' +
    '<label class="fld"><span>النوع</span><select data-logf="tbl">' + opt('', 'الكل', f.tbl) + Object.entries(LOG_T).map(([k, l]) => opt(k, l, f.tbl)).join('') + '</select></label>' +
    '<label class="fld"><span>المشروع</span><select data-logf="proj">' + opt('', 'الكل', f.proj) + S.projects.concat(S.pending).map(p => opt(p.id, pName(p), f.proj)).join('') + '</select></label>' +
    '<label class="fld"><span>من تاريخ</span><input type="date" data-logf="from" value="' + esc(f.from) + '"></label><label class="fld"><span>إلى تاريخ</span><input type="date" data-logf="to" value="' + esc(f.to) + '"></label></div>' +
    (ui.logErr ? '<div class="flag bad">' + esc(ui.logErr) + '</div>' : '') + (ui.logRows ? '<p class="muted small">' + ui.logRows.filter(logUseful).length + (ui.logRows.length === 400 ? '+ (آخر 400، ضيّق الفلاتر للأقدم)' : '') + ' عملية</p>' + logTable(ui.logRows, !f.proj) : '<div class="empty">جاري التحميل…</div>') + '</div>';
  return h;
}
const mfaOff = u => u.role !== 'admin' && u.role !== 'pending' && userCan(u, 'mfa.off');
const deptText = u => ['admin', 'owner', 'gm', 'procurement', 'qs', 'finance', 'hr', 'device'].includes(u.role) ? '—' : myDepts(u).length ? myDepts(u).map(d => DEPTS[d]).join('، ') : 'كل الأقسام';
const roleOptsFor = (sel, sysAdmin) => Object.entries(ROLES).filter(([k]) => (k !== 'pending' || sel === 'pending') && (sysAdmin || k !== 'admin')).map(([k, l]) => '<option value="' + k + '"' + (sel === k ? ' selected' : '') + '>' + (k === 'pending' ? 'موقوف' : l) + '</option>').join('');
const empOf = uid => (S.emps || []).find(e => e.profile === uid);
const titleCase = n => String(n || '').toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const empOpts = (uid, cur) => '<option value="">بدون ربط</option>' + (S.emps || []).filter(e => !empLeft(e) && (!e.profile || e.profile === uid))
  .map(e => '<option value="' + e.id + '"' + (cur === e.id ? ' selected' : '') + '>' + esc(e.no + ' · ' + e.name + (e.job ? ' · ' + e.job : '')) + '</option>').join('');
function newUserForm() {
  return '<form class="f" data-form="newUser">' + (S.emps && S.emps.length ? '<div class="fr"><label class="fld"><span>ربط بموظف مسجل (اختياري)</span><select id="nu-emp">' + empOpts(null, '') + '</select><small class="muted">يعبّي الاسم والبريد واسم المستخدم من ملف الموظف، ويربط بصمته وطلباته بحسابه.</small></label></div>' : '') + '<div class="fr"><label class="fld"><span>الاسم الكامل</span><input id="nu-name" required></label><label class="fld"><span>اسم المستخدم (للدخول)</span><input id="nu-user" required pattern="[A-Za-z0-9._\-]{3,30}" title="3 إلى 30 حرف إنجليزي أو رقم بدون مسافات" dir="ltr" autocapitalize="none" spellcheck="false" autocomplete="off"></label></div>' +
    '<div class="fr"><label class="fld"><span>البريد الإلكتروني (اختياري)</span><input id="nu-email" type="email" dir="ltr"></label>' +
    '<label class="fld"><span>كلمة المرور</span><input id="nu-pass" type="text" required minlength="6" dir="ltr" autocomplete="off"></label></div><div class="fr"><label class="fld"><span>الدور الوظيفي</span><select id="nu-role" required>' + roleOptsFor('site', me.role === 'admin') + '</select></label></div>' +
    '<div class="fld"><span>الأقسام المسؤول عنها (يمكن اختيار أكثر من قسم)</span><div id="nu-dwrap">' + deptChecks('nu-dept', [], 'site') + '</div></div>' +
    '<span class="hint">سلّم الموظف اسم المستخدم وكلمة المرور ليدخل مباشرة. يعتمد رئيس القسم طلبات أقسامه فقط، واتركه دون أقسام إذا كان يعتمد جميع الأقسام.</span>' +
    '<div class="actions"><button class="btn pri" type="submit">إضافة المستخدم</button></div></form>';
}
function vUsers() {
  const sysAdmin = me.role === 'admin';
  if (!sysAdmin && !can('users.add')) return '<div class="empty">صفحة المستخدمين لمدير النظام فقط.</div>';
  const list = S.profiles.filter(u => sysAdmin || u.role !== 'admin');
  const active = list.filter(u => u.role !== 'pending'), off2 = list.filter(mfaOff);
  let h = '<div class="head"><div class="t"><h1>المستخدمين</h1><span class="muted">حسابات الدخول للبرنامج وأدوارهم</span></div><div class="actions"><button class="btn pri" data-act="newUserM">+ مستخدم جديد</button></div></div>';
  h += '<div class="kpis k4">' + kpiC('users', 'k', 'كل المستخدمين', list.length, '') + kpiC('dash', 'g', 'نشط', active.length, '') + kpiC('alert', 'y', 'موقوف', list.length - active.length, '') + kpiC('perms', off2.length ? 'r' : 'b', 'بدون تحقق بخطوتين', off2.length, '') + '</div>';
  h += '<div class="card"><div class="tbl"><table class="dt utbl" data-name="users"><thead><tr><th>المستخدم</th><th>الدور الوظيفي</th><th>الأقسام</th><th>التحقق بخطوتين</th>' + (sysAdmin ? '<th></th>' : '') + '</tr></thead><tbody>' +
    list.map(u => {
      const sp = Object.keys((S.uperm || {})[u.id] || {}).filter(k => k !== 'mfa.off').length, off = mfaOff(u), lock = !sysAdmin || u.role === 'admin' || u.role === 'pending';
      return '<tr><td><div class="ucell">' + avatar(u.full_name) + '<div><b>' + esc(u.full_name) + '</b><span dir="ltr">' + esc([u.username, u.email].filter(Boolean).join(' · ')) + '</span>' + (empOf(u.id) ? '<span>موظف رقم ' + esc(empOf(u.id).no) + '</span>' : '') + '</div></div></td>' +
        '<td><span class="pill ' + (u.role === 'pending' ? 'p-idle' : u.role === 'admin' ? 'p-acc' : 'p-ok') + '">' + (u.role === 'pending' ? 'موقوف' : ROLES[u.role] || '') + '</span>' + (sp ? '<div class="small muted">صلاحيات خاصة: ' + sp + '</div>' : '') + '</td>' +
        '<td class="small">' + esc(deptText(u)) + '</td>' +
        '<td><label class="sw' + (lock ? ' dis' : '') + '" title="' + (u.role === 'admin' ? 'يبقى التحقق مفعّلاً لمدير النظام دائماً' : '') + '"><input type="checkbox" data-mfa="' + u.id + '"' + (off ? '' : ' checked') + (lock ? ' disabled' : '') + '><i></i><span>' + (off ? 'موقف' : 'مفعّل') + '</span></label></td>' +
        (sysAdmin ? '<td><div class="actions"><button class="btn sm" data-act="editUser" data-v="' + u.id + '">تعديل</button><a class="btn sm" href="#uperm-' + u.id + '">الصلاحيات</a></div></td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div></div>';
  return h;
}
function editUser(id) {
  const u = S.profiles.find(x => x.id === id); if (!u) return;
  modal(u.full_name, '<div class="ucell big">' + avatar(u.full_name) + '<div><b>' + esc(u.full_name) + '</b><span dir="ltr">' + esc(u.email || '') + '</span></div></div>' +
    '<div class="f"><div class="fr"><label class="fld"><span>اسم المستخدم</span><input id="un-' + u.id + '" value="' + esc(u.username || '') + '" dir="ltr" autocapitalize="none" spellcheck="false"></label>' +
    '<label class="fld"><span>الدور الوظيفي</span><select id="ur-' + u.id + '"' + (u.id === me.id ? ' disabled' : '') + '>' + roleOptsFor(u.role, true) + '</select></label></div>' +
    (S.emps && S.emps.length ? '<div class="fr"><label class="fld"><span>الموظف المرتبط</span><select id="ue-emp">' + empOpts(u.id, (empOf(u.id) || {}).id || '') + '</select></label></div>' : '') +
    '<div class="fld"><span>الأقسام</span><div id="ue-dwrap">' + deptChecks('ud-' + u.id, myDepts(u), u.role) + '</div></div>' +
    '<div class="actions"><button class="btn pri" data-act="saveUser" data-v="' + u.id + '">حفظ</button></div></div>' +
    '<h3 style="margin:18px 0 8px">الحساب</h3><div class="actions"><button class="btn sm" data-act="resetPass" data-v="' + u.id + '">كلمة مرور جديدة</button><button class="btn sm" data-act="resetMfa" data-v="' + u.id + '">إعادة ضبط تطبيق المصادقة</button>' +
    (u.id !== me.id ? '<button class="btn sm bad" data-act="delUser" data-v="' + u.id + '">حذف الحساب</button>' : '') + '</div>' +
    '<p class="small muted">لإيقاف دخوله بدون حذف: غيّر الدور إلى "موقوف".</p>');
}
function npState() {
  if (!ui.np) ui.np = { f: { code: '', kind: 'gov', start: iso(today), depts: [] }, sections: [], items: [], tasks: [], notes: '', stated: 0, schedNotes: '', busy: '' };
  return ui.np;
}
const npMapHint = f => { if (f.nomap) return 'يمكنك تحديده لاحقاً من صفحة الحضور > مواقع الحضور.'; const c = mapCoords(f.map); return c ? '✓ ' + c[0] + ', ' + c[1] : 'افتح الموقع في Google Maps وانسخ الرابط من شريط العنوان ثم الصقه هنا.'; };
function npSync() {
  const n = ui.np; if (!n) return;
  document.querySelectorAll('[data-npf]').forEach(el => { n.f[el.dataset.npf] = el.value; });
  const nm = document.getElementById('np-nomap'); if (nm) n.f.nomap = nm.checked;
  const nb = document.getElementById('np-noboq'); if (nb) n.f.noboq = nb.checked;
  const ds = document.querySelectorAll('[name=np-dept]');
  if (ds.length) n.f.depts = [...ds].filter(x => x.checked).map(x => x.value);
}
// Timeline tab: every BOQ item has its own planned dates, grouped by section. Older projects keep their task list.
const DCOL = { arch: '#2f6f9f', interior: '#8a5a9e', fitout: '#c27c2c', joinery: '#7a5b3a', glass: '#3c8f9e', contracting: '#3f7f4f', supervision: '#5c6b78' };
const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const durOf = (s, e) => s && e ? daysBetween(D(s), D(e)) + 1 : '';
// Gantt: a fixed table on the right (number, item, days, dates) and the time chart beside it, with month columns,
// a today line, progress inside each bar, late items in red, and sections that fold.
function gantt(p, rows) {
  let a = D(p.start), z = D(p.end);
  rows.forEach(r => { if (r.s && D(r.s) < a) a = D(r.s); if (r.e && D(r.e) > z) z = D(r.e); });
  a = new Date(a.getFullYear(), a.getMonth(), 1); z = new Date(z.getFullYear(), z.getMonth() + 1, 0);
  const span = z - a + 864e5, pos = d => (D(d) - a) / span * 100, nowPos = (today - a) / span * 100;
  const months = []; for (const m = new Date(a); m <= z; m.setMonth(m.getMonth() + 1)) { const nx = new Date(m.getFullYear(), m.getMonth() + 1, 1); months.push({ x: (m - a) / span * 100, w: (Math.min(nx, new Date(z.getTime() + 864e5)) - m) / span * 100, l: m.toLocaleDateString(LOC(), { month: 'short' }) + ' ' + String(m.getFullYear()).slice(2) }); }
  const grid = months.map(m => '<i style="inset-inline-start:' + m.x.toFixed(2) + '%"></i>').join('') + (nowPos >= 0 && nowPos <= 100 ? '<b class="gnow" style="inset-inline-start:' + nowPos.toFixed(2) + '%"></b>' : '');
  const col = ui.gcol || {};
  const used = [...new Set(rows.filter(r => r.dept).map(r => r.dept))];
  const legend = '<div class="glg small muted" style="margin:0 0 10px">' + used.map(d => '<span><i style="background:' + DCOL[d] + '"></i>' + DEPTS[d] + '</span>').join('') + '<span><i class="late"></i>متأخر</span><span><i class="nw"></i>اليوم</span><span>الجزء الغامق داخل الشريط = نسبة الإنجاز</span></div>';
  let h = legend + '<div class="gx"><div class="g2"><div class="g2h"><div class="g2l"><span>البند</span><span class="n">المدة</span><span>من - إلى</span></div><div class="g2c">' + months.map(m => '<span style="inset-inline-start:' + m.x.toFixed(2) + '%;width:' + m.w.toFixed(2) + '%">' + m.l + '</span>').join('') + '</div></div>';
  let hide = false;
  rows.forEach(r => {
    if (r.ph) hide = !!col[r.sc];
    else if (hide) return;
    const late = !r.ph && r.e && D(r.e) < today && (r.p || 0) < 100;
    const s0 = Math.max(0, pos(r.s)), e = Math.min(100, Math.max(pos(r.e) + 100 / (span / 864e5), s0 + .4));
    const bar = r.s && r.e ? '<em class="' + (r.ph ? 'ph' : late ? 'late' : '') + '" style="inset-inline-start:' + s0.toFixed(2) + '%;width:' + (e - s0).toFixed(2) + '%' + (!r.ph && !late && r.dept ? ';background:' + DCOL[r.dept] : '') + '" title="' + esc((r.t || r.n) + ' · ' + fd(r.s) + ' - ' + fd(r.e) + ' · ' + durOf(r.s, r.e) + ' يوم' + (r.p != null ? ' · إنجاز ' + r.p + '%' : '')) + '">' + (!r.ph && r.p ? '<u style="width:' + Math.min(100, r.p) + '%"></u>' : '') + '</em>' : '';
    h += '<div class="g2r' + (r.ph ? ' ph' : '') + (late ? ' late' : '') + '"' + (r.ph ? ' data-act="gcol" data-v="' + esc(r.sc) + '" role="button" tabindex="0" aria-expanded="' + !col[r.sc] + '"' : '') + '><div class="g2l"><span class="nm" title="' + esc(r.t || r.n) + '">' + (r.ph ? '<i class="tw">' + (col[r.sc] ? '◂' : '▾') + '</i>' : '') + (r.c ? '<b class="num">' + esc(r.c) + '</b> ' : '') + esc(r.n) + (!r.ph && r.dept ? ' <span class="dot" style="background:' + DCOL[r.dept] + '" title="' + DEPTS[r.dept] + '"></span>' : '') + '</span><span class="n num">' + (durOf(r.s, r.e) !== '' ? durOf(r.s, r.e) + ' ي' : '—') + '</span><span class="small muted num">' + (r.s ? fd(r.s).slice(0, 5) + ' - ' + fd(r.e).slice(0, 5) : '') + '</span></div><div class="g2c">' + grid + bar + '</div></div>';
  });
  h += '</div></div>';
  if (nowPos > 100) h += '<p class="muted small">تاريخ اليوم بعد نهاية الخطة الزمنية (' + fd(p.end) + '). حدّث موعد التسليم من "بيانات وحالة المشروع" إذا تم الاتفاق على تمديد.</p>';
  return h;
}
// Edit-mode cell change: days move the end date, a new start keeps the same number of days.
function tedSet(i, k, v) {
  const r = ui.ted.list[i];
  if (k === 'days') { const n = Math.max(1, Math.round(+v || 1)); if (r.start) r.end = addDays(r.start, n - 1); return; }
  if (k === 'start' && v) { const n = durOf(r.start, r.end); r.start = v; if (n) r.end = addDays(v, n - 1); return; }
  r[k] = v;
}
// Schedule report: one printable page that answers "where are we": overall status, sections, late items,
// what is coming in the next two weeks, departments, and the full timeline.
function itemState(b) {
  if (!b.ps || !b.pe) return { k: 'none', l: 'بدون تواريخ', c: 'p-idle' };
  if (b.p >= 100) return { k: 'done', l: 'منجز', c: 'p-ok' };
  if (D(b.pe) < today) return { k: 'late', l: 'متأخر ' + daysBetween(D(b.pe), today) + ' يوم', c: 'p-bad' };
  if (D(b.ps) > today) return { k: 'next', l: 'لم يبدأ', c: 'p-idle' };
  const exp = Math.min(100, (daysBetween(D(b.ps), today) + 1) / durOf(b.ps, b.pe) * 100);
  return exp - b.p > 25 ? { k: 'risk', l: 'متأخر عن الخطة', c: 'p-warn' } : { k: 'run', l: 'جاري', c: 'p-ok' };
}
const planPct = b => !b.ps || !b.pe ? 0 : D(b.ps) > today ? 0 : D(b.pe) <= today ? 100 : Math.min(100, (daysBetween(D(b.ps), today) + 1) / durOf(b.ps, b.pe) * 100);
const deptHeads = d => S.profiles.filter(u => u.role === 'head' && (!myDepts(u).length || myDepts(u).includes(d))).map(u => u.full_name).join('، ');
const pbar = (plan, act) => '<div class="pp" title="المخطط ' + Math.round(plan) + '% · الفعلي ' + Math.round(act) + '%"><i class="pp-pl" style="width:' + Math.min(100, plan) + '%"></i><i class="pp-ac' + (act + 10 < plan ? ' bad' : '') + '" style="width:' + Math.min(100, act) + '%"></i></div>';
function vSchedReport(pid) {
  const p = P(pid); if (!p) return '<div class="empty">المشروع غير موجود.</div>';
  const items = p.boq.filter(b => b.ps && b.pe), st = items.map(b => [b, itemState(b)]), cnt = k => st.filter(x => x[1].k === k).length;
  const val = items.reduce((a, b) => a + b.t, 0) || 1, act = items.reduce((a, b) => a + b.t * b.p, 0) / val, plan = items.reduce((a, b) => a + b.t * planPct(b), 0) / val, dl = daysLeft(p), gap = act - plan;
  const short = t => { const x = String(t || '').replace(/\s+/g, ' '); return x.length > 70 ? x.slice(0, 68) + '…' : x; };
  const secs = p.sections.concat(p.boq.filter(b => !p.sections.some(s => s[0] === b.s)).map(b => [b.s, '']).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i));
  const secName = sc => { const x = secs.find(y => y[0] === sc); return x && x[1] ? x[1] : 'قسم ' + sc; };
  let verdict = gap >= -5 ? ['ok', '✅ المشروع يسير حسب الخطة'] : gap >= -15 ? ['warn', '⚠️ المشروع متأخر قليلاً عن الخطة'] : ['bad', '⛔ المشروع متأخر عن الخطة ويحتاج تدخل'];
  if (verdict[0] === 'ok' && cnt('late')) verdict = ['warn', '⚠️ المشروع يسير حسب الخطة، لكن يوجد ' + cnt('late') + ' بند متأخر يجب إنجازه'];
  if (dl < 0 && act < 100) verdict = ['bad', '⛔ تجاوزنا موعد التسليم والمشروع ما خلص'];
  let h = '<div class="head noprint"><div class="t"><span class="crumb"><a href="#p-' + p.id + '">' + esc(pName(p)) + '</a> / تقرير الجدول الزمني</span></div><div class="actions"><button class="btn pri" data-act="print">🖨 طباعة أو حفظ PDF</button><a class="btn" href="#p-' + p.id + '">رجوع للمشروع</a></div></div>';
  h += '<div class="card rep"><div class="rep-h"><div><h1>تقرير الجدول الزمني</h1><b>' + esc(p.name) + '</b><div class="muted small">' + esc(p.code || '') + (p.client ? ' · العميل ' + esc(p.client) : '') + ' · ' + KIND[p.kind] + (locText(p) ? ' · ' + esc(locText(p)) : '') + '</div></div><div class="small muted rep-logo">' + BRAND + '<div>تاريخ التقرير <b>' + fd(iso(today)) + '</b><br>' + (p.sched.status === 'approved' ? 'الجدول معتمد' + (p.sched.by ? ' من ' + esc(nameOf(p.sched.by)) : '') : 'الجدول مسودة غير معتمدة') + '</div></div></div>';
  // 1. The answer in one box
  h += '<div class="rep-v ' + verdict[0] + '"><div class="big">' + verdict[1] + '</div><div class="rep-vg">' +
    '<div><span>المخطط إنجازه حتى اليوم</span><b>' + Math.round(plan) + '%</b></div><div><span>المنجز فعلياً</span><b>' + Math.round(act) + '%</b></div>' +
    '<div><span>الفرق</span><b>' + (gap >= 0 ? '+' : '') + Math.round(gap) + '%</b></div><div><span>' + (dl >= 0 ? 'باقي على التسليم' : 'تجاوزنا التسليم') + '</span><b>' + Math.abs(dl) + ' يوم</b></div></div>' + pbar(plan, act) +
    '<div class="small">' + fd(p.start) + ' ← ' + fd(p.end) + ' · ' + items.length + ' بند: منجز ' + cnt('done') + '، جاري ' + (cnt('run') + cnt('risk')) + '، لم يبدأ ' + cnt('next') + '، <b>متأخر ' + cnt('late') + '</b></div></div>';
  // 2. What each department must do now
  const now = items.filter(b => b.p < 100 && D(b.ps) <= today);
  const byD = {}; now.forEach(b => { (byD[b.dept || ''] = byD[b.dept || ''] || []).push(b); });
  h += '<h2>1. المطلوب الآن من كل قسم</h2><p class="muted small">البنود التي بدأ وقتها ولم تكتمل، مرتبة من الأكثر تأخراً. الشريط الرمادي = المخطط، الملوّن = المنجز.</p>';
  const dKeys = Object.keys(byD).sort((a, b) => byD[b].length - byD[a].length);
  if (!dKeys.length) h += '<div class="flag ok">لا توجد بنود جارية أو متأخرة حالياً.</div>';
  dKeys.forEach(d => {
    const list = byD[d].sort((a, b) => (planPct(b) - b.p) - (planPct(a) - a.p)), hd = d ? deptHeads(d) : '';
    h += '<div class="rep-d"><div class="rep-dh"><span><span class="dot" style="background:' + (DCOL[d] || '#999') + '"></span> <b>' + (d ? DEPTS[d] : 'بدون قسم') + '</b>' + (hd ? ' · المسؤول: ' + esc(hd) : '') + '</span><span class="small">' + list.length + ' بند · متأخر ' + list.filter(b => itemState(b).k === 'late').length + '</span></div>' +
      '<table><thead><tr><th>البند</th><th>العمل</th><th>موعد الإنجاز</th><th style="width:150px">المخطط / المنجز</th><th>الحالة</th></tr></thead><tbody>' +
      list.map(b => { const s2 = itemState(b); return '<tr><td class="num small">' + esc(b.c) + '</td><td class="small">' + esc(short(b.d)) + '<div class="muted">' + esc(secName(b.s)) + '</div></td><td class="small">' + fd(b.pe) + '</td><td>' + pbar(planPct(b), b.p) + '<div class="small muted">المخطط ' + Math.round(planPct(b)) + '% · المنجز ' + b.p + '%</div></td><td><span class="pill ' + s2.c + '">' + s2.l + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
  });
  // 3. Next two weeks
  const lim = iso(new Date(today.getTime() + 14 * 864e5)), t0 = iso(today);
  const soon = items.filter(b => b.ps > t0 && b.ps <= lim).sort((a, b) => a.ps.localeCompare(b.ps));
  h += '<h2>٢. يبدأ خلال الأسبوعين القادمين (جهّزوا له)</h2>' + (soon.length ? '<div class="tbl"><table><thead><tr><th>يبدأ</th><th>البند</th><th>العمل</th><th>القسم</th><th class="n">المدة</th></tr></thead><tbody>' + soon.map(b => '<tr><td class="small"><b>' + fd(b.ps) + '</b></td><td class="num small">' + esc(b.c) + '</td><td class="small">' + esc(short(b.d)) + '</td><td class="small">' + (b.dept ? DEPTS[b.dept] : '—') + '</td><td class="n small">' + durOf(b.ps, b.pe) + ' يوم</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">لا توجد بنود تبدأ خلال الأسبوعين القادمين.</p>');
  // 4. Sections
  h += '<h2>٣. وضع كل قسم من أقسام الشركة في المشروع</h2><div class="tbl"><table><thead><tr><th>القسم</th><th>المسؤول</th><th class="n">البنود</th><th>الفترة</th><th style="width:190px">المخطط / المنجز</th><th>الحالة</th></tr></thead><tbody>';
  const dAll = {}; items.forEach(b => { (dAll[b.dept || ''] = dAll[b.dept || ''] || []).push(b); });
  Object.keys(DEPTS).concat(['']).filter(d => dAll[d]).forEach(d => { const it = dAll[d];
    const s0 = it.reduce((a, b) => b.ps < a ? b.ps : a, it[0].ps), e0 = it.reduce((a, b) => b.pe > a ? b.pe : a, it[0].pe), v = it.reduce((a, b) => a + b.t, 0) || 1, pr = it.reduce((a, b) => a + b.t * b.p, 0) / v, pl = it.reduce((a, b) => a + b.t * planPct(b), 0) / v;
    const late = it.filter(b => itemState(b).k === 'late').length, ss = pr >= 100 ? ['منجز', 'p-ok'] : pl === 0 ? ['لم يبدأ', 'p-idle'] : late ? [late + ' بند متأخر', 'p-bad'] : pr + 10 < pl ? ['متأخر عن الخطة', 'p-warn'] : ['حسب الخطة', 'p-ok'];
    h += '<tr><td><span class="dot" style="background:' + (DCOL[d] || '#999') + '"></span> <b>' + (d ? DEPTS[d] : 'بدون قسم') + '</b></td><td class="small">' + (d ? esc(deptHeads(d)) || '—' : '—') + '</td><td class="n">' + it.length + '</td><td class="small">' + fd(s0) + ' ← ' + fd(e0) + '</td><td>' + pbar(pl, pr) + '<div class="small muted">المخطط ' + Math.round(pl) + '% · المنجز ' + Math.round(pr) + '%</div></td><td><span class="pill ' + ss[1] + '">' + ss[0] + '</span></td></tr>'; });
  h += '</tbody></table></div>';
  // 5. Timeline
  const rows = []; secs.forEach(([sc]) => { const it = items.filter(b => b.s === sc); if (!it.length) return; rows.push({ c: sc, n: secName(sc), sc, ph: true, s: it.reduce((a, b) => b.ps < a ? b.ps : a, it[0].ps), e: it.reduce((a, b) => b.pe > a ? b.pe : a, it[0].pe) }); it.forEach(b => rows.push({ c: b.c, n: short(b.d), t: b.d, s: b.ps, e: b.pe, dept: b.dept, p: b.p })); });
  const keep = ui.gcol; ui.gcol = {}; h += '<h2 class="pb">٤. المخطط الزمني الكامل</h2>' + gantt(p, rows); ui.gcol = keep;
  h += '<div class="rep-sign"><div>أعدّه: ' + esc(me.full_name) + '<br><span class="muted small">' + ROLES[me.role] + '</span></div><div>الاعتماد: ____________________<br><span class="muted small">التاريخ: ____ / ____ / ______</span></div></div>';
  h += '<p class="muted small">طريقة قراءة التقرير: "المخطط" = النسبة التي كان يجب إنجازها حتى اليوم حسب الجدول (موزونة بقيمة البنود). "المنجز" = نسبة الإنجاز التي يدخلها مهندس الموقع لكل بند. البند المتأخر = بند تجاوز موعد نهايته ولم يبلغ 100%.</p>';
  return h + '</div>';
}
function timeTab(p) {
  const st = p.sched, dated = p.boq.filter(b => b.ps && b.pe), short = t => String(t || '').length > 60 ? String(t).slice(0, 58) + '…' : String(t || '');
  let h = '';
  if (ui.ted && ui.ted.pid === p.id) {
    const idx = {}; ui.ted.list.forEach((r, i) => { idx[r.id] = i; });
    const chg = r => r.start !== r.s0 || r.end !== r.e0 || +r.q !== +r.q0 || +r.r !== +r.r0 || (r.dp || '') !== (r.dp0 || '');
    const ch = ui.ted.list.filter(chg).length, pr = canPrice();
    const tot = ui.ted.list.reduce((a, r) => a + (+r.q || 0) * (+r.r || 0), 0), tot0 = p.boq.reduce((a, b) => a + b.t, 0);
    h += '<div class="flag warn">وضع التعديل: غيّر البداية أو عدد الأيام' + (pr ? ' أو القسم أو الكمية والسعر' : '') + ' لأي بند، وتُحسب النهاية تلقائياً. ثم اضغط حفظ.' + (['head', 'site'].includes(me.role) && myDepts().length ? ' يمكنك تعديل بنود ' + deptNames() + ' فقط.' : '') + '</div>' +
      '<div class="ch" style="margin-bottom:8px"><span class="muted small">' + (ch ? ch + ' بند تغيّر' : 'لا يوجد تغيير بعد') + (pr && Math.abs(tot - tot0) > .001 ? ' · قيمة المشروع ' + money(tot0) + ' ← <b>' + money(tot) + '</b> ر.ع' : '') + '</span><div class="actions">' + (isAdmin() ? '<button class="btn" data-act="schedAuto" data-v="' + p.id + '">احسب المدة تلقائياً من جديد</button>' : '') + '<button class="btn pri" data-act="schedSave">حفظ</button><button class="btn" data-act="schedCancel">إلغاء</button></div></div>' +
      '<div class="tbl"><table class="rv ted"><thead><tr><th>البند</th><th>الوصف</th><th>القسم</th>' + (pr ? '<th class="n">الكمية</th><th class="n">سعر الوحدة</th>' : '') + '<th class="n">القيمة</th><th>البداية</th><th class="n">الأيام</th><th>النهاية</th></tr></thead><tbody>';
    p.sections.concat(p.boq.filter(b => !p.sections.some(s => s[0] === b.s)).map(b => [b.s, '']).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i)).forEach(([sc, sn]) => {
      const it = p.boq.filter(b => b.s === sc); if (!it.length) return;
      h += '<tr class="sec"><td>' + esc(sc) + '</td><td colspan="' + (pr ? 8 : 6) + '">' + esc(sn) + '</td></tr>';
      it.forEach(b => {
        const i = idx[b.id], r = ui.ted.list[i], ok = myItem(b), dis = ok ? '' : ' disabled', days = durOf(r.start, r.end);
        h += '<tr' + (chg(r) ? ' class="chg"' : '') + '><td class="num small">' + esc(b.c) + '</td><td class="small" title="' + esc(b.d) + '">' + esc(short(b.d)) + '</td><td>' + (pr ? '<select class="dsel" data-ted="' + i + '" data-k="dp" aria-label="قسم البند ' + esc(b.c) + '"><option value="">بدون قسم</option>' + Object.entries(DEPTS).map(([k, l]) => '<option value="' + k + '"' + (r.dp === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' : b.dept ? '<span class="tag">' + DEPTS[b.dept] + '</span>' : '<span class="muted">—</span>') + '</td>' +
          (pr ? '<td><input type="number" class="nm-in" min="0" step="any" data-ted="' + i + '" data-k="q" value="' + esc(r.q) + '" aria-label="كمية البند ' + esc(b.c) + '"> <span class="muted small">' + esc(b.u || '') + '</span></td><td><input type="number" class="nm-in" min="0" step="any" data-ted="' + i + '" data-k="r" value="' + esc(r.r) + '" aria-label="سعر البند ' + esc(b.c) + '"></td>' : '') +
          '<td class="n small">' + money((+r.q || 0) * (+r.r || 0)) + '</td>' +
          '<td><input type="date" class="dt" data-ted="' + i + '" data-k="start" value="' + esc(r.start) + '"' + dis + ' aria-label="بداية البند ' + esc(b.c) + '"></td>' +
          '<td><input type="number" class="nm-in d" min="1" step="1" data-ted="' + i + '" data-k="days" value="' + days + '"' + dis + ' aria-label="أيام البند ' + esc(b.c) + '"></td>' +
          '<td><input type="date" class="dt" data-ted="' + i + '" data-k="end" value="' + esc(r.end) + '"' + dis + ' aria-label="نهاية البند ' + esc(b.c) + '"></td></tr>';
      });
    });
    return h + '</tbody></table></div>';
  }
  const has = dated.length || p.tasks.length;
  h += '<div class="ch" style="margin-bottom:8px">' + (!has ? '<span class="muted small">' + (p.boq.length ? 'لم تُحسب مدة البنود بعد.' : 'لا توجد بنود BOQ لهذا المشروع.') + '</span>' : st.status === 'approved' ? '<span class="flag ok">' + (st.by ? 'معتمد من ' + esc(nameOf(st.by)) : 'معتمد') + (st.at ? ' بتاريخ ' + fd(st.at) : '') + (st.note ? ' · ' + esc(st.note) : '') + '</span>' : '<span class="flag warn">مسودة بانتظار مراجعة والاعتماد</span>') +
    '<div class="actions">' + (canSched() && has && st.status !== 'approved' ? '<button class="btn ok" data-act="schedApprove" data-v="' + p.id + '">اعتماد الجدول</button>' : '') +
 (dated.length ? '<a class="btn" href="#sr-' + p.id + '">📄 تقرير الجدول الزمني</a>' : '') +
    (dated.length ? '<button class="btn" data-act="gfold" data-v="' + p.id + '">' + (Object.keys(ui.gcol || {}).length ? 'فتح كل الأقسام' : 'طي كل الأقسام') + '</button>' : '') +
    (canDates(p) && p.boq.length && dated.length ? '<button class="btn pri" data-act="schedEdit" data-v="' + p.id + '">✎ تعديل' + (canPrice() ? ' الأيام والأسعار' : ' أيام التنفيذ') + '</button>' : '') +
    (isAdmin() && p.boq.length && !dated.length ? '<button class="btn pri" data-act="schedAuto" data-v="' + p.id + '">احسب مدة كل بند تلقائياً</button>' : '') + '</div></div>';
  if (dated.length) {
    const rows = [];
    const secs = p.sections.concat(p.boq.filter(b => !p.sections.some(s => s[0] === b.s)).map(b => [b.s, '']).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i));
    secs.forEach(([sc, sn]) => {
      const it = dated.filter(b => b.s === sc); if (!it.length) return;
      const s0 = it.reduce((a, b) => b.ps < a ? b.ps : a, it[0].ps), e0 = it.reduce((a, b) => b.pe > a ? b.pe : a, it[0].pe);
      rows.push({ c: sc, n: sn || 'قسم ' + sc, sc, s: s0, e: e0, ph: true });
      it.forEach(b => rows.push({ c: b.c, n: short(b.d), t: b.d, s: b.ps, e: b.pe, dept: b.dept, p: b.p }));
    });
    h += gantt(p, rows);
    if (dated.length < p.boq.length) h += '<p class="muted small">' + (p.boq.length - dated.length) + ' بند دون تواريخ. اضغط "تعديل مدة البنود" لإضافتها.</p>';
  } else if (p.tasks.length) h += gantt(p, p.tasks.map(t => ({ n: t.n, s: t.s, e: t.e, ph: t.ph, sc: t.id, dept: t.dept })));
  return h;
}
function boqReview(n) {
  if (!n.items.length) return '';
  const sum = n.items.reduce((a, i) => a + (+i.total || 0), 0);
  const vat = sum * 0.05, diff = n.stated ? sum - n.stated : 0, ok = n.stated && Math.abs(diff) <= Math.max(1, n.stated * 0.001);
  let h = '<div class="kpis" style="margin:12px 0">' +
    '<div class="kpi"><span class="l">قيمة المشروع بدون الضريبة</span><span class="v">' + moneyRaw(sum) + ' <small>ر.ع</small></span><span class="s">مجموع ' + n.items.length + ' بند في ' + n.sections.length + ' أقسام</span></div>' +
    '<div class="kpi"><span class="l">ضريبة القيمة المضافة 5%</span><span class="v">' + moneyRaw(vat) + ' <small>ر.ع</small></span><span class="s">&nbsp;</span></div>' +
    '<div class="kpi"><span class="l">الإجمالي مع الضريبة</span><span class="v">' + moneyRaw(sum + vat) + ' <small>ر.ع</small></span><span class="s">' + (n.statedGrand ? 'المكتوب في الملف ' + moneyRaw(n.statedGrand) + ' ر.ع' : '&nbsp;') + '</span></div>' +
    '<div class="kpi' + (n.stated && !ok ? ' alert' : '') + '"><span class="l">المكتوب في الملف (بدون الضريبة)</span><span class="v">' + (n.stated ? moneyRaw(n.stated) + ' <small>ر.ع</small>' : '—') + '</span><span class="s">' + (!n.stated ? 'ما لقيت إجمالي مكتوب في الملف' : ok ? '✓ يطابق مجموع البنود' : 'الفرق ' + moneyRaw(Math.abs(diff)) + ' ر.ع ' + (diff < 0 ? 'ناقص' : 'زايد') + ' في البنود المقروءة') + '</span></div></div>' +
    '<div class="ch" style="margin-top:6px"><b>البنود</b><div class="actions"><button type="button" class="btn sm" data-act="npClassify">أعد توزيع الأقسام تلقائياً</button><button type="button" class="btn sm" data-act="npSchedule">احسب المدة تلقائياً</button></div></div>';
  if (n.via) h += '<span class="hint">' + esc(n.via) + '</span>';
  if (n.stated && !ok) {
    // Where the difference is: each section total printed in the file against the items read for it.
    const bad = (n.checks || []).filter(c => c.stated > 0 && String(c.from).split('.')[0] === String(c.to).split('.')[0] && Math.abs(c.stated - c.read) > Math.max(2, c.stated * 0.001));
    h += '<div class="flag warn">مجموع البنود المقروءة لا يطابق الإجمالي المكتوب في الملف. راجع البنود قبل الحفظ.' +
      (bad.length ? '<br><b>الفرق في هذه الأقسام:</b><br>' + bad.map(c => esc(c.name) + ' (البنود ' + esc(c.from) + ' إلى ' + esc(c.to) + '): المكتوب ' + moneyRaw(c.stated) + '، المقروء ' + moneyRaw(c.read) + ' ر.ع').join('<br>') : '') + '</div>';
  }
  if (n.warnings && n.warnings.length) h += '<details><summary class="hint" style="cursor:pointer">' + n.warnings.length + ' ملاحظة على الأرقام</summary><div class="hint">' + n.warnings.map(esc).join('<br>') + '</div></details>';
  if (n.notes) h += '<div class="flag warn">ملاحظات القراءة: ' + esc(n.notes) + '</div>';
  if (!n.f.start || !n.f.end) h += '<div class="flag warn">حدّد تاريخ البداية وموعد التسليم في الأعلى لتُحسب مدة كل بند.</div>';
  h += '<div class="tbl"><table class="rv"><thead><tr><th>البند</th><th>الوصف</th><th class="n">القيمة</th><th>القسم المسؤول</th><th>البداية</th><th>النهاية</th><th class="n">المدة</th></tr></thead><tbody>';
  const order = n.sections.map(s => s[0]); n.items.forEach(i => { if (!order.includes(i.sec)) order.push(i.sec); });
  order.forEach(sc => {
    const it = n.items.map((x, k) => [x, k]).filter(([x]) => x.sec === sc); if (!it.length) return;
    const sn = (n.sections.find(s => s[0] === sc) || [sc, 'قسم ' + sc])[1];
    h += '<tr class="sec"><td>' + esc(sc) + '</td><td>' + esc(sn) + '</td><td class="n">' + moneyRaw(it.reduce((a, [x]) => a + (+x.total || 0), 0)) + '</td><td>' + deptSel('', 'data-nps="' + esc(sc) + '" aria-label="قسم كل بنود ' + esc(sn) + '"', 'غيّر الكل…') + '</td><td></td><td></td><td></td></tr>';
    it.forEach(([x, k]) => {
      const days = x.start && x.end ? daysBetween(D(x.start), D(x.end)) + 1 : '';
      h += '<tr><td class="num small">' + esc(x.code) + '</td><td>' + esc(x.desc) + '<div class="muted small">' + x.qty + ' ' + esc(x.unit) + (x.rate ? ' × ' + moneyRaw(x.rate) : '') + '</div></td><td class="n">' + moneyRaw(x.total) + '</td><td>' + deptSel(x.dept, 'class="dsel" data-npi="' + k + '" aria-label="قسم البند ' + esc(x.code) + '"') + '</td>' +
        '<td><input type="date" class="dt" data-npd="' + k + '" data-k="start" value="' + esc(x.start || '') + '" aria-label="بداية البند ' + esc(x.code) + '"></td><td><input type="date" class="dt" data-npd="' + k + '" data-k="end" value="' + esc(x.end || '') + '" aria-label="نهاية البند ' + esc(x.code) + '"></td><td class="n small">' + (days ? days + ' يوم' : '—') + '</td></tr>';
    });
  });
  return h + '</tbody></table></div>';
}
// Client details change with the project kind: a government body, a company, or a private person (with civil ID).
function clientFields(f, n) {
  const fv = k => esc(f[k] || ''), kind = f.kind || 'gov';
  if (kind === 'gov') return '<div class="fr"><label class="fld"><span>الجهة الحكومية (العميل)</span><input data-npf="client" id="np-client" value="' + fv('client') + '" placeholder="مثال: وزارة التراث والسياحة"></label></div>';
  if (kind === 'company') return '<div class="sub-card"><b class="small">بيانات الشركة</b><div class="fr"><label class="fld"><span>اسم الشركة</span><input data-npf="client" id="np-client" required value="' + fv('client') + '"></label><label class="fld"><span>رقم السجل التجاري</span><input data-npf="cCr" id="np-cr" dir="ltr" required value="' + fv('cCr') + '"></label></div>' +
    '<div class="fr"><label class="fld"><span>رقم الهاتف (اختياري)</span><input data-npf="cPhone" id="np-phone" type="tel" dir="ltr" value="' + fv('cPhone') + '" placeholder="9XXXXXXX"></label><label class="fld"><span>نسخة السجل التجاري' + (n.idFile ? ' ✓ ' + esc(n.idFile.name) : '') + '</span><input id="np-idf" type="file" accept="image/*,.pdf"' + (n.idFile ? '' : ' required') + '></label></div><div class="fr"><label class="fld"><span>البريد الإلكتروني (اختياري)</span><input data-npf="cEmail" id="np-email" type="email" dir="ltr" value="' + fv('cEmail') + '"></label></div></div>';
  return '<div class="sub-card"><b class="small">بيانات العميل</b><div class="fr"><label class="fld"><span>اسم العميل</span><input data-npf="client" id="np-client" required value="' + fv('client') + '"></label><label class="fld"><span>رقم الهاتف (اختياري)</span><input data-npf="cPhone" id="np-phone" type="tel" dir="ltr" value="' + fv('cPhone') + '" placeholder="9XXXXXXX"></label></div>' +
    '<div class="fr"><label class="fld"><span>رقم البطاقة الشخصية</span><input data-npf="cId" id="np-cid" dir="ltr" required inputmode="numeric" value="' + fv('cId') + '"></label><label class="fld"><span>نسخة من البطاقة الشخصية' + (n.idFile ? ' ✓ ' + esc(n.idFile.name) : '') + '</span><input id="np-idf" type="file" accept="image/*,.pdf"' + (n.idFile ? '' : ' required') + '></label></div><div class="fr"><label class="fld"><span>البريد الإلكتروني (اختياري)</span><input data-npf="cEmail" id="np-email" type="email" dir="ltr" value="' + fv('cEmail') + '"></label></div></div>';
}
function npBoqCard(n, f) {
  const fv = k => esc(f[k] || '');
  return '<div class="card"><h2>2. جدول الكميات BOQ ومدة تنفيذ كل بند</h2>' + (!n.imp ? '<label class="mfa-rem np-noboq"><input type="checkbox" id="np-noboq"' + (f.noboq ? ' checked' : '') + '> <span>تجاوز BOQ الآن (لمشروع صغير). يمكن رفع ملف BOQ لاحقاً من صفحة المشروع.</span></label>' : '') + (!f.start || !f.end ? '<div class="flag warn">أدخل تاريخ البداية وموعد التسليم في بيانات المشروع قبل رفع الملف، ليحدد النظام لكل بند مدته الصحيحة.</div>' : '') +
    '<div class="fr"><label class="fld"><span>ملف BOQ (Excel هو الأفضل، أو PDF أو صورة)</span><input id="np-file" type="file" accept=".xlsx,.xls,.csv,.pdf,image/*"></label><div class="fld"><span>&nbsp;</span><button type="button" class="btn pri" data-act="npAnalyze"' + (n.busy ? ' disabled' : '') + '>' + (n.busy ? esc(n.busy) : 'اقرأ الملف') + '</button></div></div>' +
    '<span class="hint">يُقرأ ملف Excel أو PDF المصدَّر من Excel فوراً. ويُقرأ PDF المصوَّر أو الصورة داخل النظام أيضاً، لكنه يستغرق وقتاً أطول (من 5 إلى 15 ثانية تقريباً للصفحة حسب جهازك).</span>' +
    '<details' + (f.paste ? ' open' : '') + '><summary class="hint" style="cursor:pointer">أو الصق الجدول من Excel</summary><textarea data-npf="paste" id="np-boq" class="paste" placeholder="' + (window.LANG === 'en' ? 'Item No\tDescription\tQty\tUnit\tUnit rate\tTotal\n2\tDesign works\n2.1\tPreliminary architectural design\t1\tLump sum\t3000\t3000' : 'رقم البند\tالوصف\tالكمية\tالوحدة\tسعر الوحدة\tالإجمالي\n2\tأعمال التصميم\n2.1\tالتصميم المعماري المبدئي\t1\tمقطوعية\t3000\t3000') + '">' + fv('paste') + '</textarea>' +
    '<span class="hint">انسخ الجدول من Excel مع سطر العناوين. النظام يتعرف على الأعمدة بنفسه.</span><div><button type="button" class="btn sm" data-act="npPaste">اقرأ الملصق</button></div></details>' +
    boqReview(n) + '<div class="fld" style="margin-top:14px"><span>' + (n.items.length ? 'الأقسام المشاركة: تحددت تلقائياً من توزيع البنود، وتقدر تعدلها' : 'الأقسام المشاركة: تتحدد تلقائياً بعد قراءة ملف BOQ، أو اخترها بنفسك') + '</span><div class="chk">' + Object.entries(DEPTS).map(([k, l]) => '<label><input type="checkbox" name="np-dept" value="' + k + '"' + (f.depts.includes(k) ? ' checked' : '') + '>' + l + '</label>').join('') + '</div></div></div>';
}
function vTrash() {
  if (me.role !== 'admin') return '<div class="empty">سلة المحذوفات لمسؤول النظام فقط.</div>';
  const L = (S.trash || []).slice().sort((a, b) => b.at.localeCompare(a.at));
  return '<div class="head"><div class="t"><h1>سلة المحذوفات</h1><span class="muted"><span>المشاريع المحذوفة تبقى هنا ولا يراها غيرك.</span> <span>استرجعها كما كانت، أو احذفها نهائياً.</span></span></div></div>' +
    (L.length ? '<div class="card"><div class="tbl"><table class="dt" data-name="trash"><thead><tr><th>المشروع</th><th>المحتوى</th><th>حذفه</th><th>تاريخ الحذف</th><th></th></tr></thead><tbody>' +
      L.map(t => '<tr><td><b class="num">' + esc(t.code) + '</b><div class="small">' + esc(t.name) + '</div></td><td class="small">' + t.n.boq + ' بند BOQ · ' + t.n.req + ' طلب مواد · ' + t.n.pc + ' بيتي كاش · ' + t.n.doc + ' مستند</td><td class="small">' + esc(nameOf(t.byId)) + '</td><td class="small num">' + fd(t.at) + ' ' + hm(t.at) + '</td>' +
        '<td><button class="btn sm pri" data-act="trashBack" data-v="' + t.id + '">استرجاع</button> <button class="btn sm bad" data-act="trashKill" data-v="' + t.id + '">حذف نهائي</button></td></tr>').join('') + '</tbody></table></div></div>'
      : '<div class="card"><div class="empty">سلة المحذوفات فارغة.</div></div>');
}
function vNewProject(imp) {
  // imp = a saved project with no BOQ yet: the same reader fills that project instead of creating a new one
  const ip = imp && P(imp);
  if (imp) { if (!ip) return '<div class="empty">المشروع غير موجود.</div>'; if (!canImportBoq(ip)) return '<div class="empty">لا يمكن استيراد BOQ لهذا المشروع.</div>';
    if (!ui.np || ui.np.imp !== imp) ui.np = { imp, f: { code: ip.code, kind: ip.kind, start: ip.start, end: ip.end, depts: (ip.depts || []).slice() }, sections: [], items: [], tasks: [], notes: '', stated: 0, schedNotes: '', busy: '' }; }
  else if (ui.np && ui.np.imp) ui.np = null;
  if (!imp && !canNewProject()) return '<div class="empty">إضافة المشاريع لرؤساء الأقسام والإدارة.</div>';
  const n = npState(), f = n.f;
  if (imp) return '<div class="head"><div class="t"><span class="crumb"><a href="#projects">المشاريع</a> / <a href="#p-' + ip.id + '">' + esc(pName(ip)) + '</a></span><h1>استيراد BOQ من ملف</h1><span class="muted">' + esc(ip.name) + '</span></div></div>' +
    '<form class="f" data-form="project" data-imp="' + ip.id + '">' + npBoqCard(n, f) + '<div class="actions"><button class="btn pri" type="submit"' + (n.busy ? ' disabled' : '') + '>حفظ البنود في المشروع</button><a class="btn" href="#p-' + ip.id + '">إلغاء</a></div></form>';
  const fv = k => esc(f[k] || '');
  let h = '<div class="head"><div class="t"><span class="crumb"><a href="#projects">المشاريع</a> / مشروع جديد</span><h1>مشروع جديد</h1><span class="muted">ارفع ملف BOQ ليقرأه النظام ويوزّع البنود على الأقسام ويحدد مدة كل بند. تراجع كل شيء قبل الحفظ.</span></div><div class="actions"><button class="btn" data-act="npReset">بدء من جديد</button></div></div>' +
    '<form class="f" data-form="project">' +
    '<div class="card"><h2>1. بيانات المشروع</h2>' +
    '<div class="fr"><label class="fld"><span>كود المشروع</span><input id="np-code" value="' + nextCode() + '" dir="ltr" readonly tabindex="-1" class="ro" title="يتولد تلقائياً عند الحفظ"></label><label class="fld"><span>نوع المشروع</span><select data-npf="kind" id="np-kind">' + Object.entries(KIND).map(([k, l]) => '<option value="' + k + '"' + ((f.kind || 'gov') === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label></div>' +
    '<div class="fr"><label class="fld"><span>اسم المشروع الكامل</span><input data-npf="name" id="np-name" required value="' + fv('name') + '"></label><label class="fld"><span>اسم مختصر (يظهر في القوائم)</span><input data-npf="short" id="np-short" required value="' + fv('short') + '"></label></div>' +
    clientFields(f, n) +
    '<div class="fr"><label class="fld"><span>تفاصيل الموقع (المنطقة أو العنوان)</span><input data-npf="loc" id="np-loc" value="' + fv('loc') + '" placeholder="مثال: الخوض، قرب جامعة السلطان قابوس"></label></div>' +
    '<div class="fr np-map"><label class="fld"><span>موقع المشروع على الخريطة (رابط Google Maps)</span><input data-npf="map" id="np-map" name="gmap" dir="ltr" value="' + fv('map') + '" placeholder="https://www.google.com/maps/..."' + (f.nomap ? ' disabled' : '') + '><small class="muted" id="np-map-ok" dir="auto">' + npMapHint(f) + '</small></label>' +
    '<label class="mfa-rem np-nomap"><input type="checkbox" id="np-nomap"' + (f.nomap ? ' checked' : '') + '> تجاهل الموقع الآن</label></div>' +
    '<div class="fr"><label class="fld"><span>المحافظة</span><select data-npf="gov" id="np-gov" required>' + govOpts(f.gov) + '</select></label><label class="fld"><span>الولاية</span><select data-npf="wil" id="np-wil" required>' + wilOpts(f.gov, f.wil) + '</select></label></div>' +
    '<div class="fr"><label class="fld"><span>تاريخ البداية</span><input data-npf="start" id="np-start" type="date" required value="' + fv('start') + '"></label><label class="fld"><span>موعد التسليم المتفق عليه</span><input data-npf="end" id="np-end" type="date" required value="' + fv('end') + '"></label></div>' +
    '</div>';
  h += npBoqCard(n, f);
  return h + '<div class="actions"><button class="btn pri" type="submit"' + (ui.np && ui.np.busy ? ' disabled' : '') + '>حفظ المشروع</button><a class="btn" href="#projects">إلغاء</a></div></form>';
}
function parseNum(s) { if (s == null) return NaN; s = String(s).replace(/[,\s]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); return s === '' ? NaN : +s; }
function parseDate(s) {
  s = (s || '').trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/))) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); }
  return null;
}

async function callFn(body, okMsg) {
  const { data, error } = await sb.functions.invoke('manage-user', { body });
  let msg = data && data.error;
  if (error && !msg) { try { const j = await error.context.json(); msg = j.error; } catch (e) { msg = errMsg(error); } }
  if (msg) { toast(msg, true); return false; }
  if (okMsg) toast(okMsg);
  return data || true;
}

/* ---------- BOQ reading: built-in engine first, AI only for scanned PDFs and images ---------- */
const fileB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(f); });
function loadScript(src, name) {
  if (window[name]) return Promise.resolve(window[name]);
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[name]); s.onerror = () => no(new Error('تعذّر تحميل مكتبة القراءة، تأكد من الإنترنت')); document.head.appendChild(s); });
}
const loadXLSX = () => loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'XLSX');
async function readSheets(f) {
  const X = await loadXLSX(); const wb = X.read(await f.arrayBuffer(), { cellDates: false });
  let res = null;
  wb.SheetNames.forEach(n => { const aoa = X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '', blankrows: false }); const before = res ? res.items.length : 0; res = BOQ.parseRows(aoa, res || undefined); if (res.items.length === before && !before) res.sections = []; });
  return res;
}
// Text PDFs (exported from Excel/Word): rebuild table rows from text positions. Scanned PDFs return null.
async function pdfDoc(f) {
  const L = await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'pdfjsLib');
  L.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return L.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
}
async function readPdfText(f) {
  const doc = await pdfDoc(f);
  const lines = []; let chars = 0;
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent(); const rows = {};
    tc.items.forEach(t => { const s = (t.str || '').trim(); if (!s) return; chars += s.length; const y = Math.round(t.transform[5] / 4); (rows[y] = rows[y] || []).push({ x: t.transform[4], w: t.width || 0, s }); });
    Object.keys(rows).map(Number).sort((a, b) => b - a).forEach(y => lines.push(rows[y]));
  }
  if (chars < 40 * doc.numPages) return null;
  // Column positions come from the header row; every other text piece goes to the nearest column.
  const hdr = lines.find(r => { const t = r.map(c => c.s).join(' '); return /(qty|quantity|الكمية)/i.test(t) && /(desc|الوصف|البيان)/i.test(t); });
  if (!hdr) return null;
  const cols = hdr.slice().sort((a, b) => a.x - b.x).map(c => c.x + c.w / 2);
  const aoa = lines.map(r => { const row = cols.map(() => ''); r.forEach(c => { const cx = c.x + c.w / 2; let bi = 0; cols.forEach((x, i) => { if (Math.abs(x - cx) < Math.abs(cols[bi] - cx)) bi = i; }); row[bi] = (row[bi] ? row[bi] + ' ' : '') + c.s; }); return row; });
  const res = BOQ.parseRows(aoa);
  return res.items.length ? res : null;
}
async function pdfParts(file, per) {
  const L = await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js', 'PDFLib');
  const src = await L.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const n = src.getPageCount(), out = [];
  if (n <= per) return [await fileB64(file)];
  for (let i = 0; i < n; i += per) {
    const d = await L.PDFDocument.create();
    (await d.copyPages(src, Array.from({ length: Math.min(per, n - i) }, (_, k) => i + k))).forEach(pg => d.addPage(pg));
    out.push(await d.saveAsBase64());
  }
  return out;
}
async function pool(jobs, size, onDone, keepGoing) {
  const res = new Array(jobs.length); let next = 0, done = 0;
  async function worker() { while (next < jobs.length) { const i = next++; try { res[i] = await jobs[i](); } catch (e) { try { res[i] = await jobs[i](); } catch (e2) { if (!keepGoing) throw e2; res[i] = { failed: e2, part: i + 1 }; } } onDone(++done, jobs.length); } }
  await Promise.all(Array.from({ length: Math.min(size, jobs.length) }, worker));
  return res;
}
const quietAi = async body => { const { data, error } = await sb.functions.invoke('analyze-boq', { body }); let msg = data && data.error; if (error && !msg) { try { msg = (await error.context.json()).error; } catch (e) { msg = errMsg(error); } } if (msg) throw new Error(msg); return data; };
async function readWithAI(bodies, progress) {
  const parts = await pool(bodies.map((b, i) => () => quietAi(Object.assign({ mode: 'extract', part: { n: i + 1, of: bodies.length } }, b))), 6, progress, true);
  const bad = parts.filter(d => d && d.failed).length; if (bad === parts.length) throw parts[0].failed;
  const res = { sections: [], items: [], stated: 0, warnings: [], notes: [] };
  parts.forEach(d => {
    (d.sections || []).forEach(x => { if (!res.sections.find(y => y[0] === x.code)) res.sections.push([x.code, x.name]); });
    (d.items || []).forEach(i => { let code = String(i.code || '').trim() || String(res.items.length + 1); if (res.items.find(y => y.code === code && y.desc === i.description && y.total === (+i.total || 0))) return; for (let q = 2; res.items.find(y => y.code === code); q++) code = String(i.code) + '·' + q; res.items.push({ code, desc: i.description, qty: +i.qty || 1, unit: i.unit || '', rate: +i.rate || 0, total: +i.total || 0, sec: String(i.section_code || String(i.code).split(/[./-]/)[0]), sub: '', dept: i.dept || null }); });
    if (+d.stated_total > res.stated) res.stated = +d.stated_total;
    if (d.notes && d.notes.trim()) res.notes.push(d.notes.trim());
  });
  const miss = parts.filter(d => d && d.failed).map(d => d.part); if (miss.length) res.notes.unshift('أجزاء لم تُقرأ (كل جزء صفحتان): ' + miss.join('، ') + '. راجعها أو أعد قراءة الملف');
  res.notes = res.notes.join(' · ');
  return res;
}
function rerender() { npSync(); render(); }
function addDepts(n) { n.items.forEach(i => { if (i.dept && !n.f.depts.includes(i.dept)) n.f.depts.push(i.dept); }); }
function npPlan(n) { if (n.f.start && n.f.end && n.f.end >= n.f.start && n.items.length) { BOQ.schedule(n.items, n.f.start, n.f.end); n.planFor = n.f.start + '|' + n.f.end; } }
function npTake(n, res, via) {
  n.sections = res.sections; n.items = res.items; n.stated = res.stated || 0; n.statedGrand = res.statedGrand || 0; n.checks = res.checks || []; n.warnings = res.warnings || []; n.notes = res.notes || ''; n.via = via;
  BOQ.classify(n.sections, n.items, true); addDepts(n); npPlan(n);
}
function npDatesOk(n) {
  if (!n.f.start || !n.f.end) { toast('أدخل تاريخ البداية وموعد التسليم أولاً لتتوزع مدة البنود بشكل صحيح', true); const el = document.getElementById(n.f.start ? 'np-end' : 'np-start'); if (el) el.focus(); return false; }
  if (n.f.end < n.f.start) { toast('موعد التسليم قبل تاريخ البداية', true); return false; }
  return true;
}
async function npAnalyze() {
  const n = npState(); npSync();
  if (!npDatesOk(n)) return;
  const f = (document.getElementById('np-file') || {}).files; const file = f && f[0];
  if (!file) return toast('اختر ملف BOQ أولاً', true);
  if (file.size > 20 * 1024 * 1024) return toast('حجم الملف أكبر من 20 ميجا', true);
  const name = file.name.toLowerCase(), t0 = Date.now();
  const busy = t => { n.busy = t; const b = document.querySelector('[data-act=npAnalyze]'); if (b) { b.textContent = t; b.disabled = true; } const sv = document.querySelector('[data-form=project] [type=submit]'); if (sv) { sv.disabled = true; sv.title = 'انتظر حتى تنتهي قراءة BOQ'; } };
  try {
    if (/\.(xlsx|xls|xlsm|csv)$/.test(name)) {
      busy('جاري القراءة…'); const res = await readSheets(file);
      if (!res || !res.items.length) throw new Error('ما لقيت بنود في ملف Excel. تأكد إن فيه أعمدة الوصف والكمية أو الإجمالي');
      npTake(n, res, 'قُرئ من Excel في ' + ((Date.now() - t0) / 1000).toFixed(1) + ' ثانية');
    } else if (name.endsWith('.pdf') || file.type === 'application/pdf') {
      busy('جاري القراءة…'); let res = null;
      try { res = await readPdfText(file); } catch (e) { res = null; }
      if (res) npTake(n, res, 'قُرئ من نص ملف PDF في ' + ((Date.now() - t0) / 1000).toFixed(1) + ' ثانية');
      else {
        // Scanned PDF: the AI reads it first (it also reads prices written by hand); the app's own reader is the
        // fallback, and the only reader for people who can't start the AI.
        let r = null, aiErr = null;
        if (canAi()) {
          try {
            busy('القراءة بالذكاء الاصطناعي…');
            const bodies = (await pdfParts(file, 2)).map(d => ({ file: { name: file.name, mime: 'application/pdf', data: d } }));
            busy('القراءة بالذكاء الاصطناعي… 0 من ' + bodies.length);
            r = await readWithAI(bodies, (d, t) => busy('القراءة بالذكاء الاصطناعي… ' + d + ' من ' + t));
            if (!r.items.length) { aiErr = new Error(r.notes || 'ما لقى الـ AI بنود في الملف'); r = null; }
          } catch (e) { console.warn(e); aiErr = e; r = null; }
        }
        if (r) npTake(n, r, 'الملف مصوَّر، فقُرئ بالذكاء الاصطناعي في ' + Math.round((Date.now() - t0) / 1000) + ' ثانية. راجع الأرقام قبل الحفظ');
        else {
          let rows = null;
          try { const doc = await pdfDoc(file); busy('الملف مصوّر، جاري قراءة الصور…'); rows = await BOQOCR.readPdf(doc, (p, t) => busy('قُرئت ' + p + ' من ' + t + ' صفحات…')); } catch (e) { console.warn(e); }
          const ocr = rows ? BOQ.parseRows(rows) : null;
          if (!ocr || !ocr.items.length) throw aiErr || new Error('تعذّرت قراءة بنود من هذا الملف');
          npTake(n, ocr, 'الملف مصوَّر وقُرئ داخل النظام في ' + Math.round((Date.now() - t0) / 1000) + ' ثانية. الأسعار المكتوبة بخط اليد قد لا تُقرأ بدقة، راجع الأرقام قبل الحفظ' + (aiErr ? ' (لم يعمل الذكاء الاصطناعي: ' + errMsg(aiErr) + ')' : ''));
        }
      }
    } else if (/^image\//.test(file.type)) {
      let r = null, aiErr = null;
      if (canAi()) { try { busy('القراءة بالذكاء الاصطناعي…'); r = await readWithAI([{ file: { name: file.name, mime: file.type, data: await fileB64(file) } }], () => {}); if (!r.items.length) r = null; } catch (e) { console.warn(e); aiErr = e; } }
      if (r) npTake(n, r, 'قُرئت الصورة بالذكاء الاصطناعي. راجع الأرقام قبل الحفظ');
      else {
        busy('جاري قراءة الصورة…');
        let ocr = null; try { ocr = BOQ.parseRows(await BOQOCR.readImage(file)); } catch (e) { console.warn(e); }
        if (!ocr || !ocr.items.length) throw aiErr || new Error('تعذّرت قراءة بنود من هذه الصورة');
        npTake(n, ocr, 'قُرئت الصورة داخل النظام. راجع الأرقام قبل الحفظ' + (aiErr ? ' (لم يعمل الذكاء الاصطناعي: ' + errMsg(aiErr) + ')' : ''));
      }
    } else throw new Error('نوع الملف غير مدعوم. ارفع Excel أو PDF أو صورة');
    toast('تمت قراءة ' + n.items.length + ' بند');
  } catch (e) { toast(errMsg(e), true); }
  n.busy = ''; render();
}
const A2 = {
  npReset: () => { ui.np = null; render(); },
  npAnalyze: () => npAnalyze(),
  npPaste: () => {
    const n = npState(); npSync(); if (!npDatesOk(n)) return; const r = BOQ.parseText(n.f.paste || '');
    if (!r.items.length) return toast('تعذّرت قراءة بنود من النص الملصق. انسخ الجدول مع سطر العناوين', true);
    npTake(n, r, 'قُرئ من النص الملصق'); render();
  },
  npClassify: () => { const n = npState(); npSync(); n.items.forEach(i => { i.dept = null; }); BOQ.classify(n.sections, n.items); addDepts(n); npPlan(n); render(); toast('تم توزيع البنود على الأقسام'); },
  npSchedule: () => { const n = npState(); npSync(); if (!n.f.start || !n.f.end || n.f.end < n.f.start) return toast('حدد تاريخ البداية وموعد التسليم أولاً', true); npPlan(n); render(); toast('تم حساب مدة كل بند'); },
  schedEdit: d => { const p = P(d.v); ui.ted = { pid: p.id, list: p.boq.map(b => ({ id: b.id, start: b.ps || '', end: b.pe || '', s0: b.ps || '', e0: b.pe || '', q: b.q, r: b.r, q0: b.q, r0: b.r, dp: b.dept || '', dp0: b.dept || '' })) }; render(); },
  print: () => window.print(),
  repCsv: d => repCsv(d.v),
  goDocs: d => { ui.tab = 'docs'; location.hash = 'p-' + d.v; },
  v3shot: () => { if (!V3 || !V3.viewer) return; const a = document.createElement('a'); a.href = V3.viewer.renderer.domElement.toDataURL('image/png'); a.download = 'Carbon-3D-' + iso(today) + '.png'; document.body.appendChild(a); a.click(); a.remove(); },
  repClear: () => { ui.rf = { pid: '', from: '', to: '', sup: '' }; render(); },
  itemEdit: d => { const p = P(d.p), x = p && p.boq.find(i => i.id === d.v); if (!x) return; const mv = can('money.view');
    modal('تعديل البند ' + x.c, '<form class="f" data-form="itemEdit" data-p="' + p.id + '" data-v="' + x.id + '"><div class="fr"><label class="fld"><span>رقم البند</span><input id="ie-c" required value="' + esc(x.c) + '" dir="ltr"></label><span></span></div><label class="fld"><span>الوصف</span><textarea id="ie-d" rows="5" required>' + esc(x.d) + '</textarea></label>' +
      '<div class="fr"><label class="fld"><span>الكمية</span><input id="ie-q" type="number" step="any" min="0" required value="' + x.q + '" dir="ltr"></label><label class="fld"><span>الوحدة</span><input id="ie-u" value="' + esc(x.u || '') + '"></label>' +
      (mv ? '<label class="fld"><span>سعر الوحدة</span><input id="ie-r" type="number" step="any" min="0" value="' + x.r + '" dir="ltr"></label>' : '') + '</div>' +
      (mv ? '<p class="small muted" id="ie-t">القيمة: ' + money(x.q * x.r) + '</p>' : '') + '<p class="small muted">التعديل يُسجَّل في سجل النشاط باسمك.</p>' +
      '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button>' +
      (x.dr ? '<span class="pill p-warn" style="margin-inline-start:auto">طلب الإزالة بانتظار موافقة صاحب الشركة</span>' : '<button class="btn bad" type="button" data-act="boqRemAsk" data-p="' + p.id + '" data-v="' + x.id + '" style="margin-inline-start:auto">طلب إزالة البند</button>') + '</div></form>'); },
  boqRemAsk: d => { const p = P(d.p), x = p && p.boq.find(i => i.id === d.v); if (!x) return;
    modal('طلب إزالة البند ' + x.c, '<form class="f" data-form="boqRemAsk" data-v="' + x.id + '"><p class="small">' + esc(String(x.d || '').slice(0, 200)) + '</p><p class="small muted">يُرسل الطلب إلى صاحب الشركة، ولا يُزال البند إلا بعد موافقته. طلبات المواد والمصروفات المرتبطة به تبقى.</p><label class="fld"><span>سبب الإزالة</span><textarea id="br-r" rows="3" required></textarea></label><div class="actions"><button class="btn pri" type="submit">إرسال للموافقة</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  boqRemOk: async (d, el) => { if (!confirm('الموافقة على إزالة هذا البند من المشروع؟')) return; el.disabled = true; try { await run(sb.rpc('boq_remove_decide', { p_item: d.v, p_ok: true, p_note: null }), 'أُزيل البند من المشروع'); } catch (e) { el.disabled = false; return; } refresh(); },
  boqRemNo: async (d, el) => { const n = prompt('سبب الرفض (اختياري)') ; if (n === null) return; el.disabled = true; try { await run(sb.rpc('boq_remove_decide', { p_item: d.v, p_ok: false, p_note: n }), 'رُفض طلب الإزالة'); } catch (e) { el.disabled = false; return; } refresh(); },
  secMove: d => { const p = P(d.p); if (!p) return;
    const nums = [...new Set(p.boq.map(b => b.s).filter(c => /^\d+$/.test(c)))].map(Number).sort((a, b) => a - b), nm = c => { const z = p.sections.find(x => x[0] === String(c)); return z && z[1] ? z[1] : 'قسم ' + c; };
    modal('نقل القسم ' + d.v + ' · ' + nm(d.v), '<form class="f" data-form="secMove" data-p="' + p.id + '" data-v="' + esc(d.v) + '"><label class="fld"><span>الرقم الجديد للقسم</span><select id="sm-to">' +
      nums.map(n => '<option value="' + n + '"' + (String(n) === d.v ? ' selected' : '') + '>' + n + ' · ' + esc(String(n) === d.v ? nm(n) + ' (الحالي)' : 'مكان ' + nm(n)) + '</option>').join('') + '<option value="' + (nums[nums.length - 1] + 1) + '">' + (nums[nums.length - 1] + 1) + ' · في الآخر</option></select></label>' +
      '<p class="small muted">يأخذ القسم الرقم الجديد مع كل بنوده (مثلاً ' + esc(d.v) + '.1 ← 1.1)، والأقسام التي بينهما تتأخر أو تتقدم رقماً واحداً. طلبات المواد والمصروفات تبقى مرتبطة ببنودها، والعملية تُسجَّل في سجل النشاط.</p>' +
      '<div class="actions"><button class="btn pri" type="submit">نقل</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  subAdd: d => { const p = P(d.p); if (!p) return;
    const used = p.sections.map(z => String(z[0])).concat(p.boq.filter(b => String(b.c || '').split('.').length >= 3).map(b => String(b.c).split('.').slice(0, 2).join('.'))).filter(c => c.startsWith(d.v + '.')).map(c => +c.split('.')[1] || 0);
    const next = d.v + '.' + ((used.length ? Math.max(...used) : 0) + 1);
    modal('قسم فرعي تحت القسم ' + d.v, '<form class="f" data-form="subAdd" data-p="' + p.id + '" data-s="' + esc(d.v) + '"><div class="fr"><label class="fld"><span>رقم القسم الفرعي</span><input id="sa-c" required value="' + esc(next) + '" dir="ltr"></label><label class="fld"><span>اسم القسم الفرعي</span><input id="sa-n" required placeholder="مثال: Employee Workstation"></label></div><p class="small muted">البنود التي يبدأ رقمها بهذا الرقم (مثل ' + esc(next) + '.1) تظهر تحته تلقائياً. البنود الموجودة تنتقل إليه مباشرة إن كانت أرقامها تبدأ به، وإلا عدّل رقم البند من زر "تعديل".</p><div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  secRename: d => { const p = P(d.p), sec = p.sections.find(x => x[0] === d.v) || [d.v, '']; modal('اسم القسم ' + d.v, '<form class="f" data-form="secRename" data-p="' + p.id + '" data-v="' + esc(d.v) + '"><label class="fld"><span>اسم القسم</span><input id="sr-n" required value="' + esc(sec[1] && !/^قسم /.test(sec[1]) ? sec[1] : '') + '" placeholder="مثال: الأعمال الإنشائية"></label><div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  logReload: () => { ui.logRows = null; render(); },
  gcol: d => { ui.gcol = ui.gcol || {}; if (ui.gcol[d.v]) delete ui.gcol[d.v]; else ui.gcol[d.v] = 1; render(); },
  gfold: d => { const p = P(d.v); if (Object.keys(ui.gcol || {}).length) ui.gcol = {}; else { ui.gcol = {}; p.boq.forEach(b => { ui.gcol[b.s] = 1; }); } render(); },
  schedCancel: () => { ui.ted = null; render(); },
  schedAuto: d => {
    const p = P(d.v); const items = p.boq.map(b => ({ id: b.id, code: b.c, desc: b.d, total: b.t, dept: b.dept, sec: b.s }));
    BOQ.classify(p.sections, items, true); BOQ.schedule(items, p.start, p.end);
    const old = ui.ted && ui.ted.pid === p.id ? ui.ted.list : []; // unsaved quantity, price and department edits are kept; only dates are recalculated
    ui.ted = { pid: p.id, list: items.map(i => { const b = p.boq.find(x => x.id === i.id), o = old.find(x => x.id === i.id); return { id: i.id, start: i.start, end: i.end, s0: b.ps || '', e0: b.pe || '', q: o ? o.q : b.q, r: o ? o.r : b.r, q0: b.q, r0: b.r, dp: o ? o.dp : b.dept || '', dp0: b.dept || '' }; }) };
    render(); toast('أُعيد حساب أيام تنفيذ البنود. راجعها واضغط حفظ');
  },
  schedSave: async (d, el) => {
    const ch = ui.ted.list.filter(r => r.start !== r.s0 || r.end !== r.e0), chp = ui.ted.list.filter(r => +r.q !== +r.q0 || +r.r !== +r.r0), chd = ui.ted.list.filter(r => (r.dp || '') !== (r.dp0 || ''));
    if (!ch.length && !chp.length && !chd.length) { ui.ted = null; render(); return; }
    const bad = ch.find(r => !r.start || !r.end || r.end < r.start);
    if (bad) { const b = P(ui.ted.pid).boq.find(x => x.id === bad.id); return toast('راجع تواريخ البند ' + (b ? b.c : ''), true); }
    const badP = chp.find(r => r.q === '' || r.r === '' || +r.q < 0 || +r.r < 0);
    if (badP) { const b = P(ui.ted.pid).boq.find(x => x.id === badP.id); return toast('راجع كمية وسعر البند ' + (b ? b.c : ''), true); }
    el.disabled = true;
    try {
      if (ch.length) await run(sb.rpc('set_item_dates', { p_items: ch.map(r => ({ id: r.id, start: r.start, end: r.end })) }));
      if (chp.length) await run(sb.rpc('set_item_prices', { p_items: chp.map(r => ({ id: r.id, qty: +r.q, rate: +r.r })) }));
      if (chd.length) await run(sb.rpc('set_item_depts', { p_items: chd.map(r => ({ id: r.id, dept: r.dp || null })) }));
      toast('تم حفظ ' + new Set(ch.concat(chp, chd).map(r => r.id)).size + ' بند'); ui.ted = null; refresh();
    } catch (e) { el.disabled = false; }
  },
  schedApprove: d => { const p = P(d.v); modal('اعتماد الجدول الزمني - ' + pName(p), '<form class="f" data-form="schedOk" data-v="' + p.id + '"><p class="small">مدة ' + p.boq.filter(b => b.ps).length + ' بند من ' + fd(p.start) + ' إلى ' + fd(p.end) + '. يمكن لمهندس الموقع تحديث التواريخ بعد الاعتماد حسب سير العمل.</p><label class="fld"><span>ملاحظة (اختياري)</span><input id="so-n"></label><div class="actions"><button class="btn ok" type="submit">اعتماد</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  boqClassify: async (d, el) => {
    const p = P(d.v); const todo = p.boq.filter(b => !b.dept).map(b => ({ id: b.id, code: b.c, desc: b.d, total: b.t, sec: b.s, dept: null })); if (!todo.length) return;
    el.disabled = true;
    try {
      BOQ.classify(p.sections, todo);
      const groups = {}; todo.forEach(b => (groups[b.dept] = groups[b.dept] || []).push(b.id));
      for (const k of Object.keys(groups)) await run(sb.from('boq_items').update({ dept: k }).in('id', groups[k]));
      const ds = [...new Set(p.depts.concat(Object.keys(groups)))];
      if (ds.length !== p.depts.length) await run(sb.from('projects').update({ depts: ds }).eq('id', p.id));
      toast('تم توزيع ' + todo.length + ' بند على الأقسام');
    } catch (e) { }
    refresh();
  },
  bdeptFilter: d => { ui.bdept = d.v; render(); },
  reqItemsSave: async (d, el) => {
    const items = [...document.querySelectorAll('[data-ri]')].reduce((m, x) => { const o = m[x.dataset.ri] = m[x.dataset.ri] || { id: x.dataset.ri }; o[x.dataset.k] = x.value; return m; }, {});
    const list = Object.values(items); if (list.some(x => !String(x.d || '').trim())) return toast('اكتب اسم كل مادة', true);
    el.disabled = true; try { await run(sb.rpc('set_request_items', { p_req: d.v, p_items: list }), 'حُفظت المواد والأسعار'); } catch (e) { el.disabled = false; return; } refresh();
  },
  projOk: async (d, el) => { el.disabled = true; try { await run(sb.rpc('decide_project', { p_project: d.v, p_ok: true }), 'اعتُمد المشروع وأصبح ظاهراً للجميع'); } catch (e) { el.disabled = false; return; } refresh(); },
  boqAdd: d => {
    const p = P(d.v), last = p.boq.concat(p.boqNew).slice(-1)[0], sec = last ? last.s : (p.sections[0] || ['1'])[0];
    // Only real sections (ones that hold items) and their sub-sections; empty leftovers from the file import are hidden.
    const all = p.boq.concat(p.boqNew), used = p.sections.filter(([c]) => !String(c).includes('.') && all.some(b => b.s === c));
    const subsOf = c => p.sections.filter(([z]) => String(z).startsWith(c + '.') && String(z).split('.').length === 2);
    const secOpts = used.map(([c, n]) => '<option value="' + esc(c) + '"' + (c === sec ? ' selected' : '') + '>' + esc(c + ' · ' + (n || 'قسم ' + c)) + '</option>' +
      subsOf(c).map(([z, zn]) => '<option value="' + esc(c + '|' + z) + '">' + esc('\u00A0\u00A0\u00A0↳ ' + z + ' · ' + (zn || '')) + '</option>').join('')).join('');
    const next = s => { if (String(s).includes('|')) { const z = s.split('|')[1], n = all.filter(b => String(b.c || '').startsWith(z + '.')).map(b => +String(b.c).slice(z.length + 1).split('.')[0] || 0); return z + '.' + ((n.length ? Math.max(...n) : 0) + 1); }
      const it = all.filter(b => b.s === s).map(b => b.c), m = it.length ? /^(.*?)(\d+)$/.exec(it[it.length - 1]) : null; return m ? m[1] + (+m[2] + 1) : s + '.' + (it.length + 1); };
    modal('إضافة بند BOQ - ' + pName(p), '<form class="f" data-form="boqadd" data-v="' + p.id + '"><div class="fr"><label class="fld"><span>القسم</span><select id="ba-s">' + secOpts + '<option value="__new">+ قسم جديد</option></select></label><label class="fld"><span>رقم البند</span><input id="ba-c" required dir="ltr" value="' + esc(next(sec)) + '"></label></div>' +
      '<div class="fr" id="ba-ns" hidden><label class="fld"><span>رقم القسم الجديد</span><input id="ba-sc" dir="ltr"></label><label class="fld"><span>اسم القسم الجديد</span><input id="ba-sn"></label></div>' +
      '<label class="fld"><span>وصف البند</span><textarea id="ba-d" rows="2" required></textarea></label>' +
      '<div class="fr"><label class="fld"><span>الكمية</span><input id="ba-q" type="number" min="0.001" step="any" required value="1"></label><label class="fld"><span>الوحدة</span><input id="ba-u" placeholder="م2، م3، عدد، مقطوعية"></label></div>' +
      '<div class="fr"><label class="fld"><span>سعر الوحدة (ر.ع)</span><input id="ba-r" type="number" min="0" step="0.001" required></label><label class="fld"><span>القسم المسؤول</span>' + deptSel(null, 'id="ba-dp"') + '</label></div>' +
      '<p class="muted small" id="ba-t" style="margin:0 0 8px"></p><p class="muted small">يُرسل البند للموافقة، وبعد الموافقة عليه يظهر في المشروع ويُحتسب في القيمة والإنجاز.</p>' +
      '<div class="actions"><button class="btn pri" type="submit">إرسال للموافقة</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
    const f = document.querySelector('form[data-form=boqadd]'), tot = () => { const q = +f.querySelector('#ba-q').value || 0, r = +f.querySelector('#ba-r').value || 0; f.querySelector('#ba-t').textContent = q && r ? 'قيمة البند: ' + money(q * r) + ' ر.ع (بدون الضريبة)' : ''; };
    f.addEventListener('input', tot);
    f.querySelector('#ba-s').addEventListener('change', e => { const nw = e.target.value === '__new'; f.querySelector('#ba-ns').hidden = !nw; f.querySelector('#ba-sc').required = nw; if (!nw) f.querySelector('#ba-c').value = next(e.target.value); });
    if (!used.length) { f.querySelector('#ba-s').value = '__new'; f.querySelector('#ba-ns').hidden = false; f.querySelector('#ba-sc').required = true; f.querySelector('#ba-c').value = ''; }
  },
  boqOk: async (d, el) => { el.disabled = true; try { const r = await run(sb.rpc('decide_boq_item', { p_item: d.v, p_ok: true })); toast(r === 'approved' ? 'اعتُمد البند وأصبح ظاهراً في المشروع' : 'سُجّلت موافقتك، والبند بانتظار الموافقة الأخرى'); } catch (e) { el.disabled = false; return; } refresh(); },
  boqNo: d => modal('رفض بند BOQ', '<form class="f" data-form="boqNo" data-v="' + d.v + '"><label class="fld"><span>سبب الرفض</span><input id="bn-n" required></label><div class="actions"><button class="btn bad" type="submit">رفض</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  mineAll: d => { ui.mineAll = !!d.v; render(); },
  projNo: d => modal('رفض المشروع', '<form class="f" data-form="projNo" data-v="' + d.v + '"><label class="fld"><span>سبب الرفض</span><input id="pn-n" required></label><div class="actions"><button class="btn bad" type="submit">رفض</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  voOk: async (d, el) => { el.disabled = true; try { await run(sb.rpc('decide_variation', { p_id: d.v, p_ok: true }), 'اعتُمد أمر التغيير VO (منفصل عن قيمة العقد)'); } catch (e) { el.disabled = false; return; } refresh(); },
  voNo: d => modal('رفض العمل الإضافي', '<form class="f" data-form="voNo" data-v="' + d.v + '"><label class="fld"><span>سبب الرفض</span><input id="vn-n" required></label><div class="actions"><button class="btn bad" type="submit">رفض</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  aiDesign: d => modal('✨ صمّم بـ AI', '<form class="f" data-form="aidesign" data-v="' + d.v + '"><label class="fld"><span>اسم التصميم</span><input id="ad-t" required placeholder="مثال: استراحة العائلة"></label>' +
    '<label class="fld"><span>ماذا تريد في المشروع؟</span><textarea id="ad-b" rows="6" required placeholder="مثال: استراحة دور واحد على أرض 30×25 م، مساحة البناء 250 م². مجلس رجال بمدخل مستقل ودورة مياه، صالة عائلية مفتوحة على مطبخ أمريكي، غرفتين نوم ماستر، غرفة خادمة، مسبح 8×4 م وتراس خشب وجلسة خارجية."></textarea></label>' +
    '<p class="muted small" style="margin:0">يرسم الذكاء الاصطناعي المخطط (الجدران والأبواب والنوافذ والغرف) ويؤثثه، وينتج نموذجاً ثلاثي الأبعاد يمكنك التجول فيه. يستغرق نحو دقيقتين، ويُحفظ مع مستندات المشروع.</p>' +
    '<div class="actions"><button class="btn pri" type="submit">✨ صمّم</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  newDoc: d => modal('إضافة مستند للمشروع', '<form class="f" data-form="doc" data-v="' + d.v + '"><div class="fr"><label class="fld"><span>نوع المستند</span><select id="dc-k">' + Object.entries(DOCK).map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join('') + '</select></label><label class="fld"><span>اسم المستند</span><input id="dc-t" required placeholder="مثال: العقد الموقّع"></label></div><label class="fld"><span>الملف</span><input id="dc-f" type="file" required></label>' +
    '<div class="fld"><span>من يرى المستند</span><div class="vis-pick"><label><input type="radio" name="dc-v" value="pub" checked> <span>📂 عام</span></label><label><input type="radio" name="dc-v" value="priv"> <span>🔒 خاص</span></label></div>' +
    '<small class="muted"><span>العام يراه كل من له صلاحية على المشاريع.</span> <span>الخاص يراه فقط من لديه صلاحية "المستندات الخاصة" (صاحب الشركة والمدير العام والمحاسب ومهندس الكميات، ويمكن تعديلها من الصلاحيات).</span>' + (can('docs.private') ? '' : ' <span>بعد رفعه خاصاً لن تتمكن أنت من فتحه.</span>') + '</small></div>' +
    '<div class="actions"><button class="btn pri" type="submit">رفع</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  docPriv: async d => { const x = S.docs.find(o => o.id === d.v); if (!x) return; const to = !x.priv;
    try { toast('جاري نقل الملف…');
      const { data: su, error: e1 } = await sb.storage.from('attachments').createSignedUrl(x.path, 120); if (e1) throw e1;
      const blob = await (await fetch(su.signedUrl)).blob(); const ext = (x.path.split('.').pop() || 'bin').toLowerCase();
      const np = await upload(new File([blob], 'f.' + ext, { type: blob.type }), to ? 'private/docs' : 'docs');
      await run(sb.rpc('doc_set_private2', { p_id: x.id, p_private: to, p_path: np }), to ? 'صار المستند خاصاً' : 'صار المستند عاماً');
    } catch (e) { if (e && e.message) toast(errMsg(e), true); return; } refresh(); },
  docDel: async d => { try { await run(delOk(sb.from('project_docs').delete().eq('id', d.v).select('id')), 'حُذف المستند'); } catch (e) { return; } refresh(); },
  projDel: d => { const p = P(d.v);
    modal('حذف المشروع ' + pName(p), '<p><span>ينتقل المشروع</span> <b>' + esc(p.name) + '</b> <span>إلى سلة المحذوفات ويختفي من البرنامج عند الجميع.</span> <span>تستطيع استرجاعه كما هو أو حذفه نهائياً من صفحة سلة المحذوفات.</span></p><div class="actions"><button class="btn bad" data-act="projDelGo" data-v="' + p.id + '">نقل إلى سلة المحذوفات</button><button class="btn" data-act="close">إلغاء</button></div>');
  },
  projDelGo: async (d, el) => {
    const p = P(d.v); if (!p) return;
    el.disabled = true;
    try { await run(sb.rpc('project_trash', { p_id: p.id, p_restore: false }), 'نُقل المشروع إلى سلة المحذوفات'); } catch (e) { el.disabled = false; return; }
    closeModal(); ui.tab = 'boq'; ui.ted = null; location.hash = 'trash'; refresh();
  },
  trashBack: async d => { try { await run(sb.rpc('project_trash', { p_id: d.v, p_restore: true }), 'استُرجع المشروع'); } catch (e) { return; } await refresh(); location.hash = 'p-' + d.v; },
  trashKill: d => { const t = S.trash.find(x => x.id === d.v); if (!t) return;
    modal('حذف نهائي · ' + t.code, '<p><span>سيُحذف المشروع</span> <b>' + esc(t.name) + '</b> <span>نهائياً مع كل بنوده وطلباته ومصروفاته ومستنداته.</span> <span>لا يمكن التراجع عن الحذف النهائي.</span></p><label class="fld"><span>للتأكيد اكتب كود المشروع: <b class="num">' + esc(t.code) + '</b></span><input id="tk-c" dir="ltr" autocomplete="off"></label><div class="actions"><button class="btn bad" data-act="trashKillGo" data-v="' + t.id + '">حذف نهائي</button><button class="btn" data-act="close">إلغاء</button></div>'); },
  trashKillGo: async (d, el) => { const t = S.trash.find(x => x.id === d.v); if (!t) return; if ((document.getElementById('tk-c').value || '').trim().toUpperCase() !== String(t.code).toUpperCase()) return toast('الكود غير مطابق', true);
    el.disabled = true; try { await run(delOk(sb.from('projects').delete().eq('id', t.id).select('id')), 'حُذف المشروع نهائياً'); } catch (e) { el.disabled = false; return; } closeModal(); refresh(); }
};

/* ---------- modals ---------- */
function modal(title, body, cls) { document.getElementById('layer').innerHTML = '<div class="ov" data-act="closeOv"><div class="modal' + (cls ? ' ' + cls : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="mh"><h2>' + esc(title) + '</h2><button class="x" data-act="close" aria-label="إغلاق">×</button></div>' + body + '</div></div>'; const f = document.querySelector('.modal input,.modal select'); if (f) f.focus(); }
function closeModal() { document.getElementById('layer').innerHTML = ''; if (ui.enr) { ui.enr = null; camStop(); } if (ui.kiosk && ui.kiosk.site && !ui.kiosk.on && document.querySelector('.kiosk')) setTimeout(render); }
function curProject(pid) { pid = pid || (location.hash.startsWith('#p-') ? location.hash.slice(3) : null); return P(pid) || S.projects.find(p => !ended(p)); }
function deptOptions(p) { const ds = p.depts.length ? p.depts : Object.keys(DEPTS); const def = ds.find(d => myDepts().includes(d)) || ds[0]; return ds.map(d => '<option value="' + d + '"' + (d === def ? ' selected' : '') + '>' + DEPTS[d] + '</option>').join(''); }
const isProc = () => me && me.role !== 'admin' && can('mr.price');
function newReqForm(pid) {
  const p = curProject(pid); if (!p) return toast('لا توجد مشاريع جارية', true);
  const pr = isProc();
  modal('طلب مواد جديد', '<form class="f" data-form="req"><div class="fr"><label class="fld"><span>المشروع</span><select id="nr-p"' + (P(pid) ? ' class="ro"' : '') + '>' + projOptions(p.id, !!P(pid)) + '</select></label><label class="fld"><span>القسم</span><select id="nr-d">' + deptOptions(p) + '</select></label></div>' +
    '<div class="fr"><label class="fld"><span>بند BOQ (بنود القسم المختار)</span><select id="nr-b"></select></label><label class="fld" id="nr-okw"><span>اعتماد العميل للمادة</span><select id="nr-ma"></select></label></div><label class="fld" id="nr-okf" hidden><span>ملف موافقة العميل</span><input id="nr-ok" type="file" accept="image/*,.pdf"></label>' +
    '<div class="fld"><span>المواد المطلوبة</span><div class="line lh small muted' + (pr ? ' pr' : '') + '"><span>اسم المادة</span><span>الكمية</span>' + (pr ? '<span>سعر الوحدة (ر.ع)</span><span>الإجمالي</span>' : '') + '<span></span></div><div class="lines" id="nr-lines">' + lineRow(pr) + '</div><div><button type="button" class="btn sm" data-act="addLine">+ مادة أخرى</button></div></div>' +
    (pr ? '<div class="sub-card"><b>عرض المورّد (الكوتيشن)</b><div class="fr"><label class="fld"><span>المورّد (من قائمة الموردين)</span><select id="nr-sup" required>' + supOptions() + '</select></label><label class="fld"><span>طريقة الدفع</span><select id="nr-terms"><option value="credit30">آجل 30 يوم (كردت)</option><option value="advance">دفعة مقدّمة</option></select></label></div><div class="fr"><label class="fld"><span>مدة التوريد (يوم)</span><input id="nr-days" type="number" min="0" value="3"></label><label class="fld"><span>ملف الكوتيشن (PDF أو صورة، إلزامي)</span><input id="nr-qf" type="file" accept="image/*,.pdf" required></label></div><div class="qtot"><span>إجمالي العرض</span><b class="num" id="nr-tot">0.000 ر.ع</b></div></div>' : '') +
    '<div class="fr"><label class="fld"><span>مطلوب قبل</span><input id="nr-need" type="date" value="' + iso(new Date(today.getTime() + 5 * 864e5)) + '"></label><label class="fld"><span>ملاحظة</span><input id="nr-note" placeholder="مثال: للطابق الأرضي"></label></div>' +
    '<div class="actions"><button class="btn pri" type="submit">' + (pr ? 'إرسال للموافقة' : 'إرسال للموافقة') + '</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>', 'wide');
  reqBoqFill();
  if (pr) document.getElementById('nr-lines').addEventListener('input', reqTotals);
}
function reqTotals() {
  let t = 0;
  document.querySelectorAll('#nr-lines .line').forEach(l => { const v = (+l.querySelector('.l-q').value || 0) * (+l.querySelector('.l-p').value || 0); t += v; l.querySelector('.l-t').textContent = v ? moneyReq(v) : '—'; });
  const e = document.getElementById('nr-tot'); if (e) e.textContent = moneyReq(t) + ' ر.ع';
}
// The BOQ list in a material request shows only the items of the chosen department.
function reqBoqFill() { const pe = document.getElementById('nr-p'), de = document.getElementById('nr-d'), be = document.getElementById('nr-b'); if (!pe || !de || !be) return; const p = P(pe.value), d = de.value; const n = p.boq.filter(b => b.dept === d).length; be.innerHTML = boqOptions(p, '', true, d) + (n ? '' : '<option value="" disabled>لا توجد بنود BOQ لقسم ' + (DEPTS[d] || '') + ' في هذا المشروع</option>'); reqMaFill(); }
function lineRow(pr) { return '<div class="line' + (pr ? ' pr' : '') + '"><input placeholder="وصف المادة" class="l-d" required aria-label="وصف المادة"><input type="number" min="0" step="any" placeholder="الكمية" class="l-q" required aria-label="الكمية">' + (pr ? '<input type="number" min="0" step="0.001" placeholder="سعر الوحدة" class="l-p" required aria-label="سعر الوحدة"><span class="l-t num">—</span>' : '') + '<button type="button" class="x" data-act="delLine" aria-label="حذف">×</button></div>'; }
function newPettyForm(pid) {
  const p = curProject(pid); if (!p) return toast('لا توجد مشاريع جارية', true);
  modal('طلب بيتي كاش', '<form class="f" data-form="petty"><div class="fr"><label class="fld"><span>المشروع</span><select id="pc-p"' + (P(pid) ? ' class="ro"' : '') + '>' + projOptions(p.id, !!P(pid)) + '</select></label><label class="fld"><span>المبلغ (ر.ع)</span><input id="pc-a" type="number" min="0.001" step="0.001" required></label></div>' +
    '<label class="fld"><span>التفاصيل</span><textarea id="pc-d" required placeholder="وش اشتريت أو وش تحتاج، ولماذا كان عاجلاً"></textarea></label>' +
    '<div class="fr"><label class="fld"><span>بند BOQ (اختياري)</span><select id="pc-b">' + boqOptions(p, '', true) + '</select></label><label class="fld"><span>مرفق (اختياري)</span><input id="pc-f" type="file" accept="image/*,.pdf"></label></div>' +
    '<div class="actions"><button class="btn pri" type="submit">إرسال للموافقة</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
function newVOForm(pid) {
  modal('Variation Order جديد (أمر تغيير / عمل إضافي)', '<form class="f" data-form="vo" data-v="' + pid + '"><label class="fld"><span>عنوان التغيير أو العمل الإضافي</span><input id="vo-t" required placeholder="مثال: غرفة تخزين إضافية"></label><label class="fld"><span>الوصف ونطاق العمل</span><textarea id="vo-d" required></textarea></label>' +
    '<div class="fr"><label class="fld"><span>القيمة (ر.ع)</span><input id="vo-a" type="number" min="0" step="0.001" required></label><label class="fld"><span>موافقة الوزارة أو العميل (PDF أو صورة)</span><input id="vo-f" type="file" accept="image/*,.pdf" required></label></div>' +
    '<span class="muted small">يُرسل للاعتماد. بعد الاعتماد تظهر قيمته في إجمالي أوامر التغيير بشكل منفصل، ولا تتغير قيمة العقد الأصلية.</span>' +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>');
}
function projStatusForm(pid) {
  const p = P(pid);
  modal('بيانات وحالة المشروع', '<form class="f" data-form="pstatus" data-v="' + pid + '"><label class="fld"><span>كود المشروع</span><input id="ps-c" dir="ltr" readonly tabindex="-1" class="ro" value="' + esc(p.code || '') + '"></label>' +
    '<label class="fld"><span>اسم المشروع الكامل</span><input id="ps-n" required value="' + esc(p.name || '') + '"></label>' +
    '<div class="fr"><label class="fld"><span>الاسم المختصر</span><input id="ps-sn" required value="' + esc(p.short || '') + '"></label>' + (p.kind === 'gov' ? '<label class="fld"><span>الجهة</span><input id="ps-ent" required value="' + esc(p.client || '') + '"></label>' : '<span></span>') + '</div>' +
    (p.kind !== 'gov' ? '<div class="fr"><label class="fld"><span>' + (p.kind === 'company' ? 'اسم الشركة' : 'اسم العميل') + '</span><input id="ps-cn" value="' + esc(p.client || '') + '"></label><label class="fld"><span>رقم الهاتف</span><input id="ps-cp" dir="ltr" value="' + esc(p.cPhone || '') + '"></label></div><label class="fld"><span>البريد الإلكتروني</span><input id="ps-ce" type="email" dir="ltr" value="' + esc(p.cEmail || '') + '"></label>' + (p.kind === 'company' ? '<div class="fr"><label class="fld"><span>رقم السجل التجاري</span><input id="ps-cr" dir="ltr" value="' + esc(p.cCr || '') + '"></label><label class="fld"><span>نسخة جديدة من السجل التجاري (اختياري)</span><input id="ps-cf" type="file" accept="image/*,.pdf"></label></div>' : '<div class="fr"><label class="fld"><span>رقم البطاقة الشخصية</span><input id="ps-ci" dir="ltr" value="' + esc(p.cId || '') + '"></label><label class="fld"><span>نسخة جديدة من البطاقة (اختياري)</span><input id="ps-cf" type="file" accept="image/*,.pdf"></label></div>') : '') +
    '<div class="fr"><label class="fld"><span>المحافظة</span><select id="ps-g">' + govOpts(p.gov) + '</select></label><label class="fld"><span>الولاية</span><select id="ps-w">' + wilOpts(p.gov, p.wil) + '</select></label></div>' +
    '<label class="fld"><span>تفاصيل الموقع</span><input id="ps-l" value="' + esc(p.loc || '') + '"></label>' +
    ((can('proj.edit') || can('hr.edit')) ? '<div class="sub-card ps-geo"><label class="fld"><span>موقع المشروع على الخريطة (رابط Google Maps)</span><input id="ps-map" name="gmap" dir="ltr" placeholder="https://www.google.com/maps/..."></label>' +
      '<input type="hidden" name="lat" value="' + (p.attLat != null ? p.attLat : '') + '"><input type="hidden" name="lng" value="' + (p.attLng != null ? p.attLng : '') + '">' +
      '<div class="fr"><label class="fld"><span>نطاق البصمة حول الموقع (متر)</span><input id="ps-rad" type="number" min="50" max="5000" step="10" dir="ltr" value="' + (p.attR || 300) + '"></label><div class="fld"><span>&nbsp;</span><button class="btn sm" type="button" data-act="attHere">أنا في الموقع الآن، استخدم موقعي</button></div></div>' +
      '<p class="small muted" id="ps-geo-st">' + (p.attLat != null ? 'الموقع محدَّد. الصق رابطاً جديداً لتغييره.' : 'لم يُحدَّد الموقع بعد. بدونه لا يستطيع الموظفون المرتبطون بهذا المشروع البصمة من الهاتف.') + '</p></div>' : '') +
    '<label class="fld"><span>الحالة</span><select id="ps-s"><option value="active"' + (p.status === 'active' ? ' selected' : '') + '>جاري</option><option value="stopped"' + (p.status === 'stopped' ? ' selected' : '') + '>متوقف</option><option value="done"' + (p.status === 'done' ? ' selected' : '') + '>منجز (تم التسليم)</option><option value="closed"' + (p.status === 'closed' ? ' selected' : '') + '>مغلق</option></select></label>' +
    '<label class="fld"><span>سبب التوقف (إن وجد)</span><input id="ps-r" value="' + esc(p.stopReason || '') + '"></label>' +
    '<label class="fld"><span>موعد التسليم</span><input id="ps-e" type="date" value="' + p.end + '"></label>' +
    (can('proj.edit') ? '<label class="fld"><span>قيمة العقد بدون الضريبة (ر.ع)</span><input id="ps-v" type="number" min="0" step="0.001" dir="ltr" value="' + (p.contractV != null ? p.contractV : '') + '" placeholder="' + (p.boq.length ? 'فارغ = مجموع BOQ ' + money(boqTotal(p)) : 'مثال: 85000') + '"><small class="muted">اتركها فارغة لتُحسب القيمة من بنود BOQ.</small></label>' : '') +
    '<div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button>' + (me.role === 'admin' ? '<span style="flex:1"></span><button class="btn bad" type="button" data-act="projDel" data-v="' + pid + '">حذف المشروع</button>' : '') + '</div></form>');
}

/* ---------- actions ---------- */
const A = {
  filter: d => { ui.filter = d.v; render(); },
  tab: d => { ui.tab = d.v; if (d.v === 'log') ui.plog = {}; render(); },
  reqFilter: d => { ui.reqFilter = d.v; render(); },
  authMode: () => { ui.authMode = ui.authMode === 'login' ? 'signup' : 'login'; ui.authErr = ''; render(); },
  lgBack: () => { ui.lgStep = 'email'; ui.authErr = ''; render(); },
  sidenav: () => document.querySelector('.app').classList.toggle('navopen'),
  appBanX: () => { localStorage.setItem('app-banner-x', '1'); render(); },
  install: async () => { const m = document.getElementById('ump'); if (m) m.hidden = true;
    if (window.__installEvt) { window.__installEvt.prompt(); const c = await window.__installEvt.userChoice; if (c.outcome === 'accepted') window.__installEvt = null; return; }
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    modal('تثبيت التطبيق', '<p>' + (ios ? 'في Safari: اضغط زر المشاركة (المربع والسهم) ← "إضافة إلى الشاشة الرئيسية" ← إضافة.' : 'في Chrome على الأندرويد: اضغط القائمة (⋮) ← "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية". على الكمبيوتر: أيقونة التثبيت في آخر شريط العنوان.') + '</p><p class="small muted">بعدها يُفتح Carbon من أيقونته بشاشة كاملة، وتصله التحديثات تلقائياً.</p>' + (ios ? '' : '<p><b>أو تطبيق الأندرويد:</b> نزّل الملف وثبته (إذا طلب الجهاز، اسمح بالتثبيت من هذا المصدر).</p><p><a class="btn" href="app/carbon-erp.apk" download>تنزيل تطبيق الأندرويد (APK)</a></p>') + '<div class="actions"><button class="btn pri" type="button" data-act="close">تمام</button></div>'); },
  umenu: () => { const m = document.getElementById('ump'); if (m) m.hidden = !m.hidden; },
  togglePass: () => { const i = document.getElementById('a-pass'); if (i) { i.type = i.type === 'password' ? 'text' : 'password'; i.focus(); } },
  lang: () => window.setLang(window.LANG === 'en' ? 'ar' : 'en'),
  logout: async () => { try { await sb.rpc('log_event', { p_action: 'logout' }); } catch (e) { } await sb.auth.signOut(); },
  reloadPage: () => location.reload(),
  newMa: d => newMaForm(d.v),
  delXrow: (d, el) => { const r = (el || document.activeElement).closest('.xdoc'); if (r) r.remove(); },
  addXdoc: () => { const w = document.getElementById('em-xdocs'); if (!w) return; if (w.querySelectorAll('.xdoc').length >= EXTRA_MAX) return toast('الحد ' + EXTRA_MAX + ' مستندات إضافية', true); w.insertAdjacentHTML('beforeend', extraRow()); },
  newEmp: () => empForm(), editEmp: d => empForm(d.v), newEdoc: d => edocForm(d.v), newXdoc: d => { if (S.edocs.filter(x => x.emp === d.v && isExtra(x)).length >= EXTRA_MAX) return toast('الحد ' + EXTRA_MAX + ' مستندات إضافية لكل موظف', true); edocForm(d.v, null, null, true); }, editEdoc: d => edocForm(null, d.v),
  renewEdoc: d => { const o = S.edocs.find(x => x.id === d.v); if (o) edocForm(o.emp, null, o); }, editPay: d => payForm(d.v),
  delEdoc: async d => { const o = S.edocs.find(x => x.id === d.v); if (!o || !confirm('حذف ' + EDOC[o.kind] + '؟')) return; try { await run(delOk(sb.from('employee_docs').delete().eq('id', d.v).select('id')), 'حُذف المستند'); } catch (e) { return; } refresh(); },
  hrSt: d => { ui.hrF.st = d.v; render(); }, rnD: d => { ui.rnD = /^\d+$/.test(d.v) ? +d.v : d.v; render(); },
  newReq: d => newReqForm(d.p), newPetty: d => newPettyForm(d.p), newVO: d => newVOForm(d.p), projStatus: d => { projStatusForm(d.p); if (d.f) setTimeout(() => { const x = document.getElementById(d.f); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } }, 80); },
  faceDel: async d => { if (!confirm('حذف بصمة الوجه لهذا الموظف؟ لن يتمكن من البصمة حتى تُسجَّل من جديد.')) return; await run(sb.rpc('face_clear', { p_emp: d.v }), 'حُذفت البصمة'); delete S.faces[d.v]; render(); },
  attMode: d => { ui.attF.mode = d.v; render(); }, attStep: d => { const f = ui.attF; if (d.v === '0') f.date = iso(new Date()); else { const x = new Date(f.date + 'T12:00:00'); x.setDate(x.getDate() + +d.v); f.date = iso(x); } render(); },
  attQuick: d => { const f = ui.attF, t = new Date(); if (d.v === 'w') { const x = new Date(t); x.setDate(t.getDate() - ((t.getDay() + 1) % 7)); f.from = iso(x); f.to = iso(t); } else if (d.v === 'm') { f.from = iso(t).slice(0, 8) + '01'; f.to = iso(t); } else { const x = new Date(t.getFullYear(), t.getMonth() - 1, 1), y = new Date(t.getFullYear(), t.getMonth(), 0); f.from = iso(x); f.to = iso(y); } render(); },
  attEmpDays: d => attEmpDays(d.v),
  attDay: d => attDay(d.v), attDel: async d => { if (!confirm('حذف هذه البصمة؟')) return; await run(delOk(sb.from('attendance').delete().eq('id', d.v).select('id')), 'حُذفت البصمة'); closeModal(); ui.attKey = null; render(); },
  faceEnroll: d => faceEnroll(d.v), faceRetry: () => { if (ui.enr) { ui.enr = { emp: ui.enr.emp, samples: [] }; document.querySelectorAll('#fc-dots i').forEach(x => x.classList.remove('on')); const b = document.getElementById('fc-save'); if (b) b.disabled = true; enrollRun(); } },
  punchGo: () => punchGo(), punchStop: () => { if (ui.punch) { ui.punch.busy = false; ui.punch.msg = ''; } camStop(); render(); },
  siteEdit: d => modal(d.v ? 'تعديل موقع' : 'إضافة موقع', wsForm(d.v ? SITE(d.v) : {})),
  attSites: () => attSites(), goSites: () => { closeModal(); location.hash = "sites"; }, wsNew: () => { const w = document.getElementById('ws-new'); if (w && !w.innerHTML) w.innerHTML = wsForm({}); }, attManual: () => attManual(),
  attHere: (d, el) => { const f = el.closest('form'); if (!navigator.geolocation) return toast('الجهاز لا يدعم تحديد الموقع', true); toast('جاري تحديد موقعك…');
    navigator.geolocation.getCurrentPosition(p => { f.lat.value = p.coords.latitude.toFixed(6); f.lng.value = p.coords.longitude.toFixed(6); toast('تم (الدقة ±' + Math.round(p.coords.accuracy) + ' م). اضغط حفظ.'); }, () => toast('تعذّر تحديد موقعك. فعّل GPS واسمح للمتصفح باستخدامه.', true), { enableHighAccuracy: true, timeout: 15000 }); },
  kioskCfg: () => { if (!localStorage.getItem('att-pin')) return kioskMenu();
    modal('رمز المسؤول', '<form class="f" data-form="kpin"><label class="fld"><span>اكتب رمز المسؤول</span><input id="kp-pin" type="password" inputmode="numeric" dir="ltr" autocomplete="off" required autofocus></label><div class="actions"><button class="btn pri" type="submit">دخول</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  kioskSiteChange: () => { closeModal(); kioskStop(); localStorage.removeItem('att-site'); ui.kiosk = null; render(); },
  kioskEnroll: () => kioskEnroll(),
  close: closeModal, closeOv: (d, el, e) => { if (e.target === el) closeModal(); },
  file: d => openFile(d.v),
  adminDel: d => modal('حذف نهائي', '<p>سيتم حذف <b>' + esc(d.l) + '</b> نهائياً.</p>' + (d.t === 'material_requests' ? '<p>يُحذف معه مواده وعروض الأسعار وسجل إجراءاته.</p>' : '') + '<p>لا يمكن التراجع عن الحذف، لكن العملية تُسجَّل في سجل النشاط.</p>' + (d.t === 'boq_items' ? '<p class="small muted">طلبات المواد والمصروفات المرتبطة بالبند تبقى، لكن تُفكّ من البند.</p>' : '') + '<div class="actions"><button class="btn bad" data-act="adminDelGo" data-t="' + d.t + '" data-v="' + d.v + '">حذف نهائي</button><button class="btn" data-act="close">إلغاء</button></div>'),
  adminDelGo: async (d, el) => {
    if (!['petty_cash', 'variations', 'material_requests', 'suppliers', 'client_invoices', 'client_payments', 'material_approvals', 'employees', 'boq_items'].includes(d.t) || me.role !== 'admin') return;
    el.disabled = true;
    try { await run(delOk(sb.from(d.t).delete().eq('id', d.v).select('id')), 'تم الحذف'); } catch (e) { el.disabled = false; return; }
    closeModal(); if (d.t === 'material_requests' && location.hash.startsWith('#r-')) location.hash = 'requests'; if (d.t === 'employees') location.hash = 'hr'; refresh();
  },
  invNew: d => invForm(d.v),
  payNew: d => payForm(d.v),
  supNew: () => supForm(null),
  supEdit: d => supForm(d.v),
  printPO: () => { document.body.classList.add('print-po'); const off = () => { document.body.classList.remove('print-po'); window.removeEventListener('afterprint', off); }; window.addEventListener('afterprint', off); window.print(); },
  clarify: d => { const r = R(d.v); modal('طلب توضيح - ' + r.no, '<form class="f" data-form="clarify" data-v="' + r.id + '"><label class="fld"><span>ممّن تطلب التوضيح؟</span><select id="cl-to"><option value="procurement">المشتريات (الأسعار أو المورّد أو الكوتيشن)</option>' + (r.stage === 'gm' && stepOn('mr.qs') ? '<option value="qs">مهندس الكميات QS (المراجعة مقابل BOQ والمشروع)</option>' : '') + '<option value="dept">رئيس القسم ' + esc(DEPTS[r.dept] || '') + ' (الكميات أو الحاجة للمواد)</option></select></label><label class="fld"><span>ما التوضيح المطلوب؟</span><textarea id="cl-n" required></textarea></label><span class="muted small">بعد الرد يعود الطلب إليك مباشرة.</span><div class="actions"><button class="btn pri" type="submit">إرسال</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  qfile: d => modal('إرفاق ملف الكوتيشن', '<form class="f" data-form="qfile" data-v="' + d.v + '"><label class="fld"><span>ملف الكوتيشن (PDF أو صورة)</span><input id="qf-f" type="file" accept="image/*,.pdf" required></label><div class="actions"><button class="btn pri" type="submit">رفع</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'),
  addLine: () => { document.getElementById('nr-lines').insertAdjacentHTML('beforeend', lineRow(isProc())); },
  delLine: (d, el) => { if (document.querySelectorAll('#nr-lines .line').length > 1) el.closest('.line').remove(); },
  qsel: async d => {
    await run(sb.from('quotes').update({ selected: false }).eq('request_id', d.r));
    await run(sb.from('quotes').update({ selected: true }).eq('id', d.v)); refresh();
  },
  qdel: async d => {
    const r = R(d.r); const wasSel = (r.quotes.find(q => q.id === d.v) || {}).sel;
    await run(delOk(sb.from('quotes').delete().eq('id', d.v).select('id')));
    if (wasSel) { const rest = r.quotes.filter(q => q.id !== d.v).sort((a, b) => a.amt - b.amt); if (rest[0]) await run(sb.from('quotes').update({ selected: true }).eq('id', rest[0].id)); }
    refresh();
  },
  approve: async (d, el) => {
    el.disabled = true; const note = (document.getElementById('actnote') || {}).value || null;
    try { const nxt = await run(sb.rpc('advance_request', { p_req: d.v, p_note: note })); toast(nxt === 'done' ? 'صدر أمر الشراء' : 'تم. الطلب الآن لدى: ' + ROLES[STAGES.find(s => s.k === nxt).role]); } catch (e) { el.disabled = false; return; }
    refresh();
  },
  reject: async (d, el) => {
    const note = (document.getElementById('actnote') || {}).value || '';
    if (!note.trim()) { toast('اكتب سبب الرفض في خانة الملاحظة', true); document.getElementById('actnote').focus(); return; }
    el.disabled = true; try { await run(sb.rpc('reject_request', { p_req: d.v, p_note: note }), 'تم رفض الطلب'); } catch (e) { el.disabled = false; return; } refresh();
  },
  pcOk: async d => { await run(sb.rpc('decide_petty', { p_id: d.v, p_approve: true }), 'اعتُمد وأُضيف لمصروفات المشروع'); refresh(); },
  pcNo: async d => { await run(sb.rpc('decide_petty', { p_id: d.v, p_approve: false }), 'تم الرفض'); refresh(); },
  voApprove: d => { const v = S.variations.find(x => x.id === d.v); modal('إرفاق موافقة الوزارة أو العميل - ' + v.title, '<form class="f" data-form="voFile" data-v="' + v.id + '"><label class="fld"><span>ملف الموافقة</span><input id="vf" type="file" accept="image/*,.pdf" required></label><div class="actions"><button class="btn pri" type="submit">رفع واعتماد</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  resetPass: d => { const u = S.profiles.find(x => x.id === d.v); modal('كلمة مرور جديدة - ' + u.full_name, '<form class="f" data-form="resetPass" data-v="' + u.id + '"><label class="fld"><span>كلمة المرور الجديدة</span><input id="rp" type="text" required minlength="6" dir="ltr" autocomplete="off"></label><div class="actions"><button class="btn pri" type="submit">حفظ</button><button class="btn" type="button" data-act="close">إلغاء</button></div></form>'); },
  delUser: d => { const u = S.profiles.find(x => x.id === d.v); modal('حذف ' + u.full_name, '<p>سيتم حذف حساب <b>' + esc(u.full_name) + '</b> نهائياً ولن يتمكن من دخول النظام. إذا كانت لديه طلبات مسجلة فالأفضل إيقاف حسابه بتغيير دوره إلى "موقوف" بدلاً من الحذف.</p><div class="actions"><button class="btn bad" data-act="delUserGo" data-v="' + u.id + '">حذف نهائي</button><button class="btn" data-act="close">إلغاء</button></div>'); },
  delUserGo: async d => { if (await callFn({ action: 'delete', id: d.v }, 'تم حذف الحساب')) { closeModal(); refresh(); } },
  ...A2,
  resetMfa: async d => {
    const u = S.profiles.find(x => x.id === d.v) || {};
    if (!confirm('إعادة ضبط التحقق بخطوتين لـ ' + (u.full_name || '') + '؟ سيُطلب منه ربط تطبيق المصادقة من جديد عند الدخول التالي.')) return;
    await callFn({ action: 'resetMfa', id: d.v }, 'تمت إعادة ضبط التحقق');
  },
  newUserM: () => modal('مستخدم جديد', newUserForm()),
  editUser: d => editUser(d.v),
  saveUser: async d => { const ds = checkedDepts('ud-' + d.v); if (!ds) { toast('اختر قسم واحد على الأقل أو الكل', true); return; }
    const un = (document.getElementById('un-' + d.v) || {}).value; const cur = (S.profiles.find(x => x.id === d.v) || {}).username || '';
    if (un != null && un.trim().toLowerCase() !== cur) { await run(sb.rpc('set_username', { p_user: d.v, p_username: un })); } await run(sb.rpc('set_user_role', { p_user: d.v, p_role: document.getElementById('ur-' + d.v).value, p_dept: ds[0] || '' })); await run(sb.rpc('set_user_depts', { p_user: d.v, p_depts: ds }), 'تم الحفظ');
    const ue = document.getElementById('ue-emp'), old = (empOf(d.v) || {}).id || '';
    if (ue && ue.value !== old) { if (old) await run(sb.from('employees').update({ profile_id: null }).eq('id', old)); if (ue.value) await run(sb.from('employees').update({ profile_id: d.v }).eq('id', ue.value)); }
    closeModal(); refresh(); },
  pcInv: d => { const c = S.petty.find(x => x.id === d.v); modal('إرفاق فاتورة ' + c.no, '<form class="f" data-form="pcInv" data-v="' + c.id + '"><p class="muted">' + esc(c.d) + ' · ' + moneyRaw(c.amt) + ' ر.ع</p><label class="fld"><span>الفاتورة (صورة أو PDF)</span><input id="pi-f" type="file" accept="image/*,.pdf" required></label><div class="actions"><button class="btn pri" type="submit">إرفاق</button></div></form>'); }
};
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  const a = e.target.closest('[data-act]');
  if (a && a.tagName !== 'SELECT') { const k = a.dataset.act; if (A[k]) { if (k !== 'closeOv' && k !== 'qsel') e.preventDefault(); Promise.resolve(A[k](a.dataset, a, e)).catch(() => {}); return; } }
  if (go && !e.target.closest('a,button,input,select')) { if (go.dataset.tab) ui.tab = go.dataset.tab; location.hash = go.dataset.go; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); if (e.key === 'Enter') { const g = e.target.closest && e.target.closest('[data-go]'); if (g && g.tagName === 'DIV') location.hash = g.dataset.go; } });
document.addEventListener('change', async e => {
  if (e.target.id === 'np-noboq') { npSync(); return; }
  if (e.target.id === 'np-nomap') { npSync(); const mi = document.getElementById('np-map'); mi.disabled = e.target.checked; mi.classList.remove('bad'); document.getElementById('np-map-ok').textContent = npMapHint(ui.np.f); return; }
  if (e.target.closest && e.target.closest('.dchk')) {
    const box = e.target.closest('.dchk'), others = [...box.querySelectorAll('input:not([value="*"])')], all = box.querySelector('input[value="*"]');
    if (e.target.value === '*') others.forEach(x => { x.checked = e.target.checked; }); else all.checked = others.every(x => x.checked);
    return;
  }
  if (e.target.id === 'nu-emp') {
    const em = (S.emps || []).find(x => x.id === e.target.value), set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val; };
    if (em) { const w = String(em.name || '').toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean);
      set('nu-name', titleCase(em.name)); if (em.email) set('nu-email', em.email);
      set('nu-user', (w.length > 1 ? w[0] + '.' + w[w.length - 1] : w[0] || '').slice(0, 30)); }
    return;
  }
  if (e.target.id === 'nu-role') { document.getElementById('nu-dwrap').innerHTML = deptChecks('nu-dept', [], e.target.value); return; }
  if (e.target.id && e.target.id.startsWith('ur-')) { const cell = document.getElementById('ue-dwrap'), uid = e.target.id.slice(3), u = S.profiles.find(x => x.id === uid); if (cell) cell.innerHTML = deptChecks('ud-' + uid, myDepts(u), e.target.value); return; }
  if (e.target.dataset && e.target.dataset.logf != null) { ui.logF[e.target.dataset.logf] = e.target.value; ui.logRows = null; render(); return; }
  if (e.target.id === 'v3-doc') { location.hash = 'v3d-' + e.target.value; return; }
  if (['rp-p', 'rp-f', 'rp-t', 'rp-s'].includes(e.target.id)) { rf()[{ 'rp-p': 'pid', 'rp-f': 'from', 'rp-t': 'to', 'rp-s': 'sup' }[e.target.id]] = e.target.value; render(); return; }
  if (e.target.id === 'exp-p') { ui.expP = e.target.value; render(); return; }
  if (e.target.id === 'sup-q') { ui.supQ = e.target.value; render(); return; }
  const t = e.target;
  if (t.dataset.attphone) {
    const id = t.dataset.attphone, on = t.checked; t.disabled = true;
    try { await run(sb.rpc('set_user_perm', { p_user: id, p_perm: 'att.phone', p_allow: on }), on ? 'فُعّلت البصمة من الهاتف' : 'أُوقفت البصمة من الهاتف'); (S.uperm[id] = S.uperm[id] || {})['att.phone'] = on; } catch (x) { t.checked = !on; }
    render(); return;
  }
  if (t.dataset.uperm) { t.disabled = true; try { await run(sb.rpc('set_user_perm', { p_user: t.dataset.user, p_perm: t.dataset.uperm, p_allow: t.value === 'role' ? null : t.value === 'allow' }), 'حُفظت الصلاحية'); } catch (x) { } t.disabled = false; refresh(); return; }
  if (t.dataset.mfa) {
    const u = S.profiles.find(x => x.id === t.dataset.mfa), off = !t.checked;
    if (off && !confirm('إيقاف التحقق بخطوتين لـ ' + u.full_name + '؟ سيدخل بكلمة المرور فقط.')) { t.checked = true; return; }
    t.disabled = true;
    try { await run(sb.rpc('set_user_perm', { p_user: u.id, p_perm: 'mfa.off', p_allow: off }), off ? 'أُوقف التحقق بخطوتين' : 'فُعّل التحقق بخطوتين'); (S.uperm[u.id] = S.uperm[u.id] || {})['mfa.off'] = off; } catch (x) { t.checked = !t.checked; }
    render(); return;
  }
  if (t.dataset.perm) { t.disabled = true; try { await run(sb.rpc('set_role_perm2', { p_perm: t.dataset.perm, p_role: t.dataset.role, p_on: t.checked }), 'حُفظت الصلاحية'); } catch (x) { t.checked = !t.checked; } t.disabled = false; refresh(); return; }
  if (t.dataset.payinv) { if (t.value) { try { await run(sb.from('client_payments').update({ invoice_id: t.value }).eq('id', t.dataset.payinv), 'رُبط المبلغ بالفاتورة'); } catch (x) { } refresh(); } return; }
  if (t.dataset.prog) { try { await run(sb.rpc('set_progress', { p_item: t.dataset.prog, p_progress: Math.round(+t.value || 0) }), 'تم تحديث الإنجاز'); } catch (x) { } refresh(); return; }
  if (t.id === 'nr-p') { const p = P(t.value); document.getElementById('nr-d').innerHTML = deptOptions(p); reqBoqFill(); }
  if (t.id === 'nr-d') reqBoqFill();
  if (t.id === 'nr-b') reqMaFill();
  if (t.id === 'nr-ma') reqMaShow();
  if (t.id === 'ma-filter') { ui.maP = t.value; render(); return; }
  if (['at-mode', 'at-date', 'at-month', 'at-p', 'at-from', 'at-to'].includes(t.id)) { const f = ui.attF; if (t.id === 'at-from' || t.id === 'at-to') { f[t.id.slice(3)] = t.value || iso(new Date()); if (f.from > f.to) { const x = f.from; f.from = f.to; f.to = x; } render(); return; } if (t.id === 'at-mode') f.mode = t.value; else if (t.id === 'at-date') f.date = t.value || iso(new Date()); else if (t.id === 'at-month') f.month = t.value || iso(new Date()).slice(0, 7); else f.pid = t.value; render(); return; }
  if (t.id === 'em-nat') { const w = document.getElementById('em-ids'); if (w) w.innerHTML = idDocsBlock(t.value); }
  if (t.id === 'hr-site') { ui.hrF.site = t.value; render(); return; }
  if (t.id === 'hr-cat' || t.id === 'hr-pid') { ui.hrF[t.id === 'hr-cat' ? 'cat' : 'pid'] = t.value; render(); return; }
  if (t.id === 'ma-out') { const o = t.checked; document.getElementById('ma-boqw').hidden = o; document.getElementById('ma-b').required = !o; document.getElementById('ma-whyw').hidden = !o; document.getElementById('ma-why').required = o; }
  if (t.id === 'ma-p') { const p = P(t.value); if (p) document.getElementById('ma-b').innerHTML = boqOptions(p, '', false); }
  if (t.id === 'pc-p') document.getElementById('pc-b').innerHTML = boqOptions(P(t.value), '', true);
  if (t.id === 'ps-g') document.getElementById('ps-w').innerHTML = wilOpts(t.value, '');
  if (t.dataset.npd != null && ui.np) { npSync(); ui.np.items[+t.dataset.npd][t.dataset.k] = t.value; render(); return; }
  if (t.dataset.ted != null && ui.ted) { tedSet(+t.dataset.ted, t.dataset.k, t.value); setTimeout(render, 0); return; }
  if (t.id === 'np-kind' && ui.np) { npSync(); ui.np.idFile = null; render(); return; }
  if (t.id === 'np-idf' && ui.np) { ui.np.idFile = t.files[0] || null; return; }
  if ((t.id === 'np-start' || t.id === 'np-end') && ui.np) { npSync(); if (ui.np.items.length) npPlan(ui.np); render(); return; }
  if (t.id === 'np-gov') { npSync(); ui.np.f.wil = ''; render(); return; }
  if (t.dataset.npi != null && ui.np) { npSync(); ui.np.items[+t.dataset.npi].dept = t.value || null; addDepts(ui.np); render(); return; }
  if (t.dataset.nps != null && ui.np && t.value) { npSync(); ui.np.items.forEach(i => { if (i.sec === t.dataset.nps) i.dept = t.value; }); addDepts(ui.np); render(); return; }
  if (t.dataset.bdept) {
    const p = S.projects.find(x => x.boq.some(b => b.id === t.dataset.bdept));
    try {
      await run(sb.from('boq_items').update({ dept: t.value || null }).eq('id', t.dataset.bdept), 'تم تغيير القسم');
      if (t.value && p && !p.depts.includes(t.value)) await run(sb.from('projects').update({ depts: p.depts.concat(t.value) }).eq('id', p.id));
    } catch (x) { }
    refresh();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'gmap') {
    const c = mapCoords(t.value), f = t.closest('form'), hint = document.getElementById('np-map-ok');
    if (hint) hint.textContent = npMapHint({ map: t.value });
    { const st = document.getElementById('ps-geo-st'); if (st && f.contains(st) && t.value.trim()) st.textContent = c ? 'تمت قراءة الموقع من الرابط. اضغط حفظ.' : 'لا يحتوي هذا الرابط على موقع واضح. انسخ الرابط من شريط العنوان في Google Maps.'; }
    if (c) { if (f.elements.lat) { f.elements.lat.value = c[0]; f.elements.lng.value = c[1]; } t.classList.remove('bad'); } else { t.classList.toggle('bad', !!t.value.trim()); if (/goo\.gl|g\.co\//.test(t.value) && !t.dataset.hint) { t.dataset.hint = 1; toast('الرابط المختصر لا يحتوي على الإحداثيات. افتحه في المتصفح ثم انسخ الرابط الكامل من شريط العنوان، أو اضغط مطولاً على الموقع في Google Maps وانسخ الإحداثيات.', true); } }
  }
  if (t.dataset.npd != null && ui.np && t.value) ui.np.items[+t.dataset.npd][t.dataset.k] = t.value;
  if (t.dataset.ted != null && ui.ted && t.value && t.dataset.k !== 'days') tedSet(+t.dataset.ted, t.dataset.k, t.value);
});
document.addEventListener('submit', async e => {
  const f = e.target; e.preventDefault(); const v = id => document.getElementById(id).value;
  const fileOf = id => { const el = document.getElementById(id); return el && el.files && el.files[0] ? el.files[0] : null; };
  const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
  const upMb = [...f.querySelectorAll('input[type=file]')].reduce((a, x) => a + (x.files && x.files[0] ? x.files[0].size : 0), 0) / 1048576;
  if (btn && upMb > 0.5) { btn.dataset.t = btn.textContent; btn.textContent = 'جاري رفع الملف (' + upMb.toFixed(1) + ' ميجا)… لا تسكر النافذة'; }
  try {
    const kind = f.dataset.form;
    if (kind === 'lgnext') { ui.lgEmail = v('a-email').trim(); ui.lgStep = 'pass'; ui.authErr = ''; render(); setTimeout(() => { const p = document.getElementById('a-pass'); if (p) p.focus(); }, 30); }
    else if (kind === 'mfa') {
      const m = ui.mfa, code = v('mfa-code').trim(), rem = document.getElementById('mfa-rem').checked;
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: m.factorId, code });
      if (error) { m.err = /invalid|expired/i.test(error.message) ? 'الرمز غير صحيح أو انتهت صلاحيته. جرّب الرمز الجديد.' : error.message; render(); return; }
      if (rem) {
        const a = new Uint8Array(32); crypto.getRandomValues(a);
        const tok = [...a].map(b => b.toString(16).padStart(2, '0')).join('');
        try { await run(sb.rpc('mfa_remember', { p_token: tok })); localStorage.setItem('mfa-dev-' + session.user.id, tok); } catch (e) { }
      }
      const { data: s2 } = await sb.auth.getSession();
      boot(s2.session);
    }
    else if (kind === 'login') {
      // Sign in by username; an email still works for accounts that have one.
      const id = v('a-email').trim();
      let email = id;
      if (!id.includes('@')) { const r = await sb.rpc('login_email', { p_username: id }); email = r.data || ''; }
      const { error } = await sb.auth.signInWithPassword({ email, password: v('a-pass') });
      if (!error) ui.justLoggedIn = true;
      if (error) { ui.authErr = error.message === 'Invalid login credentials' ? 'اسم المستخدم أو كلمة المرور غير صحيحة' : error.message === 'Email not confirmed' ? 'أكّد بريدك من الرسالة التي وصلتك أولاً' : error.message; render(); }
    } else if (kind === 'signup') {
      const { data, error } = await sb.auth.signUp({ email: v('a-email').trim(), password: v('a-pass'), options: { data: { full_name: v('a-name').trim() }, emailRedirectTo: location.origin + location.pathname } });
      if (error) { ui.authErr = error.message; render(); }
      else if (!data.session) { ui.authMode = 'login'; ui.authErr = ''; render(); toast('أرسلنا رسالة تأكيد لبريدك. أكّده ثم سجّل دخول.'); }
    } else if (kind === 'newUser') {
      const ds = checkedDepts('nu-dept'); if (!ds) { toast('اختر قسم واحد على الأقل أو الكل', true); return; }
      const res = await callFn({ action: 'create', full_name: v('nu-name'), username: v('nu-user').trim().toLowerCase(), email: v('nu-email').trim(), password: v('nu-pass'), role: v('nu-role'), dept: ds[0] || '', depts: ds }, 'أُضيف المستخدم ويمكنه الدخول الآن');
      if (res) { const eid = (document.getElementById('nu-emp') || {}).value; if (eid && res.id) await run(sb.from('employees').update({ profile_id: res.id }).eq('id', eid)); f.reset(); closeModal(); refresh(); }
    } else if (kind === 'boqRemAsk') {
      if (!v('br-r').trim()) return toast('اكتب سبب الإزالة', true);
      await run(sb.rpc('boq_remove_request', { p_item: f.dataset.v, p_reason: v('br-r') }), 'أُرسل طلب الإزالة لموافقة صاحب الشركة'); closeModal(); refresh();
    } else if (kind === 'itemEdit') {
      const p = P(f.dataset.p), x = p && p.boq.find(i => i.id === f.dataset.v); if (!x) return;
      const q = +v('ie-q'), r = document.getElementById('ie-r') ? +v('ie-r') : x.r, d = v('ie-d').trim();
      if (!d) return toast('اكتب وصف البند', true);
      const c = v('ie-c').trim(); if (!c) return toast('اكتب رقم البند', true);
      if (c !== x.c && p.boq.concat(p.boqNew || []).some(i => i.id !== x.id && String(i.c).trim() === c)) return toast('رقم البند ' + c + ' مستخدم لبند آخر في هذا المشروع', true); if (!(q >= 0) || !(r >= 0)) return toast('الكمية والسعر يجب أن يكونا أرقاماً صحيحة', true);
      const row = { code: c, description: d, unit: v('ie-u').trim() || null, qty: q };
      row.total = Math.round(q * r * 1000) / 1000; if (document.getElementById('ie-r')) row.rate = r;
      await run(sb.from('boq_items').update(row).eq('id', x.id).select('id').then(z => z.error || (z.data && z.data.length) ? z : { error: { message: 'لم يُحفظ التعديل: لا تملك صلاحية تعديل البنود.' } }), 'حُفظ البند');
      if (c !== x.c) await sb.rpc('boq_place', { p_item: x.id }); // moves it to the section its number says and re-orders by number
      closeModal(); refresh();
    } else if (kind === 'secMove') {
      const to = +v('sm-to'); if (String(to) === f.dataset.v) return closeModal();
      await run(sb.rpc('boq_section_move', { p_project: f.dataset.p, p_code: f.dataset.v, p_pos: to }), 'نُقل القسم وأُعيد ترقيم البنود'); closeModal(); refresh();
    } else if (kind === 'subAdd') {
      const c = v('sa-c').trim(), sc = f.dataset.s;
      if (!new RegExp('^' + sc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.\\d+$').test(c)) return toast('رقم القسم الفرعي يجب أن يبدأ بـ ' + sc + '. مثل ' + sc + '.1', true);
      await run(sb.rpc('rename_section', { p_project: f.dataset.p, p_code: c, p_name: v('sa-n') }), 'أُضيف القسم الفرعي'); closeModal(); refresh();
    } else if (kind === 'secRename') {
      await run(sb.rpc('rename_section', { p_project: f.dataset.p, p_code: f.dataset.v, p_name: v('sr-n') }), 'تم تعديل اسم القسم'); closeModal(); refresh();
    } else if (kind === 'cinv') {
      const path = await upload(fileOf('ci-f'), 'invoices');
      await run(sb.from('client_invoices').insert({ project_id: f.dataset.v, invoice_no: v('ci-no'), invoice_date: v('ci-d'), amount: +v('ci-a'), work_pct: v('ci-p') === '' ? null : +v('ci-p'), work_desc: v('ci-w') || null, file_path: path, created_by: me.id }), 'سُجّلت الفاتورة');
      closeModal(); ui.tab = 'rec'; refresh();
    } else if (kind === 'cpay') {
      const path = await upload(fileOf('cp-f'), 'receipts');
      await run(sb.from('client_payments').insert({ project_id: f.dataset.v, invoice_id: v('cp-i') || null, amount: +v('cp-a'), received_on: v('cp-d'), method: v('cp-m'), reference: v('cp-r') || null, note: v('cp-n') || null, file_path: path, created_by: me.id }), 'سُجّل المبلغ المستلم');
      closeModal(); ui.tab = 'rec'; refresh();
    } else if (kind === 'sup') {
      const id = f.dataset.v; let path = null;
      if (fileOf('sp-crf')) { path = await upload(fileOf('sp-crf'), 'suppliers'); if (!path) return; } else if (!id) return toast('ارفق نسخة السجل التجاري', true);
      const row = { name: v('sp-n'), activity: v('sp-a') || null, cr_no: v('sp-cr'), contact_name: v('sp-c') || null, phone: v('sp-ph'), email: v('sp-e') || null, address: v('sp-ad') || null, bank_name: v('sp-b') || null, account_name: v('sp-an') || null, bank_account: v('sp-ac') || null, iban: v('sp-ib') || null, notes: v('sp-no') || null };
      if (path) row.cr_path = path;
      if (id) { row.active = document.getElementById('sp-act').checked; row.updated_at = new Date().toISOString(); await run(sb.from('suppliers').update(row).eq('id', id), 'حُفظت بيانات المورّد'); }
      else await run(sb.from('suppliers').insert(row), 'سُجّل المورّد');
      closeModal(); refresh();
    } else if (kind === 'clarify') {
      await run(sb.rpc('clarify_request', { p_req: f.dataset.v, p_to: v('cl-to'), p_note: v('cl-n') }), 'أُرسل طلب التوضيح'); closeModal(); refresh();
    } else if (kind === 'qfile') {
      const path = await upload(fileOf('qf-f'), 'quotes'); if (!path) return;
      await run(sb.from('quotes').update({ file_path: path }).eq('id', f.dataset.v), 'انرفق الكوتيشن'); closeModal(); refresh();
    } else if (kind === 'pcInv') {
      const path = await upload(fileOf('pi-f'), 'petty'); if (!path) return;
      await run(sb.rpc('attach_petty_invoice', { p_id: f.dataset.v, p_path: path }), 'انرفقت الفاتورة وتقفل الطلب'); closeModal(); refresh();
    } else if (kind === 'resetPass') {
      if (await callFn({ action: 'password', id: f.dataset.v, password: v('rp') }, 'تم تغيير كلمة المرور')) closeModal();
    } else if (kind === 'emp') {
      const id = f.dataset.v, g = k => { const el = document.getElementById('em-' + k); return el ? el.value.trim() : ''; };
      const no = g('no').trim(); if (!/^\d{4,10}$/.test(no)) return toast('يجب أن يكون الرقم الوظيفي من 4 إلى 10 أرقام', true);
      if (S.emps.some(x => x.no === no && x.id !== id)) return toast('الرقم الوظيفي ' + no + ' مستخدم لموظف آخر', true);
      const row = { emp_no: no, full_name: g('name').toUpperCase().replace(/\s+/g, ' '), name_ar: g('nameAr') || null, nationality: g('nat') || null, gender: g('gender') || null, birth_date: g('birth') || null, marital: g('marital') || null,
        phone: g('phone') || null, email: g('email') || null, address: g('addr') || null, emergency_name: g('emName') || null, emergency_phone: g('emPhone') || null, job_title: g('job') || null, site_ids: [...document.querySelectorAll('[name=em-site]:checked')].map(x => x.value), project_id: g('pid') || null, department: g('dept') || null, category: g('cat'),
        manager_id: g('mgr') || null, profile_id: g('profile') || null, join_date: g('join') || null, contract_type: g('ct') || null, status: g('status'), leave_date: g('leave') || null, notes: g('notes') || null, updated_at: new Date().toISOString() };
      // a new employee comes with the identity documents for their nationality
      row.site_id = row.site_ids[0] || null;
      const ids = id ? [] : ID_DOCS(row.nationality).map(([kind, k]) => ({ kind, no: g(k + '-no'), exp: g(k + '-exp'), file: fileOf('em-' + k + '-f') }));
      const miss = ids.find(x => !x.no || !x.exp || !x.file); if (miss) return toast('أكمل بيانات ' + EDOC[miss.kind] + ': الرقم وتاريخ الانتهاء والنسخة', true);
      const xs = id ? [] : [...document.querySelectorAll('#em-xdocs .xdoc')].map(r => ({ k: r.querySelector('.xd-k').value, t: r.querySelector('.xd-t').value.trim(), exp: r.querySelector('.xd-e').value, file: r.querySelector('.xd-f').files[0] })).filter(x => x.t || x.file);
      const xbad = xs.find(x => !x.file || (!x.t && ['certificate', 'other'].includes(x.k))); if (xbad) return toast(xbad.file ? 'اكتب اسم المستند' : 'كل مستند إضافي يحتاج ملف', true);
      for (const x of ids.concat(xs)) { x.path = await upload(x.file, 'hr/docs'); if (!x.path) return; }
      const idNo = ids.find(x => x.kind !== 'passport'), ppNo = ids.find(x => x.kind === 'passport');
      if (idNo) row.civil_id = idNo.no; if (ppNo) row.passport_no = ppNo.no;
      const ph = fileOf('em-photo'); if (ph) { const pp = await upload(ph, 'hr/photos'); if (!pp) return; row.photo_path = pp; }
      const r = id ? await run(sb.from('employees').update(row).eq('id', id).select().single(), 'حُفظت البيانات') : await run(sb.from('employees').insert(row).select().single(), 'أُضيف الموظف');
      if (ids.length || xs.length) await run(sb.from('employee_docs').insert(ids.map(x => ({ employee_id: r.id, kind: x.kind, doc_no: x.no, expiry_date: x.exp, file_path: x.path })).concat(xs.map(x => ({ employee_id: r.id, kind: x.k, title: x.t || null, expiry_date: x.exp || null, file_path: x.path })))));
      closeModal(); location.hash = 'emp-' + r.id; await refresh();
    } else if (kind === 'face') {
      const n = ui.enr; if (!n || n.samples.length < 5) return toast('انتظر حتى تلتقط الكاميرا البصمة', true);
      if (!document.getElementById('fc-ok').checked) return toast('يجب الحصول على موافقة الموظف أولاً', true);
      const cf = fileOf('fc-f'), cp = cf ? await upload(cf, 'hr/consent') : null; if (cf && !cp) return;
      await run(sb.rpc('set_employee_face', { p_emp: f.dataset.emp, p_samples: n.samples, p_consent_on: v('fc-d'), p_consent_path: cp }), 'حُفظت بصمة الوجه');
      const ph = document.getElementById('fc-phone');
      if (ph && ph.checked && f.dataset.acc) { try { await run(sb.rpc('set_user_perm', { p_user: f.dataset.acc, p_perm: 'att.phone', p_allow: true }), 'فُعّلت البصمة من الهاتف'); (S.uperm[f.dataset.acc] = S.uperm[f.dataset.acc] || {})['att.phone'] = true; } catch (x) { } }
      closeModal(); await loadFaces(); render();
    } else if (kind === 'kpin') {
      if (await pinHash(v('kp-pin')) !== localStorage.getItem('att-pin')) return toast('الرمز غير صحيح', true);
      kioskMenu();
    } else if (kind === 'kface') {
      const n = ui.enr; if (!v('kf-e')) return toast('اختر الموظف', true);
      if (!n || n.samples.length < 5) return toast('انتظر حتى تلتقط الكاميرا البصمة', true);
      if (!document.getElementById('fc-ok').checked) return toast('يجب الحصول على موافقة الموظف أولاً', true);
      await run(sb.rpc('kiosk_set_face', { p_emp: v('kf-e'), p_samples: n.samples, p_consent_on: iso(new Date()) }), 'حُفظت بصمة الوجه');
      closeModal();
    } else if (kind === 'kioskSite') {
      const k = ui.kiosk, s2 = (k.sites || []).find(x => x.id === v('ks-p')); if (!s2) return;
      const pin = (document.getElementById('ks-pin') || {}).value; if (pin) localStorage.setItem('att-pin', await pinHash(pin));
      localStorage.setItem('att-site', JSON.stringify(s2)); k.site = s2; render();
    } else if (kind === 'wsite') {
      const lat = f.lat.value.trim(), lng = f.lng.value.trim(), row = { name: f.n.value.trim(), city: f.c.value.trim() || null, kind: f.k.value, lat: lat === '' ? null : +lat, lng: lng === '' ? null : +lng, radius: +f.r.value || 200 };
      if ((row.lat == null) !== (row.lng == null)) return toast('اكتب خط العرض وخط الطول مع بعض', true);
      if (f.dataset.v) { row.active = f.act ? f.act.checked : true; await run(sb.from('work_sites').update(row).eq('id', f.dataset.v), 'حُفظ الموقع'); }
      else await run(sb.from('work_sites').insert(row), 'أُضيف الموقع');
      const w = await sb.from('work_sites').select('*').order('created_at'); S.sites = (w.data || []).map(x => ({ id: x.id, name: x.name, kind: x.kind, city: x.city, lat: x.lat, lng: x.lng, r: x.radius, active: x.active, free: !!x.att_free }));
      if (location.hash === '#sites') { closeModal(); render(); } else attSites();
    } else if (kind === 'attSite') {
      const lat = f.lat.value.trim(), lng = f.lng.value.trim();
      await run(sb.rpc('set_att_site2', { p_project: f.dataset.v, p_lat: lat === '' ? null : +lat, p_lng: lng === '' ? null : +lng, p_radius: +f.r.value || 300, p_free: false }), 'حُفظ موقع الحضور');
      const p = P(f.dataset.v); if (p) { p.attLat = lat === '' ? null : +lat; p.attLng = lng === '' ? null : +lng; p.attR = +f.r.value || 300; }
    } else if (kind === 'attManual') {
      await run(sb.from('attendance').insert({ employee_id: v('am-e'), kind: v('am-k'), at: new Date(v('am-t')).toISOString(), project_id: v('am-p') || null, source: 'manual', note: v('am-n') }), 'سُجّل');
      closeModal(); ui.attKey = null; render();
    } else if (kind === 'edoc') {
      const id = f.dataset.v, renew = f.dataset.renew, path = fileOf('ed-f') ? await upload(fileOf('ed-f'), 'hr/docs') : null; if (fileOf('ed-f') && !path) return;
      if (['certificate', 'other'].includes(v('ed-k')) && !v('ed-t').trim()) return toast('اكتب اسم المستند', true);
      if (!f.dataset.v && !f.dataset.renew && ['certificate', 'other'].includes(v('ed-k')) && S.edocs.filter(x => x.emp === f.dataset.emp && isExtra(x)).length >= EXTRA_MAX) return toast('الحد ' + EXTRA_MAX + ' مستندات إضافية لكل موظف', true);
      const row = { employee_id: f.dataset.emp, kind: v('ed-k'), title: v('ed-t').trim() || null, doc_no: v('ed-no').trim() || null, issue_date: v('ed-i') || null, expiry_date: v('ed-e') || null };
      if (path) row.file_path = path;
      if (id) await run(sb.from('employee_docs').update(row).eq('id', id), 'حُفظ المستند');
      else { await run(sb.from('employee_docs').insert(row), renew ? 'حُفظ التجديد' : 'أُضيف المستند'); if (renew) await run(sb.from('employee_docs').update({ renewed: true }).eq('id', renew)); }
      if (row.doc_no && ['civil_id', 'resident_card', 'passport'].includes(row.kind)) await run(sb.from('employees').update(row.kind === 'passport' ? { passport_no: row.doc_no } : { civil_id: row.doc_no }).eq('id', row.employee_id));
      closeModal(); await refresh();
    } else if (kind === 'epay') {
      const n = k => Math.round((+v('py-' + k) || 0) * 1000) / 1000;
      await run(sb.from('employee_pay').upsert({ employee_id: f.dataset.v, basic: n('basic'), housing: n('housing'), transport: n('transport'), other: n('other'), bank_name: v('py-bank').trim() || null, iban: v('py-iban').trim() || null, updated_at: new Date().toISOString() }), 'حُفظ الراتب');
      closeModal(); await refresh();
    } else if (kind === 'ma') {
      const out = document.getElementById('ma-out').checked;
      if (out && !v('ma-why').trim()) return toast('اكتب سبب كون المادة خارج BOQ', true);
      if (!out && !v('ma-b')) return toast('اختر بند BOQ أو علّم إن المادة خارج BOQ', true);
      if (!fileOf('ma-f')) return toast('ارفق موافقة العميل', true);
      const path = await upload(fileOf('ma-f'), 'material-approvals'); if (!path) return;
      const r = await run(sb.from('material_approvals').insert({ project_id: v('ma-p'), title: v('ma-t').trim(), spec: v('ma-spec').trim() || null, boq_item_id: out ? null : v('ma-b'), outside_boq: out, outside_reason: out ? v('ma-why').trim() : null, client_ok_path: path, decision: v('ma-dec'), client_notes: v('ma-notes').trim() || null, approved_on: v('ma-date'), created_by: me.id }).select().single());
      closeModal(); if (!location.hash.startsWith('#p-')) { ui.maP = r.project_id; location.hash = 'approvals'; } await refresh(); toast('حُفظ الاعتماد ' + r.no);
    } else if (kind === 'req') {
      const pr = isProc();
      const items = [...f.querySelectorAll('#nr-lines .line')].map(l => Object.assign({ description: l.querySelector('.l-d').value.trim(), qty: +l.querySelector('.l-q').value, unit: '' }, pr ? { unit_price: +l.querySelector('.l-p').value } : {})).filter(i => i.description);
      if (!items.length) return toast('أدخل مادة واحدة على الأقل', true);
      const nsp = pr ? SUP(v('nr-sup')) : null; if (pr && !nsp) return toast('اختر المورّد من القائمة', true);
      const maSel = v('nr-ma');
      if (maSel === 'upload' && !fileOf('nr-ok')) { toast('ارفق ملف موافقة العميل', true); const e = document.getElementById('nr-ok'); if (e) e.focus(); return; }
      const okPath = maSel === 'upload' ? await upload(fileOf('nr-ok'), 'client-ok') : null; if (maSel === 'upload' && !okPath) return;
      const maId = maSel && maSel !== 'upload' ? maSel : null;
      let qpath = null; if (pr) { if (!fileOf('nr-qf')) return toast('ارفق ملف الكوتيشن', true); qpath = await upload(fileOf('nr-qf'), 'quotes'); if (!qpath) return; }
      const r = await run(sb.from('material_requests').insert({ project_id: v('nr-p'), boq_item_id: v('nr-b') || null, client_ok_path: okPath, approval_id: maId, dept: v('nr-d'), need_by: v('nr-need') || null, note: v('nr-note') || null, requested_by: me.id }).select().single());
      await run(sb.from('request_items').insert(items.map(i => Object.assign({ request_id: r.id }, i))));
      if (!pr && !stepOn('mr.head')) await run(sb.rpc('start_proc_request', { p_req: r.id }));
      if (pr) {
        await run(sb.rpc('start_proc_request', { p_req: r.id }));
        await run(sb.from('quotes').insert({ request_id: r.id, supplier: nsp.name, supplier_id: nsp.id, amount: Math.round(items.reduce((a, i) => a + i.qty * i.unit_price, 0) * 1000) / 1000, terms: v('nr-terms'), delivery_days: +v('nr-days') || 0, selected: true, file_path: qpath }));
        await run(sb.rpc('advance_request', { p_req: r.id, p_note: null }));
      }
      closeModal(); await loadAll(); location.hash = 'r-' + r.id; render(); toast('أُرسل الطلب ' + r.no + ' للموافقة');
    } else if (kind === 'quote') {
      const rid = f.dataset.v; const r = R(rid); const amt = +v('q-amt');
      if (!fileOf('q-f')) return toast('ارفق ملف الكوتيشن', true);
      const qpath = await upload(fileOf('q-f'), 'quotes'); if (!qpath) return;
      const cheapest = !r.quotes.length || amt < Math.min.apply(null, r.quotes.map(q => q.amt));
      if (cheapest && r.quotes.length) await run(sb.from('quotes').update({ selected: false }).eq('request_id', rid));
      const sp = SUP(v('q-sup')); if (!sp) return toast('اختر المورّد من القائمة', true);
      await run(sb.from('quotes').insert({ request_id: rid, supplier: sp.name, supplier_id: sp.id, amount: amt, terms: v('q-terms'), delivery_days: +v('q-days') || 0, selected: cheapest, file_path: qpath }), cheapest ? 'أُضيف العرض واختير لأنه الأرخص' : 'أُضيف العرض');
      refresh();
    } else if (kind === 'petty') {
      const path = await upload(fileOf('pc-f'), 'petty');
      const c = await run(sb.from('petty_cash').insert({ project_id: v('pc-p'), boq_item_id: v('pc-b') || null, amount: +v('pc-a'), description: v('pc-d'), receipt_path: path, requested_by: me.id }).select().single());
      closeModal(); toast('أُرسل ' + c.no + ' للمدير العام'); refresh();
    } else if (kind === 'vo') {
      const path = await upload(fileOf('vo-f'), 'variations');
      await run(sb.from('variations').insert({ project_id: f.dataset.v, title: v('vo-t'), description: v('vo-d'), amount: +v('vo-a'), approval_path: path, client_status: path ? 'approved' : 'pending', created_by: me.id }), 'أُرسل العمل الإضافي للمدير العام للاعتماد');
      ui.tab = 'vo'; closeModal(); refresh();
    } else if (kind === 'voFile') {
      const path = await upload(fileOf('vf'), 'variations');
      await run(sb.from('variations').update({ approval_path: path, client_status: 'approved' }).eq('id', f.dataset.v), 'انرفقت الموافقة، والعمل الإضافي عند المدير العام للاعتماد');
      closeModal(); refresh();
    } else if (kind === 'pstatus') {
      const pp = P(f.dataset.v), cx = {};
      if (pp && pp.kind !== 'gov') { cx.client = v('ps-cn'); cx.client_phone = v('ps-cp') || null; cx.client_email = v('ps-ce') || null; if (pp.kind === 'company') cx.client_cr = v('ps-cr') || null; else cx.client_id_no = v('ps-ci') || null; { const nf = fileOf('ps-cf'); if (nf) { const pth = await upload(nf, 'clients'); if (pth) cx.client_id_path = pth; } } }
      if (!v('ps-n').trim() || !v('ps-sn').trim()) return toast('اكتب اسم المشروع والاسم المختصر', true);
      cx.name = v('ps-n').trim(); cx.short_name = v('ps-sn').trim();
      if (pp && pp.kind === 'gov') { if (!v('ps-ent').trim()) return toast('اكتب اسم الجهة', true); cx.client = v('ps-ent').trim(); }
      if (document.getElementById('ps-v')) { const cv = v('ps-v'); cx.contract_value = cv === '' ? null : Math.max(0, +cv); }
      { const mi = document.getElementById('ps-map'); if (mi) { const lat = f.elements.lat.value, lng = f.elements.lng.value, rad = Math.max(50, Math.min(5000, +v('ps-rad') || 300));
        if (mi.value.trim() && !mapCoords(mi.value)) { mi.classList.add('bad'); mi.focus(); return toast('لم أستطع قراءة الموقع من هذا الرابط. افتح الموقع في Google Maps وانسخ الرابط من شريط العنوان.', true); }
        if (lat !== '' && (String(+lat) !== String(pp.attLat) || String(+lng) !== String(pp.attLng) || rad !== (pp.attR || 300))) await run(sb.rpc('set_att_site2', { p_project: f.dataset.v, p_lat: +lat, p_lng: +lng, p_radius: rad, p_free: false }), null); } }
      await run(sb.from('projects').update(Object.assign(cx, { status: v('ps-s'), stop_reason: v('ps-r') || null, end_date: v('ps-e'), governorate: v('ps-g') || null, wilayat: v('ps-w') || null, location_note: v('ps-l') || null })).eq('id', f.dataset.v), 'تم الحفظ');
      closeModal(); refresh();
    } else if (kind === 'project') {
      const n = npState(); npSync(); const pf = n.f;
      // never save while the BOQ is still being read, or with a chosen file that was never read
      if (n.busy) { toast('انتظر حتى تنتهي قراءة BOQ، ثم راجع البنود واضغط حفظ المشروع.', true); return; }
      { const fl = (document.getElementById('np-file') || {}).files; if (fl && fl[0] && !(n.items || []).length && !n.f.noboq) { toast('اخترت ملف BOQ ولم تتم قراءته بعد. اضغط "اقرأ الملف" أولاً.', true); return; } }
      if (n.imp) { const ip = P(n.imp); if (!ip || !n.items.length) { toast('اقرأ ملف BOQ أولاً', true); return; }
        const have = new Set(ip.sections.map(x => String(x[0]))), secs = n.sections.slice(); n.items.forEach(i => { if (!secs.find(x => x[0] === i.sec)) secs.push([i.sec, 'قسم ' + i.sec]); });
        const ns = secs.filter(x => !have.has(String(x[0])));
        if (ns.length) await run(sb.from('boq_sections').insert(ns.map((x, i) => ({ project_id: ip.id, code: x[0], name: x[1], sort: ip.sections.length + i }))));
        await run(sb.from('boq_items').insert(n.items.map((b, i) => ({ project_id: ip.id, section_code: b.sec, code: b.code, description: b.desc, qty: b.qty, unit: b.unit, rate: b.rate, total: b.total, dept: b.dept || null, start_date: b.start || null, end_date: b.end || null, sort: i }))));
        const cnt = n.items.length; ui.np = null; ui.tab = 'boq'; await loadAll(); location.hash = 'p-' + ip.id; toast('أُضيف ' + cnt + ' بند إلى BOQ المشروع'); return; }
      // the BOQ is the base of every project: no project is saved without it (changes come later through the BOQ tab)
      if (!n.items.length && !pf.noboq) { toast('BOQ هو أساس المشروع. ارفع ملف BOQ واضغط "اقرأ الملف"، أو الصق الجدول من Excel، أو ضع علامة على "تجاوز BOQ الآن".', true); const fe = document.getElementById('np-file'); if (fe) fe.scrollIntoView({ block: 'center' }); return; }
      if (!pf.depts.length) { toast('اختر قسم واحد على الأقل', true); return; }
      if (pf.end < pf.start) { toast('موعد التسليم قبل تاريخ البداية', true); return; }
      const badT = n.items.find(i => (i.start || i.end) && (!i.start || !i.end || i.end < i.start));
      if (badT) { toast('راجع تواريخ البند ' + badT.code + ': يجب أن تكون النهاية بعد البداية', true); return; }
      const at = pf.nomap ? null : mapCoords(pf.map);
      if (!pf.nomap && !at) { toast('الصق رابط موقع المشروع من Google Maps، أو ضع علامة على "تجاهل الموقع الآن".', true); const mi = document.getElementById('np-map'); if (mi) { mi.classList.add('bad'); mi.focus(); } return; }
      const kind = pf.kind || 'gov';
      if (kind !== 'gov' && !n.idFile) { toast(kind === 'company' ? 'ارفق نسخة من السجل التجاري للشركة' : 'ارفق نسخة من البطاقة الشخصية للعميل', true); return; }
      const idPath = kind !== 'gov' ? await upload(n.idFile, 'clients') : null;
      if (kind !== 'gov' && !idPath) return;
      const pr = await run(sb.from('projects').insert(Object.assign({}, at ? { att_lat: at[0], att_lng: at[1] } : {}, { name: pf.name, short_name: pf.short, client: pf.client || '', type: kind === 'gov' ? 'gov' : 'private', client_type: kind === 'gov' ? null : kind === 'company' ? 'company' : 'individual', client_phone: kind === 'gov' ? null : pf.cPhone || null, client_email: kind === 'gov' ? null : pf.cEmail || null, client_id_no: kind === 'private' ? pf.cId || null : null, client_id_path: idPath, client_cr: kind === 'company' ? pf.cCr || null : null, approval: can('proj.create') ? 'approved' : 'pending', requested_by: me.id, depts: pf.depts, start_date: pf.start, end_date: pf.end, governorate: pf.gov || null, wilayat: pf.wil || null, location_note: pf.loc || null })).select().single());
      const secs = n.sections.slice(); n.items.forEach(i => { if (!secs.find(x => x[0] === i.sec)) secs.push([i.sec, 'قسم ' + i.sec]); });
      if (secs.length) await run(sb.from('boq_sections').insert(secs.map((x, i) => ({ project_id: pr.id, code: x[0], name: x[1], sort: i }))));
      if (n.items.length) await run(sb.from('boq_items').insert(n.items.map((b, i) => ({ project_id: pr.id, section_code: b.sec, code: b.code, description: b.desc, qty: b.qty, unit: b.unit, rate: b.rate, total: b.total, dept: b.dept || null, start_date: b.start || null, end_date: b.end || null, sort: i }))));
      const cnt = n.items.length, dated = n.items.some(i => i.start); ui.np = null; ui.tab = dated ? 'time' : 'boq';
      await loadAll(); location.hash = 'p-' + pr.id; toast('أُضيف المشروع ' + pr.code + (cnt ? ' مع ' + cnt + ' بند' : '') + (!can('proj.create') ? '، وراح لـ' + permWho('proj.approve') + ' للموافقة' : dated && !canSched() ? '، والجدول بانتظار الاعتماد' : ''));
    } else if (kind === 'boqadd') {
      const nw = v('ba-s') === '__new', sc = nw ? v('ba-sc') : v('ba-s').split('|')[0];
      await run(sb.rpc('add_boq_item', { p_project: f.dataset.v, p_section: sc, p_section_name: nw ? v('ba-sn') : null, p_code: v('ba-c'), p_desc: v('ba-d'), p_qty: +v('ba-q'), p_unit: v('ba-u'), p_rate: +v('ba-r'), p_dept: v('ba-dp') || null }), 'أُضيف البند');
      closeModal(); ui.tab = 'boq'; refresh();
    } else if (kind === 'boqNo') {
      await run(sb.rpc('decide_boq_item', { p_item: f.dataset.v, p_ok: false, p_note: v('bn-n') }), 'رُفض البند');
      closeModal(); refresh();
    } else if (kind === 'projNo') {
      await run(sb.rpc('decide_project', { p_project: f.dataset.v, p_ok: false, p_note: v('pn-n') }), 'رُفض المشروع');
      closeModal(); refresh();
    } else if (kind === 'voNo') {
      await run(sb.rpc('decide_variation', { p_id: f.dataset.v, p_ok: false, p_note: v('vn-n') }), 'رُفض العمل الإضافي');
      closeModal(); refresh();
    } else if (kind === 'doc') {
      const priv = (f.querySelector('[name=dc-v]:checked') || {}).value === 'priv';
      const path = await upload(fileOf('dc-f'), priv ? 'private/docs' : 'docs');
      if (!path) return;
      const ins = sb.from('project_docs').insert({ project_id: f.dataset.v, kind: v('dc-k'), title: v('dc-t'), path, uploaded_by: me.id, private: priv });
      // someone without the private-documents permission can file a private document but can't read it back
      const row = await run(priv && !can('docs.private') ? ins : ins.select('id,kind,path').single(), priv ? 'انرفع المستند خاصاً' : 'انرفع المستند');
      ui.tab = 'docs'; closeModal(); await refresh();
      // a plan or model opens in 3D straight away (the AI reads it there if needed)
      if (row && row.id && ext3dDoc(row)) location.hash = '#v3d-' + row.id;
    } else if (kind === 'aidesign') {
      const path = 'ai/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.layout';
      const row = await run(sb.from('project_docs').insert({ project_id: f.dataset.v, kind: 'model3d', title: v('ad-t'), path, uploaded_by: me.id, look: { brief: v('ad-b') } }).select('id').single());
      closeModal(); await refresh(); if (row && row.id) location.hash = '#v3d-' + row.id;
    } else if (kind === 'schedOk') {
      await run(sb.rpc('approve_schedule', { p_project: f.dataset.v, p_note: v('so-n') || null }), 'اعتُمد الجدول الزمني');
      closeModal(); refresh();
    }
  } catch (err) { /* toast already shown */ }
  finally { if (btn && document.body.contains(btn)) { btn.disabled = false; if (btn.dataset.t) btn.textContent = btn.dataset.t; } }
});
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); if (session && me && Date.now() - (S.loadedAt || 0) > 20000) refresh(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && session && me && Date.now() - (S.loadedAt || 0) > 20000) refresh(); });


/* ---------- global search (top bar) ---------- */
function gsResults(qs) {
  const t = String(qs || '').trim().toLowerCase(); if (t.length < 2) return [];
  const has = (...xs) => xs.some(x => String(x || '').toLowerCase().includes(t));
  const out = [];
  S.projects.concat(S.pending).filter(p => has(p.name, p.short, p.code, p.client, p.wil, p.gov)).slice(0, 6).forEach(p => out.push(['proj', 'المشاريع', pName(p), p.client || '', 'p-' + p.id]));
  S.requests.filter(r => has(r.no, r.by, r.items.map(i => i.d).join(' '), (P(r.pid) || {}).short)).slice(0, 6).forEach(r => out.push(['req', 'طلبات المواد', r.no, (P(r.pid) || {}).short || '', 'r-' + r.id]));
  if (canSeeSup()) S.suppliers.filter(x => has(x.name, x.cr, x.contact, x.phone)).slice(0, 4).forEach(x => out.push(['sup', 'الموردين', x.name, x.cr || '', 'suppliers']));
  S.petty.filter(c => has(c.no, c.d, c.by)).slice(0, 4).forEach(c => out.push(['cash', 'بيتي كاش', c.no, c.d || '', 'petty']));
  S.profiles.filter(u => me.role === 'admin' && has(u.full_name, u.email, u.username)).slice(0, 4).forEach(u => out.push(['users', 'المستخدمين', u.full_name, ROLES[u.role] || '', 'users']));
  return out;
}
function gsShow() {
  const inp = document.getElementById('gsearch'), box = document.getElementById('gs-res'); if (!inp || !box) return;
  const rs = gsResults(inp.value);
  if (inp.value.trim().length < 2) { box.hidden = true; return; }
  let g = ''; box.innerHTML = rs.length ? rs.map((r, i) => (r[1] !== g ? '<div class="gs-g">' + (g = r[1]) + '</div>' : '') + '<a href="#' + r[4] + '" class="gs-it' + (i === 0 ? ' on' : '') + '">' + ico(r[0]) + '<span><b>' + esc(r[2]) + '</b><small>' + esc(r[3]) + '</small></span></a>').join('') : '<div class="gs-none">لا توجد نتائج</div>';
  box.hidden = false;
}
// Date boxes: years of 4 digits only (the browser otherwise takes 6) and typed left to right in both languages.
document.addEventListener('focusin', e => { const t = e.target; if (t && t.tagName === 'INPUT' && /^(date|datetime-local|month)$/.test(t.type)) { t.dir = 'ltr'; if (!t.max) t.max = t.type === 'month' ? '2099-12' : t.type === 'date' ? '2099-12-31' : '2099-12-31T23:59'; if (!t.min) t.min = t.type === 'month' ? '1930-01' : t.type === 'date' ? '1930-01-01' : '1930-01-01T00:00'; } });
document.addEventListener('input', e => { if (e.target.id === 'gsearch') gsShow();
  // Employee name in English capitals only: Arabic or other letters are dropped as they are typed.
  if (e.target.id === 'em-name') { const el = e.target, v0 = el.value, v1 = v0.toUpperCase().replace(/[^A-Z .'\-]/g, '').replace(/ {2,}/g, ' ');
    if (v1 !== v0) { const c = el.selectionStart - (v0.length - v1.length); el.value = v1; try { el.setSelectionRange(c, c); } catch (x) { } if (/[\u0600-\u06FF]/.test(v0)) toast('اكتب الاسم بالإنجليزية، والاسم العربي في الخانة المجاورة'); } } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { const i = document.getElementById('gsearch'); if (i) { e.preventDefault(); i.focus(); i.select(); } }
  if (e.target.id === 'gsearch') {
    const box = document.getElementById('gs-res'), its = box ? [...box.querySelectorAll('.gs-it')] : [], k = its.findIndex(x => x.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!its.length) return; its.forEach(x => x.classList.remove('on')); its[(k + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].classList.add('on'); }
    if (e.key === 'Enter' && its[k]) { e.preventDefault(); location.hash = its[k].getAttribute('href').slice(1); }
    if (e.key === 'Escape') { e.target.value = ''; if (box) box.hidden = true; e.target.blur(); }
  }
});
document.addEventListener('click', e => {
  if (!e.target.closest('.gs')) { const b = document.getElementById('gs-res'); if (b) b.hidden = true; }
  if (!e.target.closest('.um')) { const m = document.getElementById('ump'); if (m) m.hidden = true; }
  if (e.target.closest('.side a')) { const a = document.querySelector('.app'); if (a) a.classList.remove('navopen'); }
}, true);

/* ---------- data tables: search, sort, pages, Excel and PDF export ----------
   Any <table class="dt" data-name="..."> gets a tool bar. State is kept per table name so a re-render keeps it. */
const DT = {};
const cellText = td => (td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim();
/* Smart date fields: every <input type="date"> gets a typed DD/MM/YYYY box beside it.
   Type 05032026, 5/3/26, 5-3 or 5.3.2026 and it is understood; the calendar button opens the picker.
   The real date input stays (hidden) with the same id, so every form keeps reading ISO values. */
const dmy = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
function parseDmy(t) {
  t = String(t || '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (!t) return '';
  let d, m, y; const cur = new Date().getFullYear();
  const p = t.split(/[\/\-.\s]+/).filter(Boolean);
  if (p.length === 1 && /^\d+$/.test(p[0])) { const x = p[0]; if (x.length === 8) { d = x.slice(0, 2); m = x.slice(2, 4); y = x.slice(4); } else if (x.length === 6) { d = x.slice(0, 2); m = x.slice(2, 4); y = x.slice(4); } else if (x.length === 4) { d = x.slice(0, 2); m = x.slice(2, 4); y = cur; } else return null; }
  else if (p.length >= 2 && p.every(x => /^\d+$/.test(x))) { if (p[0].length === 4) [y, m, d] = p; else [d, m, y] = [p[0], p[1], p[2] || cur]; }
  else return null;
  y = +y; if (y < 100) y += 2000; d = +d; m = +m;
  const dt = new Date(Date.UTC(y, m - 1, d)); if (!d || !m || m > 12 || dt.getUTCDate() !== d || y < 1900 || y > 2100) return null;
  return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function smartDate(n) {
  if (n.dataset.sd || n.dataset.nosd) return; n.dataset.sd = '1';
  const w = document.createElement('div'); w.className = 'sdate';
  const t = document.createElement('input'); t.type = 'text'; t.inputMode = 'numeric'; t.autocomplete = 'off'; t.placeholder = 'DD/MM/YYYY'; t.dir = 'ltr'; t.value = dmy(n.value);
  if (n.required) { t.required = true; n.required = false; n.dataset.req = '1'; }
  if (n.disabled) t.disabled = true; if (n.readOnly) t.readOnly = true;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-cal'; b.tabIndex = -1; b.setAttribute('aria-label', 'التقويم'); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>';
  n.parentNode.insertBefore(w, n); w.appendChild(t); w.appendChild(b); w.appendChild(n); n.classList.add('sd-native'); n.tabIndex = -1;
  const set = iso => { if (n.value === iso) return; n.value = iso; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); };
  const check = (final) => {
    if (!final && t.value.trim() && !/^\d{1,2}[\/\-. ]\d{1,2}[\/\-. ]\d{4}$|^\d{8}$/.test(t.value.trim())) { t.classList.remove('bad'); return; }
    const iso = parseDmy(t.value), out = iso && ((n.min && iso < n.min) || (n.max && iso > n.max));
    if (iso && !out) { t.setCustomValidity(''); t.classList.remove('bad'); if (final) t.value = dmy(iso); set(iso); }
    else if (!t.value.trim()) { t.setCustomValidity(''); t.classList.remove('bad'); if (final) set(''); }
    else if (final) { t.classList.add('bad'); t.setCustomValidity(out ? (window.tr || (x => x))('التاريخ خارج المدى المسموح') : (window.tr || (x => x))('اكتب التاريخ بهذا الشكل: يوم/شهر/سنة')); }
  };
  t.addEventListener('input', e => {
    // auto-insert slashes while typing digits: 05 → 05/ , 0503 → 05/03/
    if (e.inputType && e.inputType.startsWith('insert') && /^\d{2}$|^\d{2}\/\d{2}$/.test(t.value)) t.value += '/';
    check(false);
  });
  t.addEventListener('blur', () => check(true));
  t.addEventListener('keydown', e => { if (e.key === 'Enter') check(true); });
  n.addEventListener('change', () => { if (parseDmy(t.value) !== n.value) { t.value = dmy(n.value); t.classList.remove('bad'); t.setCustomValidity(''); } });
  b.addEventListener('click', () => { if (t.disabled || t.readOnly) return; try { n.showPicker(); } catch (x) { n.focus(); n.click(); } });
}
new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if (x.nodeType === 1) { if (x.matches && x.matches('input[type=date]')) smartDate(x); else if (x.querySelectorAll) x.querySelectorAll('input[type=date]').forEach(smartDate); } }).observe(document.documentElement, { childList: true, subtree: true });
function enhanceTables() {
  document.querySelectorAll('table.dt:not([data-dt])').forEach(tb => {
    tb.dataset.dt = '1';
    const key = tb.dataset.name || 'table', st = DT[key] || (DT[key] = { q: '', col: -1, dir: 1, page: 0, size: +(tb.dataset.size || 15) });
    const wrap = tb.closest('.tbl') || tb;
    const bar = document.createElement('div'); bar.className = 'dtbar noprint';
    bar.innerHTML = '<label class="dts">' + ico('search') + '<input type="search" placeholder="بحث في الجدول…" value="' + esc(st.q) + '"></label><span class="dtc"></span><span class="sp"></span>' +
      '<button type="button" class="btn sm" data-x="xls" title="Excel">' + ico('dl') + '<span>Excel</span></button><button type="button" class="btn sm" data-x="pdf" title="PDF">' + ico('print') + '<span>PDF</span></button>';
    wrap.parentNode.insertBefore(bar, wrap);
    const pager = document.createElement('div'); pager.className = 'dtpg noprint'; wrap.parentNode.insertBefore(pager, wrap.nextSibling);
    const body = tb.tBodies[0]; if (!body) return;
    const rows = [...body.rows];
    const ths = tb.tHead ? [...tb.tHead.rows[0].cells] : [];
    // labels for the phone card layout (each row becomes a card, each cell shows its column name)
    const lb = ths.map(th => (window.tr || (x => x))(th.textContent.replace(/[↑↓↕]/g, '').trim()));
    tb.classList.add('cards'); rows.forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = c.colSpan > 1 ? '' : lb[i] || ''; if (c.childNodes.length && !(c.childNodes.length === 1 && c.firstChild.nodeType === 3)) { const v = document.createElement('div'); v.className = 'cv'; while (c.firstChild) v.appendChild(c.firstChild); c.appendChild(v); } }));
    ths.forEach((th, i) => { if (!cellText(th) || th.classList.contains('nosort')) return; th.classList.add('srt'); th.tabIndex = 0; th.addEventListener('click', () => { st.dir = st.col === i ? -st.dir : 1; st.col = i; st.page = 0; draw(); }); });
    const val = (r, i) => { const c = r.cells[i]; if (!c) return ''; const t = cellText(c), n = t.replace(/[,%\s]|OMR|ر\.ع/g, ''); return /^-?\d+(\.\d+)?$/.test(n) ? +n : /^\d{2}\/\d{2}\/\d{4}/.test(t) ? t.slice(6, 10) + t.slice(3, 5) + t.slice(0, 2) + t.slice(10) : t.toLowerCase(); };
    function vis() { const q = st.q.toLowerCase(); let l = rows.filter(r => !q || cellText(r).toLowerCase().includes(q)); if (st.col >= 0) l = l.slice().sort((a, b) => { const x = val(a, st.col), y = val(b, st.col); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; }); return l; }
    function draw() {
      const l = vis(), n = Math.max(1, Math.ceil(l.length / st.size)); if (st.page >= n) st.page = n - 1;
      rows.forEach(r => { r.hidden = true; }); l.forEach((r, i) => { body.appendChild(r); r.hidden = !(i >= st.page * st.size && i < (st.page + 1) * st.size); });
      ths.forEach((th, i) => { th.classList.toggle('asc', st.col === i && st.dir > 0); th.classList.toggle('desc', st.col === i && st.dir < 0); });
      bar.querySelector('.dtc').textContent = l.length + ' / ' + rows.length;
      pager.innerHTML = n > 1 ? '<span>' + (st.page * st.size + 1) + '–' + Math.min(l.length, (st.page + 1) * st.size) + ' من ' + l.length + '</span><span class="sp"></span><button type="button" class="btn sm" data-p="-1"' + (st.page ? '' : ' disabled') + '>‹</button>' +
        Array.from({ length: n }, (_, i) => i).filter(i => n <= 7 || Math.abs(i - st.page) < 3 || i === 0 || i === n - 1).map(i => '<button type="button" class="btn sm' + (i === st.page ? ' on' : '') + '" data-g="' + i + '">' + (i + 1) + '</button>').join('') +
        '<button type="button" class="btn sm" data-p="1"' + (st.page < n - 1 ? '' : ' disabled') + '>›</button>' : '';
    }
    bar.querySelector('input').addEventListener('input', e => { st.q = e.target.value; st.page = 0; draw(); });
    pager.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) st.page += +b.dataset.p; else st.page = +b.dataset.g; draw(); });
    bar.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; b.dataset.x === 'xls' ? dtExcel(tb, key, vis()) : dtPdf(tb, key, vis()); });
    draw();
  });
}
function dtCols(tb) { return tb.tHead ? [...tb.tHead.rows[0].cells].map((c, i) => [i, cellText(c)]).filter(x => x[1]) : []; }
function dtExcel(tb, key, rows) {
  const cols = dtCols(tb), q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const csv = [cols.map(c => q(c[1])).join(',')].concat(rows.map(r => cols.map(([i]) => q(r.cells[i] ? cellText(r.cells[i]) : '')).join(','))).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); a.download = 'Carbon-ERP-' + key + '-' + iso(new Date()) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function dtPdf(tb, key, rows) {
  const cols = dtCols(tb), rtl = document.documentElement.dir === 'rtl', title = (document.querySelector('.head h1') || {}).textContent || 'Carbon ERP';
  const w = window.open('', '_blank'); if (!w) return toast('اسمح بالنوافذ المنبثقة لطباعة الجدول', true);
  w.document.write('<!doctype html><html dir="' + (rtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font:12px "IBM Plex Sans Arabic",Inter,Arial,sans-serif;margin:24px;color:#111}h1{font-size:18px;margin:0 0 4px}p{color:#666;margin:0 0 16px}table{width:100%;border-collapse:collapse}th{background:#1F2328;color:#fff;text-align:start;padding:7px 8px;font-weight:600}td{padding:6px 8px;border-bottom:1px solid #ddd}tr:nth-child(even) td{background:#f7f7f5}.bar{height:4px;display:flex;margin-bottom:14px}.bar i{flex:1}</style></head><body>' +
    '<div class="bar"><i style="background:#B82039"></i><i style="background:#DDC762;flex:2"></i><i style="background:#146698"></i></div><h1>' + esc(title) + '</h1><p>Carbon Engineering Design · ' + fd(iso(new Date())) + ' · ' + rows.length + '</p><table><thead><tr>' + cols.map(c => '<th>' + esc(c[1]) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + cols.map(([i]) => '<td>' + esc(r.cells[i] ? cellText(r.cells[i]) : '') + '</td>').join('') + '</tr>').join('') + '</tbody></table><script>setTimeout(function(){print()},300)<\/script></body></html>');
  w.document.close();
}

/* ---------- shell ---------- */
function render() {
  const root = document.getElementById('root');
  if (!session) { root.innerHTML = vAuth(); return; }
  if (ui.mfa) { root.innerHTML = vMfa(); return; }
  if (!me) { root.innerHTML = '<div class="loading">جاري التحميل...</div>'; return; }
  if (me.role === 'pending') { root.innerHTML = vPending(); return; }
  // The attendance device: full screen, no menus. Its account can only be on this screen.
  if (location.hash === '#kiosk' && can('att.kiosk') || kioskOnly()) {
    if (ui.kiosk && ui.kiosk.on && document.getElementById('k-v')) return;
    root.innerHTML = vKiosk(); kioskStart(); return;
  }
  if (ui.kiosk && ui.kiosk.on) kioskStop();
  if (ui.punch && ui.punch.busy && location.hash !== '#punch') { ui.punch.busy = false; camStop(); }
  const q = myQueue(); const h = location.hash.slice(1) || 'dashboard';
  const sec = h.startsWith('p-') || h.startsWith('sr-') || h === 'new-project' || h.startsWith('boq-import-') ? 'projects' : h.startsWith('r-') ? 'requests' : h.startsWith('rep-') ? 'reports' : h.startsWith('v3d-') ? 'projects' : h.startsWith('emp-') ? 'hr' : h;
  const G = [
    ['', [['dashboard', 'لوحة المتابعة', 'dash', 'الرئيسية'], ['projects', 'المشاريع', 'proj', 'المشاريع'], ['inbox', 'بانتظار إجرائي', 'inbox', 'إجرائي'], can('att.phone') && (me.role !== 'admin' || IS_APP) && ['punch', 'بصمتي', 'face', 'بصمتي']].filter(Boolean)],
    ['المشتريات', [['requests', 'طلبات المواد', 'req', 'الطلبات'], canSeeSup() && ['suppliers', 'الموردين', 'sup', 'الموردين'], ['approvals', 'اعتمادات المواد', 'check', 'الاعتمادات'], ['mine', 'طلباتي', 'mine', 'طلباتي']]],
    ['المالية', [canSeeRec() && ['receipts', 'المبالغ المستلمة', 'recv', 'المستلم'], ['petty', 'بيتي كاش', 'cash', 'بيتي كاش'], canFinance() && ['expenses', 'المصروفات', 'exp', 'المصروفات']]],
    ['الموارد البشرية', canHR() ? [['hr', 'الموظفين', 'users', 'الموظفين'], ['hr-renew', 'التجديدات', 'clock', 'التجديدات'], ['att', 'الحضور', 'face', 'الحضور']] : []],
    ['التحليلات', [canReports() && ['reports', 'التقارير', 'rep', 'التقارير']]],
    ['الإعدادات', [canHR() && ['sites', 'مواقع الشركة', 'pin', 'المواقع'], !IS_APP && ['mobile', 'تطبيق الجوال', 'phone', 'التطبيق']]],
    ['الإدارة', me.role === 'admin' ? [['users', 'المستخدمين', 'users', 'المستخدمين'], ['perms', 'الصلاحيات', 'perms', 'الصلاحيات'], ['log', 'سجل النشاط', 'log', 'السجل'], ['trash', 'سلة المحذوفات', 'trash', 'المحذوفات']] : can('users.add') ? [['users', 'المستخدمين', 'users', 'المستخدمين']] : []]
  ].map(([t, l]) => [t, l.filter(Boolean)]).filter(g => g[1].length);
  const items = G.flatMap(g => g[1]);
  const pendUsers = me.role === 'admin' ? S.profiles.filter(u => u.role === 'pending').length : 0;
  const rnN = canHR() ? renewDue(30).length : 0;
  const badge = k => k === 'hr-renew' && rnN ? '<span class="badge">' + rnN + '</span>' : k === 'inbox' && q.n ? '<span class="badge">' + q.n + '</span>' : k === 'users' && pendUsers ? '<span class="badge">' + pendUsers + '</span>' : '';
  const cur = items.find(x => x[0] === sec);
  root.innerHTML = '<div class="app"><div class="scrim" data-act="sidenav"></div><aside class="side"><div class="brand"><img src="assets/mark-light.svg" alt="Carbon"><div><b class="notr">CARBON</b><span class="notr">ERP</span></div></div><nav class="nav">' +
    G.map(([t, l]) => (t ? '<div class="ng">' + t + '</div>' : '') + l.map(([k, lb, i]) => '<a href="#' + k + '" class="' + (sec === k ? 'on' : '') + '">' + ico(i) + '<span>' + lb + '</span>' + badge(k) + '</a>').join('')).join('') +
    '</nav></aside>' +
    '<div class="mainc"><header class="top"><button type="button" class="ibtn hamb" data-act="sidenav" title="القائمة"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="tt"><b>' + (cur ? cur[1] : '') + '</b></div>' +
      '<div class="gs"><span class="gs-i">' + ico('search') + '</span><input id="gsearch" type="search" autocomplete="off" placeholder="ابحث عن مشروع أو طلب أو مورّد…"><kbd class="notr">Ctrl K</kbd><div class="gs-res" id="gs-res" hidden></div></div>' +
      '<div class="tr">' + langBtn('tlang') + '<a class="ibtn" href="#inbox" title="بانتظار إجرائي">' + ico('bell') + (q.n ? '<span class="dot">' + q.n + '</span>' : '') + '</a>' +
      '<div class="um"><button type="button" class="umb" data-act="umenu">' + avatar(me.full_name, 1) + '<span class="umn"><b>' + esc(String(me.full_name || '').split(/\s+/)[0]) + '</b><small>' + ROLES[me.role] + '</small></span>' + ico('down') + '</button>' +
      '<div class="ump" id="ump" hidden><div class="umh">' + avatar(me.full_name) + '<div><b>' + esc(me.full_name) + '</b><span>' + esc(me.email || me.username || '') + '</span><span>' + ROLES[me.role] + (myDepts().length ? ' · ' + deptNames() : '') + '</span></div></div><a href="#mine">' + ico('mine') + 'طلباتي</a>' + (IS_APP ? '' : '<a href="#mobile" class="ump-a">' + ico('phone') + 'تطبيق الجوال</a>') + '<button type="button" data-act="lang">' + ico('globe') + '<span class="notr">' + (window.LANG === 'en' ? 'عربي' : 'English') + '</span></button><button type="button" data-act="logout">' + ico('out') + 'تسجيل خروج</button></div></div></div></header>' +
    '<main><div class="wrap">' + appBanner() + views() + '</div></main></div>' +
    '<nav class="bnav">' + [['dashboard', 'dash', 'الرئيسية'], ['projects', 'proj', 'المشاريع'], ['requests', 'req', 'الطلبات'], ['inbox', 'inbox', 'إجرائي'], ['petty', 'cash', 'بيتي كاش']].map(([k, i, s2]) => '<a href="#' + k + '" class="' + (sec === k ? 'on' : '') + '">' + ico(i) + '<span>' + s2 + '</span>' + badge(k) + '</a>').join('') + '</nav></div>';
  enhanceTables();
  loadPhotos();
  mount3d();
}

function greet() {
  const hr = new Date().getHours(), first = String(me.full_name || '').trim().split(/\s+/)[0] || '';
  return '<div class="greet"><b>' + (hr >= 4 && hr < 12 ? 'صباح الخير' : 'مساء الخير') + (first ? ' <span>' + esc(first) + '</span>' : '') + '</b><span class="muted small">' + ROLES[me.role] + (myDepts().length ? ' · ' + deptNames() : '') + ' · ' + new Date().toLocaleDateString(window.LANG === 'en' ? 'en-GB' : 'ar', { weekday: 'long', day: 'numeric', month: 'long' }) + '</span></div>';
}
// Sign-in (or opening the app with a saved session, once per browser tab) goes to the activity log.
// The server takes the IP from the request; the city here is an approximate lookup from that IP.
async function logVisit() {
  let k = 'session'; if (ui.justLoggedIn) { k = 'login'; ui.justLoggedIn = false; }
  else { try { if (sessionStorage.getItem('cv-' + me.id)) return; } catch (e) { } }
  try { sessionStorage.setItem('cv-' + me.id, '1'); } catch (e) { }
  let city = null, country = null;
  try { const c = new AbortController(); setTimeout(() => c.abort(), 3000); const g = await (await fetch('https://ipwho.is/?fields=city,country', { signal: c.signal })).json(); city = g.city || null; country = g.country || null; } catch (e) { }
  try { await sb.rpc('log_event', { p_action: k, p_city: city, p_country: country }); } catch (e) { }
}
// True when this session passed the second step (code entered, or a remembered device).
// Otherwise sets ui.mfa to the set-up or code screen. The database enforces the same rule.
async function mfaGate() {
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.currentLevel === 'aal2') return true;
  { const ex = await sb.rpc('mfa_exempt'); if (ex.data === true) return true; }
  const { data: f, error: fe } = await sb.auth.mfa.listFactors();
  if (fe) throw fe;
  const ok = (f.totp || []).find(x => x.status === 'verified');
  const key = 'mfa-dev-' + session.user.id;
  if (ok) {
    const tok = localStorage.getItem(key);
    if (tok) { const r = await sb.rpc('mfa_use_device', { p_token: tok }); if (r.data === true) return true; localStorage.removeItem(key); }
    ui.mfa = { mode: 'verify', factorId: ok.id };
    return false;
  }
  for (const x of (f.all || []).filter(x => x.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: x.id });
  const { data: en, error } = await sb.auth.mfa.enroll({ factorType: 'totp', issuer: 'Carbon ERP', friendlyName: 'Carbon ERP ' + new Date().toISOString().slice(0, 16) });
  if (error) throw error;
  ui.mfa = { mode: 'enroll', factorId: en.id, qr: en.totp.qr_code, secret: en.totp.secret };
  return false;
}
async function boot(sess) {
  session = sess; me = null; ui.mfa = null; render();
  if (!session) return;
  try { if (!(await mfaGate())) { render(); return; } } catch (e) { toast(errMsg(e), true); return; }
  const { data, error } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  if (error) { toast(errMsg(error), true); return; }
  me = data;
  logVisit();
  if (me.role !== 'pending') { try { await loadAll(); } catch (e) { toast(errMsg(e), true); } }
  render();
  // People who check in get the face engine loaded and warmed in the background, so the camera is ready at once.
  if (me.role !== 'pending' && (userCan(me, 'att.phone') || userCan(me, 'att.kiosk'))) setTimeout(() => faceReady().catch(() => {}), 1200);
}
let lastUser = undefined;
sb.auth.onAuthStateChange((evt, sess) => {
  const uid = sess ? sess.user.id : null;
  if (uid === lastUser && evt !== 'SIGNED_IN') { session = sess; return; }
  if (uid === lastUser && me) { session = sess; return; }
  lastUser = uid; setTimeout(() => boot(sess), 0);
});
})();
