/* app.js for ProSaudiCV project */
const I18N = {
  ar: { create:'إنشاء سيرة ذاتية', filters:'تصفية القوالب', filters_hint:'اختر تخطيطًا أو لونًا لمعاينة التنسيقات',
        layout:'التخطيط', color:'نغمة اللون', about:'عن الخدمة', about_text:'بناء سيرة ذاتية احترافية قابلة للطباعة والتعديل بسهولة. يدعم العربية والإنجليزية.',
        chooseTemplate:'اختر قالباً', editor:'محرر السيرة', save:'حفظ', download:'تحميل PDF', preview:'معاينة',
        pay_title:'الدفع قبل التحميل', pay_text:'اختر طريقة الدفع المناسبة لبلدك. (واجهة تجريبية — الربط الحقيقى يتم في النسخة التالية)'
      },
  en: { create:'Create CV', filters:'Filters', filters_hint:'Pick layout or color tone to preview',
        layout:'Layout', color:'Color Tone', about:'About', about_text:'Build a professional printable CV. Supports Arabic & English.',
        chooseTemplate:'Choose a template', editor:'CV Editor', save:'Save', download:'Download PDF', preview:'Preview',
        pay_title:'Pay to download', pay_text:'Choose a payment method (demo UI — real integration later)'
      }
};
let LANG = 'ar';

/* Generate 100 templates metadata */
const TEMPLATES = [];
const layouts = ['layout-1','layout-2','layout-3'];
const colors = ['blue','green','dark','bw','purple'];
for(let i=1;i<=100;i++){
  const layout = layouts[i % layouts.length];
  const color = colors[i % colors.length];
  TEMPLATES.push({
    id: 'tpl-'+i,
    name_ar: `قالب ${i}`,
    name_en: `Template ${i}`,
    tags: (i%3===0)?'IT':'Business',
    layout, color,
    desc_ar: (i%2===0)?'قالب عصري مناسب للتقنية':'قالب رسمي مناسب للوظائف',
    desc_en: (i%2===0)?'Modern template for tech':'Formal template for corporate'
  });
}

/* Render grid */
function renderGrid(){
  const grid = document.getElementById('tplGrid');
  grid.innerHTML = '';
  const q = (document.getElementById('searchInput')||{value:''}).value.trim().toLowerCase();
  const layoutFilter = document.getElementById('layoutFilter').value;
  const colorFilter = document.getElementById('colorFilter').value;
  const filtered = TEMPLATES.filter(t=>{
    if(layoutFilter && t.layout!==layoutFilter) return false;
    if(colorFilter && t.color!==colorFilter) return false;
    if(q && !(t.name_ar.includes(q) || t.name_en.toLowerCase().includes(q) || t.tags.toLowerCase().includes(q))) return false;
    return true;
  });
  document.getElementById('templateCount').innerText = filtered.length + ' قالب';
  filtered.forEach(t=>{
    const card = document.createElement('div'); card.className='tpl-card';
    const thumb = document.createElement('div'); thumb.className='tpl-thumb';
    thumb.style.background = thumbBg(t.color, t.layout);
    thumb.innerText = (LANG==='ar')?t.name_ar:t.name_en;
    const meta = document.createElement('div'); meta.className='tpl-meta';
    meta.innerText = (LANG==='ar')?t.desc_ar:t.desc_en;
    card.appendChild(thumb); card.appendChild(meta);
    card.onclick = ()=> selectTemplate(t);
    grid.appendChild(card);
  });
}
function thumbBg(color, layout){
  if(color==='green') return 'linear-gradient(135deg,#d1fae5,#86efac)';
  if(color==='dark') return 'linear-gradient(135deg,#111827,#0b1220)';
  if(color==='bw') return 'linear-gradient(135deg,#fff,#f3f4f6)';
  if(color==='purple') return 'linear-gradient(135deg,#e9d5ff,#c084fc)';
  return 'linear-gradient(135deg,#cfe8f6,#9adcf0)';
}

/* Template selection */
let CURRENT_TEMPLATE = null;
function selectTemplate(t){
  CURRENT_TEMPLATE = t;
  document.getElementById('currentTemplateLabel').innerText = LANG==='ar' ? t.name_ar : t.name_en;
  const editor = document.getElementById('editorArea');
  editor.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="small muted">تعديل الحقول داخل القالب مباشرة: اضغط على النص وعدله</div>
    <div style="margin-top:8px">
      <label class="small">الاسم</label>
      <input id="fld_name" class="input" placeholder="${LANG==='ar'?'الاسم الكامل':'Full name'}" value="${LANG==='ar'?t.name_ar:t.name_en}">
      <label class="small">المسمى الوظيفي</label>
      <input id="fld_title" class="input" placeholder="${LANG==='ar'?'المسمى الوظيفي':'Job title'}" value="${LANG==='ar'?'مهندس برمجيات':'Software Engineer'}">
      <label class="small">ملخص</label>
      <textarea id="fld_summary" class="input">${LANG==='ar'?'ملخص مهني موجز يصف خبرتك وقيمتك':'Short professional summary'}</textarea>
      <label class="small">المهارات (افصل بفاصلة)</label>
      <input id="fld_skills" class="input" placeholder="JavaScript, Node.js, SQL" value="${LANG==='ar'?'جافاسكربت, Node.js, SQL':'JavaScript, Node.js, SQL'}">
      <label class="small">الخبرة (سطر لكل وظيفة)</label>
      <textarea id="fld_exps" class="input">${LANG==='ar'?'شركة X — مهندس — 2020-2023\nشركة Y — مطور — 2017-2020':'Acme — Senior Eng — 2020-2023\nWebCo — Dev — 2017-2020'}</textarea>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button class="btn" onclick="renderPreview()">${LANG==='ar'?'تحديث المعاينة':'Update preview'}</button>
        <button class="btn ghost" onclick="clearFields()">${LANG==='ar'?'إفراغ':'Clear'}</button>
      </div>
    </div>
  `;
  editor.appendChild(wrapper);
  renderPreview();
}

/* render preview */
function renderPreview(){
  if(!CURRENT_TEMPLATE) return;
  const preview = document.getElementById('previewArea');
  const name = document.getElementById('fld_name').value || (LANG==='ar'?CURRENT_TEMPLATE.name_ar:CURRENT_TEMPLATE.name_en);
  const title = document.getElementById('fld_title').value || '';
  const summary = document.getElementById('fld_summary').value || '';
  const skills = document.getElementById('fld_skills').value || '';
  const exps = document.getElementById('fld_exps').value || '';

  let layoutHTML = '';
  if(CURRENT_TEMPLATE.layout === 'layout-1'){
    layoutHTML = `
      <div class="preview-cv">
        <div class="cv-grid">
          <aside class="sidebar-style-1">
            <div style="text-align:center">
              <div class="photo-box"></div>
              <div class="h1">${escapeHtml(name)}</div>
              <div class="small muted">${escapeHtml(title)}</div>
            </div>
            <div class="section"><h4 class="h2">${LANG==='ar'?'المهارات':'Skills'}</h4><p>${escapeHtml(skills).replace(/,/g,' • ')}</p></div>
          </aside>
          <main class="cv-main">
            <h2 class="h1">${escapeHtml(name)}</h2>
            <h3 class="h2">${LANG==='ar'?'الملخص':'Summary'}</h3>
            <p>${nl2br(escapeHtml(summary))}</p>
            <h3 class="h2">${LANG==='ar'?'الخبرة':'Experience'}</h3>
            ${formatExps(exps)}
          </main>
        </div>
      </div>
    `;
  } else if(CURRENT_TEMPLATE.layout === 'layout-2'){
    layoutHTML = `
      <div class="preview-cv">
        <div style="padding:8px">
          <div style="display:flex;gap:12px;align-items:center">
            <div style="flex:1">
              <div class="h1">${escapeHtml(name)}</div>
              <div class="small muted">${escapeHtml(title)}</div>
            </div>
            <div style="width:100px"><div class="photo-box"></div></div>
          </div>

          <div style="margin-top:14px">
            <h3 class="h2">${LANG==='ar'?'الملخص':'Summary'}</h3>
            <p>${nl2br(escapeHtml(summary))}</p>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
            <div>
              <h3 class="h2">${LANG==='ar'?'الخبرة':'Experience'}</h3>
              ${formatExps(exps)}
            </div>
            <div>
              <h3 class="h2">${LANG==='ار'?'المهارات':'Skills'}</h3>
              <p>${escapeHtml(skills).replace(/,/g,' • ')}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    layoutHTML = `
      <div class="preview-cv">
        <div style="text-align:center">
          <div class="h1">${escapeHtml(name)}</div>
          <div class="small muted">${escapeHtml(title)}</div>
        </div>
        <div style="margin-top:16px">
          <h3 class="h2">${LANG==='ar'?'الملخص':'Summary'}</h3>
          <p>${nl2br(escapeHtml(summary))}</p>
        </div>
        <div style="margin-top:12px">
          <h3 class="h2">${LANG==='ar'?'الخبرة':'Experience'}</h3>
          ${formatExps(exps)}
        </div>
        <div style="margin-top:12px">
          <h3 class="h2">${LANG==='ar'?'المهارات':'Skills'}</h3>
          <p>${escapeHtml(skills).replace(/,/g,' • ')}</p>
        </div>
      </div>
    `;
  }
  preview.innerHTML = layoutHTML;
}
function formatExps(expsText){
  if(!expsText) return '<p class="small muted">—</p>';
  const lines = expsText.split('\n');
  return '<ul>' + lines.map(l=>'<li>'+escapeHtml(l)+'</li>').join('') + '</ul>';
}
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
function nl2br(s){ return String(s||'').replaceAll('\n','<br/>'); }
function clearFields(){ if(document.getElementById('fld_name')) document.getElementById('fld_name').value=''; if(document.getElementById('fld_title')) document.getElementById('fld_title').value=''; if(document.getElementById('fld_summary')) document.getElementById('fld_summary').value=''; if(document.getElementById('fld_skills')) document.getElementById('fld_skills').value=''; if(document.getElementById('fld_exps')) document.getElementById('fld_exps').value=''; renderPreview(); }
function saveLocal(){ if(!CURRENT_TEMPLATE) return alert(LANG==='ar'?'اختر قالباً أولاً':'Pick a template first'); const state={tplId:CURRENT_TEMPLATE.id,name:document.getElementById('fld_name').value,title:document.getElementById('fld_title').value,summary:document.getElementById('fld_summary').value,skills:document.getElementById('fld_skills').value,exps:document.getElementById('fld_exps').value,ts:Date.now()}; const saves=JSON.parse(localStorage.getItem('pscv_saves_v1')||'[]'); saves.push(state); localStorage.setItem('pscv_saves_v1', JSON.stringify(saves)); alert(LANG==='ar'?'تم الحفظ محلياً':'Saved locally'); }
function attemptDownload(){ const paid = localStorage.getItem('pscv_paid') === 'true'; if(paid){ const content = document.getElementById('previewArea').innerHTML; if(!content) return alert(LANG==='ar'?'لايوجد معاينة للطباعة':'No preview to print'); const w = window.open('','','width=900,height=1100'); w.document.write('<!doctype html><html lang="'+(LANG==='ar'?'ar':'en')+'" dir="'+(LANG==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><title>CV</title>'); w.document.write('<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700&display=swap" rel="stylesheet">'); w.document.write('<style>body{font-family:Cairo,Arial;padding:16px;color:#111} .preview-cv{max-width:800px;margin:auto}</style>'); w.document.write('</head><body>'); w.document.write(content); w.document.write('</body></html>'); w.document.close(); w.focus(); setTimeout(()=>w.print(),600); } else { openPay(); } }
function openPay(){ document.getElementById('payOverlay').style.display='flex'; }
function closePay(){ document.getElementById('payOverlay').style.display='none'; }
function confirmPay(){ localStorage.setItem('pscv_paid','true'); closePay(); alert(LANG==='ar'?'تم الدفع! الآن يمكنك التحميل':'Payment successful! You can download now'); }
document.getElementById('langToggle').addEventListener('click', ()=>{ LANG = (LANG==='ar') ? 'en' : 'ar'; updateI18n(); renderGrid(); if(CURRENT_TEMPLATE){ if(document.getElementById('fld_name') && !document.getElementById('fld_name').value) document.getElementById('fld_name').value = LANG==='ar'?CURRENT_TEMPLATE.name_ar:CURRENT_TEMPLATE.name_en; renderPreview(); } });
function updateI18n(){ document.querySelectorAll('[data-i18n]').forEach(el=>{ const key = el.getAttribute('data-i18n'); el.innerText = I18N[LANG][key] || I18N['ar'][key] || key; }); document.documentElement.dir = LANG==='ar' ? 'rtl' : 'ltr'; document.getElementById('langToggle').innerText = LANG==='ar' ? 'EN' : 'AR'; }
function openPage(name){ alert((LANG==='ar' ? 'صفحة: ' : 'Page: ') + name + ' - سريعة العرض (مُجرد مثال)'); }
function gotoCreate(){ window.scrollTo({top:200, behavior:'smooth'}); }
updateI18n(); renderGrid();
