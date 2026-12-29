// Arabic / English. The app is written in Arabic; in English mode every Arabic phrase that appears on the page
// (text, placeholders, tooltips) is swapped for its English from en.js as it is added, and the page turns left-to-right.
// What people typed themselves (project names, descriptions) has no entry and stays as written.
(function () {
  // English unless this person picked Arabic (Mohamed 2026-11-21: the site opens in English)
  let lang = 'en';
  try { lang = localStorage.getItem('lang') === 'ar' ? 'ar' : 'en'; } catch (e) { }
  window.LANG = lang;
  window.setLang = l => { try { localStorage.setItem('lang', l); } catch (e) { } location.reload(); };
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  if (lang !== 'en') { window.tr = s => s; return; }

  const AR = /[؀-ۿ]/;
  const RUN = /[؀-ۿ](?:[؀-ۿً-ٟ\s،؛؟ـ]*[؀-ۿ])?/g;
  const D = () => window.EN || {};
  const cache = new Map();
  // small words that say nothing about whether a phrase is the app's own text
  const STOP = new Set(['في', 'من', 'على', 'مع', 'و', 'إلى', 'الى', 'عن', 'أو', 'ما', 'لا', 'هذا', 'هذي', 'بعد', 'قبل', 'كل']);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  // phrases whose word order changes, or that span numbers and symbols
  const RULES = [
    [/^(\d+) بند BOQ · (\d+) طلب مواد · (\d+) بيتي كاش · (\d+) مستند$/g, '$1 BOQ items · $2 material requests · $3 petty cash · $4 documents'],
    [/^حذف نهائي · (.+)$/g, 'Delete permanently · $1'],
    [/^توجد (\d+) بنود مضافة يدوياً بانتظار الموافقة، وتبقى كما هي\.$/g, '$1 manually added items are awaiting approval and stay as they are.'],
    [/^أُضيف (\d+) بند إلى BOQ المشروع$/g, '$1 items added to the project BOQ'],
    [/^الملف حجمه (\d+) ميجا، والحد الأقصى 50 ميجا\. .*$/g, 'The file is $1 MB and the maximum is 50 MB. Make it smaller (for example save the PDF at lower quality or compress it as ZIP) and upload it again.'],
    [/^بصمات بانتظار الإرسال: (\d+)$/g, 'Check-ins waiting to send: $1'],
    [/^اكتب التوضيح المطلوب\. بعد الإرسال يعود الطلب مباشرة إلى (.+)\.$/g, 'Write the clarification needed. After sending, the request goes straight back to $1.'],
    [/^⚠️ المشروع يسير حسب الخطة، لكن يوجد (\d+) بند متأخر يجب إنجازه$/g, '⚠️ The project is on plan, but $1 late item(s) must be finished'],
    [/^موافق عليه · (.*)$/g, 'Approved · $1'],
    [/^مطلوب · (.*)$/g, 'Requested · $1'],
    [/^وضع التعديل: غيّر البداية أو عدد الأيام( أو القسم أو الكمية والسعر)? لأي بند، وتُحسب النهاية تلقائياً\. ثم اضغط حفظ\.(?: يمكنك تعديل بنود (.+) فقط\.)?$/g, (m, a, d) => 'Edit mode: change the start or number of days' + (a ? ', department, quantity or price' : '') + ' of any item and the end is calculated automatically. Then press Save.' + (d ? ' You can edit ' + d + ' items only.' : '')],
    [/^(\d+) بند دون تواريخ\. اضغط "تعديل مدة البنود" لإضافتها\.$/g, '$1 item(s) without dates. Press "Edit item durations" to add them.'],
    [/^قُرئ من Excel في ([\d.]+) ثانية$/g, 'Read from Excel in $1 s'],
    [/^قُرئ من نص ملف PDF في ([\d.]+) ثانية$/g, 'Read from the PDF text in $1 s'],
    [/^الملف مصوَّر وقُرئ داخل النظام في (\d+) ثانية\. الأسعار المكتوبة بخط اليد قد لا تُقرأ بدقة، راجع الأرقام قبل الحفظ(.*)$/g, 'The file is scanned and was read inside the system in $1 s. Handwritten prices may not be read accurately; check the figures before saving$2'],
    [/^مدة (\d+) بند من (\S+) إلى (\S+)\. يمكن لمهندس الموقع تحديث التواريخ بعد الاعتماد حسب سير العمل\.$/g, 'Durations of $1 items from $2 to $3. The site engineer can update the dates after approval as work progresses.'],
    [/^راجع تواريخ البند (.+): يجب أن تكون النهاية بعد البداية$/g, 'Check the dates of item $1: the end must be after the start'],
    [/^تم \(الدقة ±(\d+) م\)\. اضغط حفظ\.$/g, 'Done (accuracy ±$1 m). Press Save.'],
    [/^نهائياً مع (\d+) بند BOQ و(\d+) مهمة$/g, 'permanently with $1 BOQ items and $2 tasks'],
    [/^و(\d+) طلب ومصروف مرتبط فيه$/g, 'and $1 linked requests and expenses'],
    [/^إيقاف التحقق بخطوتين لـ (.+)؟ سيدخل بكلمة المرور فقط\.$/g, 'Turn off two-step verification for $1? They will sign in with the password only.'],
    [/^(\d+) · (.+) \(الحالي\)$/g, '$1 · $2 (current)'],
    [/^نقل القسم (.+)$/g, 'Move section $1'],
    [/^(\d+) · مكان (.+)$/g, '$1 · in place of $2'],
    [/يأخذ القسم الرقم الجديد مع كل بنوده \(مثلاً (.+?) ← 1\.1\)، والأقسام التي بينهما تتأخر أو تتقدم رقماً واحداً\. طلبات المواد والمصروفات تبقى مرتبطة ببنودها، والعملية تُسجَّل في سجل النشاط\./g, 'The section takes the new number with all its items (e.g. $1 → 1.1), and the sections in between shift by one. Material requests and expenses stay linked to their items, and the change is recorded in the activity log.'],
    [/^قسم فرعي تحت القسم (.+)$/g, 'Sub-section under section $1'],
    [/البنود التي يبدأ رقمها بهذا الرقم \(مثل (.+?)\) تظهر تحته تلقائياً\. البنود الموجودة تنتقل إليه مباشرة إن كانت أرقامها تبدأ به، وإلا عدّل رقم البند من زر "تعديل"\./g, 'Items whose number starts with this (e.g. $1) appear under it automatically. Existing items move in at once if their numbers start with it; otherwise change the item number with the "Edit" button.'],
    [/رقم القسم الفرعي يجب أن يبدأ بـ (.+?)\. مثل (.+)/g, 'The sub-section number must start with $1. e.g. $2'],
    [/^طلب إزالة البند (.+)$/g, 'Request removal of item $1'],
    [/رقم البند (.+?) مستخدم لبند آخر في هذا المشروع/g, 'Item no. $1 is already used by another item in this project'],
    [/^تعديل البند (.+)$/g, 'Edit item $1'],
    [/^القيمة: (.+)$/g, 'Value: $1'],
    [/هذا الوجه مسجَّل مسبقاً باسم موظف آخر: (.+?) \((.*?)\)\. لا يمكن تسجيل الوجه نفسه لشخصين\. إن كان التسجيل السابق خطأً فأعد تسجيل ذلك الموظف بوجهه الصحيح أولاً\./g, 'This face is already enrolled for another employee: $1 ($2). One face cannot belong to two people. If that enrolment was a mistake, re-enrol that employee with their own face first.'],
    [/أنت على بعد ([\d.]+) (كم|متر) من موقع (.+?)\. البصمة مسموحة داخل الموقع فقط \((\d+) متر\)\./g, (m, d, u, p, r) => 'You are ' + d + (u === 'كم' ? ' km' : ' m') + ' from ' + p + '. Check-in is allowed only on site (' + r + ' m).'],
    [/إشارة تحديد الموقع ضعيفة \(دقتها (\d+) متر\)\. انتظر قليلاً في مكان مكشوف ثم أعد المحاولة\./g, 'Location signal is weak (accuracy $1 m). Wait a moment in an open spot and try again.'],
    [/لم يُحدَّد موقع (.+?) على الخريطة بعد\. تواصل مع الموارد البشرية\./g, 'The location of $1 has not been set on the map yet. Contact HR.'],
    [/(\d+) يوم · (\d+) موظف سجّلوا بصمة/g, (m, d, n) => d + ' day' + (d == 1 ? '' : 's') + ' · ' + n + ' employee' + (n == 1 ? '' : 's') + ' checked in'],
    [/(\d+) يوم حضور · ([\d.]+) ساعة/g, (m, d, h) => d + ' day' + (d == 1 ? '' : 's') + ' present · ' + h + ' hrs'],
    [/^من (\d+)$/g, 'of $1'],
    [/منتهي من (\d+) يوم/g, 'Expired $1 days ago'],
    [/^أندرويد · الإصدار ([\d.]+) · (\d+) ميجا$/g, 'Android · version $1 · $2 MB'],
    [/^صلاحيات خاصة: (\d+)$/g, 'Custom permissions: $1'],
    [/^إيقاف التحقق بخطوتين لـ (.+)؟ بيدخل بكلمة المرور بس\.$/g, 'Turn off two-step for $1? They will sign in with the password only.'],
    [/^موظف رقم (\d+)$/g, 'Employee no. $1'],
    [/^منهم (\d+) انصرفوا$/g, '$1 of them left'],
    [/^بصمات (.+)$/g, 'Punches: $1'],
    [/^المكتب الرئيسي - مسقط$/g, 'Head office - Muscat'],
    [/^المنجرة - بركاء$/g, 'Joinery workshop - Barka'],
    [/^ورشة الزجاج والألمنيوم - الرسيل$/g, 'Glass & aluminium workshop - Rusayl'],
    [/تم تسجيل الحضور (\d\d:\d\d)/g, 'Check-in recorded $1'],
    [/تم تسجيل الانصراف (\d\d:\d\d)/g, 'Check-out recorded $1'],
    [/(حضورك|انصرافك) مسجّل قبل قليل (\d\d:\d\d)/g, (m, a, t) => (a === 'حضورك' ? 'Check-in' : 'Check-out') + ' already recorded at ' + t],
    [/ · أنت خارج موقع العمل، وسُجّلت مع ملاحظة/g, ' · You are outside the project site; recorded with a note'],
    [/\. أنت خارج موقع المشروع، انسجلت مع ملاحظة\./g, '. You are outside the project site; recorded with a note.'],
    [/الموقع محدد \(±(\d+) م\)/g, 'Location found (±$1 m)'],
    [/بصمات بانتظار الإرسال: (\d+)/g, 'Check-ins waiting to send: $1'],
    [/بصمة الوجه من أجهزة المواقع\. بصمات الوجه المسجلة: (\d+) من (\d+) موظف/g, 'Face check-in from site devices. Faces registered: $1 of $2 employees'],
    [/^تم (\d) من 5$/g, '$1 of 5 done'],
    [/موافقة الموظف بتاريخ ([\d/]+) · آخر تحديث ([\d/]+)/g, 'Employee consent on $1 · updated $2'],
    [/صباح الخير، /g, 'Good morning, '],
    [/مع السلامة، /g, 'Goodbye, '],
    [/(دخول|خروج) (\d\d:\d\d)/g, (m, a, t) => (a === 'دخول' ? 'In ' : 'Out ') + t],
    [/الرقم الوظيفي (\d+) مستخدم لموظف آخر/g, 'Employee number $1 is already used by another employee'],
    [/ر\.ع/g, 'OMR'],
    [/تجاوز موعد التسليم ب ?(\d+) يوم( والإنجاز)?/g, (m, n, g) => 'Passed the handover date by ' + n + (n == 1 ? ' day' : ' days') + (g ? ' and progress' : '')],
    [/الطلب يتجاوز قيمة البند ب /g, 'The request exceeds the item value by '],
    [/من (\d+) (يوم|ساعة|دقيقة)/g, (m, n, u) => n + ' ' + ({ يوم: 'day', ساعة: 'hour', دقيقة: 'minute' })[u] + (n == 1 ? '' : 's') + ' ago'],
    [/من دقيقة/g, 'a minute ago'],
    [/قبل (\d+) (ساعة|دقيقة)/g, (m, n, u) => n + ' ' + ({ ساعة: 'hour', دقيقة: 'minute' })[u] + (n == 1 ? '' : 's') + ' ago'],
    [/باقي (\d+) يوم/g, '$1 days left'],
    [/متأخر (\d+) يوم/g, '$1 days late'],
    [/(\d+) يوم/g, (m, n) => n + (n == 1 ? ' day' : ' days')],
    [/(\d+) ي(?![\u0600-\u06FF])/g, '$1d'],
    [/(\d+)% من القيمة/g, '$1% of the value']
  ];
  // a phrase not in the dictionary as a whole: translate the longest known word runs inside it,
  // but only when most of it is known (otherwise it is someone's own text and stays as it is)
  function piece(run) {
    const d = D(), k = norm(run);
    if (d[k] != null) return d[k];
    const w = k.split(' '); let out = [], known = 0, i = 0;
    const content = w.filter(x => !STOP.has(x)).length || 1;
    while (i < w.length) {
      let j = w.length, hit = null;
      for (; j > i; j--) { const p = w.slice(i, j).join(' '); if (d[p] != null) { hit = d[p]; break; } }
      if (hit != null) { out.push(hit); known += w.slice(i, j).filter(x => !STOP.has(x)).length; i = j; }
      else {
        // و + word ("and"), بـ / لـ prefixes on a known word
        const x = w[i]; let t = null;
        if (x.length > 2 && x[0] === 'و' && d[x.slice(1)] != null) t = 'and ' + d[x.slice(1)];
        if (t) { out.push(t); if (!STOP.has(x)) known++; } else out.push(x);
        i++;
      }
    }
    return known >= content * 0.75 ? out.join(' ') : run;
  }
  function tr(s) {
    if (!s || !AR.test(s)) return s;
    let r = cache.get(s); if (r != null) return r;
    // a whole text that is in the dictionary (also when it mixes in Latin words like BOQ or VO) wins over word runs
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], whole = D()[norm(s)];
    if (whole != null) { r = lead + whole + tail; cache.set(s, r); return r; }
    // or each part between separators ("… · …", "… - …") that is in the dictionary as a whole
    r = s.split(/(\s[·\-–|]\s)/).map(x => { const w = /[؀-ۿ]/.test(x) && /[A-Za-z0-9]/.test(x) ? D()[norm(x)] : null; return w != null ? x.match(/^\s*/)[0] + w + x.match(/\s*$/)[0] : x; }).join('');
    RULES.forEach(([a, b]) => { r = r.replace(a, b); });
    r = r.replace(RUN, m => piece(m)).replace(/،/g, ',').replace(/؟/g, '?').replace(/؛/g, ';')
      .replace(/\b1 (items|requests|tasks|days)\b/g, (m, u) => '1 ' + u.slice(0, -1)).replace(/\b(\d+) Running projects/g, (m, n) => n + ' running project' + (n == 1 ? '' : 's')).replace(/(\d+) (Request|Task|Item)\b/g, (m, n, u) => n + ' ' + u.toLowerCase() + (n == 1 ? '' : 's'));
    if (cache.size > 20000) cache.clear();
    cache.set(s, r); return r;
  }
  window.tr = tr;

  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function inSkip(n) { for (let e = n.parentElement; e; e = e.parentElement) { if (SKIP[e.tagName] || e.isContentEditable || (e.classList && e.classList.contains('notr'))) return true; } return false; }
  function doText(n) { const v = n.nodeValue; if (v && AR.test(v) && !inSkip(n)) { const t = tr(v); if (t !== v) n.nodeValue = t; } }
  function doEl(el) {
    if ((SKIP[el.tagName] && el.tagName !== 'TEXTAREA') || (el.classList && el.classList.contains('notr'))) return; // a textarea's typed text stays, its placeholder is translated
    for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v && AR.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && AR.test(el.value)) el.value = tr(el.value);
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n; while ((n = it.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doEl(m.target);
    }
  });
  function start() {
    walk(document.documentElement);
    mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // the page title and dialogs from window.confirm / alert
  const _c = window.confirm, _a = window.alert;
  window.confirm = m => _c(tr(String(m))); window.alert = m => _a(tr(String(m)));
})();
