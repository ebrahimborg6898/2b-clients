/* قسم المقايسات: نفس تنبليت مقايسة 2B (رأس + جدول بنود + إجمالي + تفقيط + شروط + توقيع) */
(function(){
'use strict';
var A=window.APP; if(!A)return;
var $=A.$, el=A.el, data=A.data;
if(!Array.isArray(data.boqs))data.boqs=[];

var STD='والأعمال شاملة المصنعيات والخامات وكل ما يلزم لنهو البند طبقاً لأصول الصناعة والمواصفات الفنية وتعليمات جهاز الإشراف.';
var PAY_WORKS='تُسدد قيمة الأعمال على دفعات مقدمة، وتُدفع كل دفعة قبل بدء الأعمال الخاصة بها.\nدفعة مقدمة عند التعاقد، ودفعة تالية بعد الانتهاء من كل مرحلة وقبل بدء المرحلة التي تليها.\nدفعة نهائية لاستكمال أعمال التشطيب وتسليم الوحدة.';
var PAY_SUP='مرحلة التأسيس: 25٪ في منتصف المرحلة، و25٪ عند الانتهاء منها.\nمرحلة التشطيب: 25٪ في منتصف المرحلة، و25٪ عند التسليم النهائي للعميل.';
var NOTES='الأسعار مقطوعية لكل بند حسب المواصفات المذكورة.\nالأسعار قابلة للزيادة أو النقصان بنسبة 10٪ من إجمالي المقايسة، وذلك طبقاً لتحرك أسعار الخامات في السوق.\nأي أعمال إضافية أو تغيير في الخامات بناءً على طلب العميل تُحسب بشكل منفصل.\nلا يشمل: وحدات المطبخ والرخام، أجهزة التكييف، النجف والإضاءة الديكورية، الأثاث والستائر.\nالعرض ساري لمدة 15 يوماً من تاريخه.';
/* بنود التنبليت (من غير أسعار) */
var TPL=[
['تأسيس الكهرباء','توريد وتأسيس خراطيم وعلب وأسلاك نحاس (السويدي) ولوحة توزيع بقواطع لكامل الوحدة، شاملة نقاط الإنارة والأفياش والتكييفات والتليفون والدش والإنترنت.'],
['تشطيب الكهرباء','توريد وتركيب المفاتيح والأفياش والسبوت لايت لكامل الوحدة، مع تأسيس وتوريد وتركيب الماجنتك تراك والإكسسوارات الخاصة به، وعمل إضاءة لبيت الستارة، وتوريد وتركيب الليدات المطلوبة.'],
['تأسيس أعمال الصحي','تأسيس سباكة الحمامات والمطبخ ومواسير صرف التكييفات: مواسير تغذية PPR، ومواسير صرف بولي بروبلين KESSEL، وتوريد وتأسيس خلاط شاور دفن وقعدة دفن لكل حمام، وتأسيس مخارج خلاط الحوض وخلاط الشطاف، مع اختبار الضغط.'],
['تأسيس التكييفات والشفاطات','تأسيس وحدات التكييف بمواسير نحاس معزولة وكابلات التوصيل، وتوريد وتركيب شفاطات سقف للمطبخ والحمامات شاملة مواسير الطرد.'],
['أعمال العزل','عزل أسمنتي للحمامات والمطبخ على طبقتين مع رفع 30 سم على الحوائط، واختبار مياه لمدة 48 ساعة.'],
['تشطيب أعمال الصحي','تركيب الأطقم الصحية والخلاطات الدفن والإكسسوارات للحمامات، وتوريد الأطقم والخلاطات الخارجية بالاتفاق مع العميل.'],
['أعمال المحارة','بؤج وأوتار وطرطشة عمومية ومحارة مستوية لحوائط الوحدة بالكامل، شاملة الخامات (رمل وأسمنت وأديبوند وشبك وكونفيس).'],
['أعمال الجبس بورد','أسقف معلقة جبس بورد (كناوف) على قطاعات صاج 0.4 مم معتمدة، وبيت نور على الحوائط للإضاءة المخفية، مع التأسيس للماجنتك تراك وعمل بيت الستارة. جبس أخضر مقاوم للرطوبة في الحمامات، وجبس أحمر مقاوم للحريق في المطبخ.'],
['الأرضيات','توريد وتركيب بورسلين 60×120 فرز أول للأرضيات شامل اللصق والترويب، مع وزرة من نفس الخامة.'],
['بورسلين الحمامات والمطبخ','توريد وتركيب بورسلين أرضيات وحوائط الحمامات حتى السقف، وحوائط المطبخ بين الوحدات.'],
['الدهانات','معجون GLC على 4 سكينة وصنفرة، ودهان بلاستيك (جوتن) 3 أوجه للحوائط والأسقف، والألوان حسب اختيار العميل.'],
['الأبواب','توريد وتركيب أبواب HPL بتجليد حتى السقف، شاملة الحلق والكالون والمفصلات.'],
['الألوميتال','توريد وتركيب شبابيك ألوميتال.'],
['زجاج السكريت','توريد وتركيب قطوعات شاور من الزجاج السكريت للحمامات، شاملة المفصلات والإكسسوارات والسيليكون.'],
['المرايات','توريد وتركيب مرايات للحمامات.'],
['النظافة والتسليم','نظافة الوحدة ونقل المخلفات خارج الموقع طوال مدة التشطيب.',true]];

/* ---------- تفقيط ---------- */
var ONES=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
var TENS=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
var HUND=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
function u1000(n){var h=Math.floor(n/100),r=n%100,p=[];if(h)p.push(HUND[h]);
  if(r){if(r<20)p.push(ONES[r]);else{var o=r%10,t=Math.floor(r/10);p.push(o?ONES[o]+' و'+TENS[t]:TENS[t])}}return p.join(' و')}
function scale(n,one,two,few,many){if(!n)return '';if(n===1)return one;if(n===2)return two;if(n<=10)return u1000(n)+' '+few;return u1000(n)+' '+many}
function words(n){n=Math.round(n);if(!n)return 'صفر';var b=Math.floor(n/1e9),mi=Math.floor(n%1e9/1e6),th=Math.floor(n%1e6/1e3),r=n%1e3;
  return [scale(b,'مليار','ملياران','مليارات','مليار'),scale(mi,'مليون','مليونان','ملايين','مليون'),scale(th,'ألف','ألفان','آلاف','ألف'),r?u1000(r):''].filter(Boolean).join(' و')}
A.tafqeet=words;

/* ---------- helpers ---------- */
function money(n){return Math.round(A.num(n)).toLocaleString('en-US')}
function rowTotal(r){if(r.type!=='item')return 0;var q=A.num(r.qty),p=A.num(r.price);return (q&&p)?q*p:A.num(r.total)}
function totals(b){var w=0;(b.rows||[]).forEach(function(r){w+=rowTotal(r)});var s=A.num(b.sup);return {works:w,sup:s,grand:w+s}}
function nextNo(){var y=new Date().getFullYear(),max=0;data.boqs.forEach(function(b){var m=String(b.no||'').match(/(\d+)$/);if(m&&String(b.no).indexOf(String(y))>-1)max=Math.max(max,+m[1])});
  return '2B-'+y+'-'+String(max+1).padStart(3,'0')}
function dmy(s){if(!s)return '';var p=s.split('-');return p[2]+' / '+p[1]+' / '+p[0]}
function lines(t){return String(t||'').split('\n').map(function(x){return x.trim()}).filter(Boolean)}
function blank(withTpl){var b={id:A.uid(),no:nextNo(),date:A.todayStr(),client:'',project:'',area:'',state:'',parts:'',supDur:'',sup:'',
  rows:[],payWorks:PAY_WORKS,paySup:PAY_SUP,notes:NOTES};
  if(withTpl)b.rows=TPL.map(function(t){return {id:A.uid(),type:'item',title:t[0],spec:t[1],std:!t[2],qty:'',unit:'',price:'',total:'',priv:''}});
  return b}

/* ---------- styles ---------- */
var css=''+
'.bq-row{background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}'+
'.bq-row.txt{border-style:dashed;background:var(--sunk)}'+
'.bq-rh{display:flex;align-items:center;gap:8px}'+
'.bq-rh .n{font-family:var(--display);font-weight:800;min-width:30px;height:30px;border-radius:8px;background:var(--brand);color:var(--brand-fg);display:grid;place-items:center;font-size:14px}'+
'.bq-rh .sp{flex:1}'+
'.bq-rh button{min-height:36px;min-width:36px;padding:0 8px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;font:inherit;font-size:13px}'+
'.bq-q{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px}'+
'.bq-row label.l{font-size:12px;font-weight:700;color:var(--muted);display:block;margin-bottom:2px}'+
'.bq-tot{font-family:var(--display);font-weight:800;font-size:17px;color:var(--brand)}'+
'.bq-chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.bq-chk input{width:20px;height:20px;min-height:0}'+
'.bq-sum{position:sticky;bottom:0;z-index:1;background:var(--brand);color:var(--brand-fg);border-radius:14px;padding:10px 14px;display:flex;justify-content:space-between;gap:10px;font-family:var(--display);font-weight:800;box-shadow:0 -6px 16px rgba(0,0,0,.12)}'+
'.bq-sum small{display:block;font-size:11px;opacity:.85;font-weight:600}'+
/* print document */
'#bqDoc{position:fixed;inset:0;z-index:50;background:#e9e4db;overflow:auto;-webkit-overflow-scrolling:touch}'+
'#bqDoc .bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:#5A3A22}'+
'#bqDoc .bar .btn{min-height:42px}'+
'.bqp{background:#fff;color:#231B15;width:210mm;max-width:none;margin:14px auto;padding:13mm 12mm 15mm;font-family:"IBM Plex Sans Arabic",sans-serif;font-size:10.2pt;line-height:1.6;box-shadow:0 4px 20px rgba(0,0,0,.15);transform-origin:top right;direction:rtl}'+
'.bqp h1,.bqp h3{font-family:Cairo,sans-serif;margin:0}'+
'.bqp .head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid #5A3A22}'+
'.bqp .brand{display:flex;align-items:center;gap:12px}.bqp .brand img{width:76px;height:76px;border-radius:8px;object-fit:cover}'+
'.bqp .brand .t{display:flex;flex-direction:column;gap:1px;font-size:9.5pt;color:#6B5E52}.bqp .brand strong{font-family:Cairo,sans-serif;font-size:16pt;color:#231B15}'+
'.bqp .doc{text-align:left;display:flex;flex-direction:column;gap:2px;font-size:9.5pt}.bqp .doc h1{font-size:20pt;color:#5A3A22}'+
'.bqp .info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 24px;background:#F5F0E8;border-radius:8px;padding:10px 14px;margin:14px 0;font-size:10pt}'+
'.bqp table{width:100%;border-collapse:collapse}.bqp thead{display:table-header-group}'+
'.bqp thead th{background:#5A3A22;color:#FFF8EE;font-family:Cairo,sans-serif;font-weight:700;padding:7px 8px;text-align:right;font-size:10pt}'+
'.bqp td{padding:8px;border-bottom:1px solid #DDD3C4;vertical-align:top}.bqp tbody tr:nth-child(even) td{background:#FBF8F3}.bqp tr{break-inside:avoid}'+
'.bqp td.n{width:30px;text-align:center;font-weight:700;color:#5A3A22}'+
'.bqp td.num,.bqp th.num{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap;width:110px}.bqp td.num{font-weight:700;font-size:10.5pt}'+
'.bqp .it{font-family:Cairo,sans-serif;font-weight:700;font-size:10.8pt}.bqp .spx{margin-top:2px;white-space:pre-wrap}.bqp .std{margin-top:3px;color:#7A6D60;font-size:8.6pt}'+
'.bqp .qline{margin-top:3px;color:#5A3A22;font-size:9pt;font-weight:600}'+
'.bqp td.tx{background:#F5F0E8!important;font-family:Cairo,sans-serif;font-weight:700;color:#5A3A22;white-space:pre-wrap}'+
'.bqp .sum{margin-top:14px;display:flex;justify-content:flex-end;break-inside:avoid}'+
'.bqp .totbox{width:340px;border:1.5px solid #5A3A22;border-radius:8px;overflow:hidden}'+
'.bqp .totbox div{display:flex;justify-content:space-between;padding:8px 14px;border-bottom:1px solid #DDD3C4}'+
'.bqp .totbox .grand{background:#5A3A22;color:#FFF8EE;font-family:Cairo,sans-serif;font-weight:800;font-size:13pt;border:0}'+
'.bqp .words{margin-top:8px;text-align:left;font-weight:700;color:#5A3A22;break-inside:avoid}'+
'.bqp .terms{margin-top:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;break-inside:avoid}'+
'.bqp .terms h3{font-size:11pt;color:#5A3A22;margin-bottom:3px}.bqp .terms ul{margin:0;padding-right:18px}'+
'.bqp .sign{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px;margin-top:30px;break-inside:avoid}'+
'.bqp .sign div{display:flex;flex-direction:column;gap:36px;font-weight:700}.bqp .sign span{border-top:1px solid #231B15}'+
'.bqp .foot{margin-top:18px;font-size:8.5pt;color:#6B5E52;text-align:center}'+
'@media print{@page{size:A4;margin:0}html,body{background:#fff!important}body>*:not(#bqDoc){display:none!important}'+
'#bqDoc{position:static;overflow:visible;background:#fff}#bqDoc .bar{display:none}.bqp{margin:0;box-shadow:none;transform:none!important;width:auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
document.head.appendChild(el('style',null,css));

/* ---------- views ---------- */
var view=el('main',{class:'wrap',id:'boqView',hidden:true},el('section',{class:'list',id:'boqList','aria-live':'polite'}));
$('leadsView').parentNode.insertBefore(view,$('leadsView'));
var tile=el('button',{type:'button',class:'tile'},el('span',{class:'ti'},'📄'),el('span',null,el('b',null,'المقايسات'),el('em',{id:'homeBoq'},'مقايسة وعرض سعر بتنبليت 2B')));
$('homeView').appendChild(tile);tile.addEventListener('click',function(){A.go('boq')});

function field(id,label,input){return el('div',{class:'field'},el('label',{for:id},label),input)}
function inp(id,ph,type,mode){return el('input',{id:id,type:type||'text',placeholder:ph||null,inputmode:mode||null,autocomplete:'off'})}
var sheet=el('div',{class:'sheet',id:'boqSheet',hidden:true,role:'dialog','aria-modal':'true','aria-labelledby':'boqTitle'},
  el('div',{class:'head'},el('h2',{id:'boqTitle'},'مقايسة جديدة'),el('button',{type:'button',class:'btn',id:'boqCancel'},'إلغاء')),
  el('div',{class:'body'},
    el('div',{class:'ins-sec'},el('h3',null,'بيانات المقايسة'),
      el('div',{class:'grid'},
        field('b-no','رقم العرض',inp('b-no')),field('b-date','التاريخ',inp('b-date','','date')),
        field('b-client','العميل',inp('b-client','مثلاً: أ/ طلال الكنباشي')),field('b-project','المشروع',inp('b-project','مثلاً: وحدة Park Lane – العاصمة الإدارية')),
        field('b-area','المساحة',inp('b-area','مثلاً: 140 م² داخلي + 50 م² جاردن')),field('b-state','حالة الوحدة',inp('b-state','مثلاً: طوب أحمر بدون محارة')),
        field('b-parts','المكونات',inp('b-parts','مثلاً: ريسبشن، 2 غرفة، 3 حمامات، مطبخ')),field('b-supDur','مدة الإشراف',inp('b-supDur','مثلاً: 6 أشهر')))),
    el('div',{class:'ins-sec'},el('h3',null,'البنود'),el('div',{id:'b-rows',style:'display:flex;flex-direction:column;gap:10px'}),
      el('div',{class:'actions'},el('button',{type:'button',class:'btn primary',id:'b-addItem'},'+ بند'),el('button',{type:'button',class:'btn',id:'b-addTxt'},'+ كلام / عنوان'))),
    el('div',{class:'ins-sec'},el('h3',null,'الإشراف'),
      el('div',{class:'grid'},field('b-sup','إشراف المكتب (ج.م)',inp('b-sup','مثلاً: 130000','number','numeric')))),
    el('div',{class:'ins-sec'},el('h3',null,'الشروط والملاحظات'),el('p',{class:'hint',style:'margin:0'},'كل سطر بيطلع نقطة لوحده في المقايسة.'),
      field('b-payWorks','شروط الدفع – قيمة الأعمال',el('textarea',{id:'b-payWorks',rows:4})),
      field('b-paySup','شروط الدفع – إشراف المكتب',el('textarea',{id:'b-paySup',rows:3})),
      field('b-notes','ملاحظات',el('textarea',{id:'b-notes',rows:6}))),
    el('div',{class:'bq-sum',id:'b-sum'}),
    el('div',{class:'actions'},el('button',{type:'button',class:'btn primary big',id:'b-save',style:'flex:1'},'حفظ'),el('button',{type:'button',class:'btn big',id:'b-preview'},'شوف المقايسة')),
    el('div',{id:'b-delWrap'})));
document.body.appendChild(sheet);

/* ---------- editor ---------- */
var draft=null,isNew=false;
function clone(o){return JSON.parse(JSON.stringify(o))}
function find(id){return data.boqs.filter(function(b){return b.id===id})[0]||null}
var HF=['no','date','client','project','area','state','parts','supDur','sup','payWorks','paySup','notes'];
function open(b,fresh){draft=b;isNew=!!fresh;
  HF.forEach(function(k){var e=$('b-'+k);e.value=draft[k]==null?'':draft[k];e.oninput=function(){draft[k]=e.value;sum()}});
  $('boqTitle').textContent=isNew?'مقايسة جديدة':'مقايسة '+(draft.client||draft.no);
  var dw=$('b-delWrap');dw.innerHTML='';if(!isNew)dw.appendChild(delBtn());
  drawRows();sum();A.openSheet('boqSheet')}
function delBtn(){var w=el('div',{class:'actions'});function idle(){w.innerHTML='';w.appendChild(el('button',{type:'button',class:'btn',style:'color:var(--muted)',onclick:ask},'امسح المقايسة دي'))}
  function ask(){w.innerHTML='';w.appendChild(el('div',{class:'confirm'},'متأكد؟',el('button',{type:'button',class:'btn danger',onclick:function(){data.boqs=data.boqs.filter(function(x){return x.id!==draft.id});A.save();A.closeSheet('boqSheet');render()}},'أيوه، امسح'),el('button',{type:'button',class:'btn',onclick:idle},'لأ')))}
  idle();return w}
function sum(){var t=totals(draft);$('b-sum').innerHTML='';
  $('b-sum').appendChild(el('div',null,el('small',null,'إجمالي الأعمال'),money(t.works)));
  $('b-sum').appendChild(el('div',null,el('small',null,'الإشراف'),money(t.sup)));
  $('b-sum').appendChild(el('div',null,el('small',null,'الإجمالي النهائي'),money(t.grand)+' ج.م'))}
function drawRows(){var box=$('b-rows');box.innerHTML='';var n=0;
  if(!draft.rows.length)box.appendChild(el('p',{class:'hint',style:'margin:0'},'لسه مفيش بنود. دوس "+ بند".'));
  draft.rows.forEach(function(r,i){var ctl=[
      el('button',{type:'button','aria-label':'طلّع لفوق',onclick:function(){if(i>0){draft.rows.splice(i-1,0,draft.rows.splice(i,1)[0]);drawRows()}}},'▲'),
      el('button',{type:'button','aria-label':'نزّل لتحت',onclick:function(){if(i<draft.rows.length-1){draft.rows.splice(i+1,0,draft.rows.splice(i,1)[0]);drawRows()}}},'▼'),
      el('button',{type:'button',style:'color:var(--muted)',onclick:function(){draft.rows.splice(i,1);drawRows();sum()}},'مسح')];
    if(r.type==='text'){var ta=el('textarea',{rows:2,placeholder:'اكتب أي كلام أو عنوان (مثلاً: أعمال الجاردن)'});ta.value=r.text||'';ta.oninput=function(){r.text=ta.value};
      box.appendChild(el('div',{class:'bq-row txt'},el('div',{class:'bq-rh'},el('span',{class:'sp',style:'font-weight:700;font-size:13px;color:var(--muted)'},'كلام / عنوان'),ctl),ta));return}
    n++;var tot=el('span',{class:'bq-tot'});
    function upd(){var q=A.num(r.qty),p=A.num(r.price);if(q&&p){totIn.value=q*p;totIn.disabled=true}else totIn.disabled=false;tot.textContent=money(rowTotal(r))+' ج.م';sum()}
    function bind(e,k){e.value=r[k]==null?'':r[k];e.oninput=function(){r[k]=e.value;upd()};return e}
    var title=bind(el('input',{type:'text',placeholder:'اسم البند (مثلاً: الدهانات)'}),'title');
    var spec=bind(el('textarea',{rows:3,placeholder:'المواصفات: الخامات والشغل اللي يشمله البند'}),'spec');
    var qty=bind(el('input',{type:'number',min:'0',step:'any',inputmode:'decimal',placeholder:'—'}),'qty');
    var unit=bind(el('input',{type:'text',placeholder:'م² / عدد'}),'unit');
    var price=bind(el('input',{type:'number',min:'0',step:'any',inputmode:'decimal',placeholder:'—'}),'price');
    var totIn=bind(el('input',{type:'number',min:'0',inputmode:'numeric',placeholder:'المبلغ'}),'total');
    var std=el('input',{type:'checkbox'});std.checked=r.std!==false;std.onchange=function(){r.std=std.checked};
    var priv=bind(el('textarea',{rows:2,placeholder:'حسابك الداخلي للبند (مش بيظهر للعميل)'}),'priv');
    box.appendChild(el('div',{class:'bq-row'},el('div',{class:'bq-rh'},el('span',{class:'n'},n),el('span',{class:'sp'},tot),ctl),
      title,spec,
      el('div',{class:'bq-q'},el('div',null,el('label',{class:'l'},'الكمية'),qty),el('div',null,el('label',{class:'l'},'الوحدة'),unit),el('div',null,el('label',{class:'l'},'سعر الوحدة'),price)),
      el('div',null,el('label',{class:'l'},'الإجمالي (مقطوعية) — بيتحسب لوحده لو كتبت الكمية والسعر'),totIn),
      el('label',{class:'bq-chk'},std,'اكتب تحت البند: "والأعمال شاملة المصنعيات والخامات…"'),
      priv));
    upd()})}
$('b-addItem').addEventListener('click',function(){draft.rows.push({id:A.uid(),type:'item',title:'',spec:'',std:true,qty:'',unit:'',price:'',total:'',priv:''});drawRows();
  var t=$('b-rows').querySelectorAll('.bq-row:not(.txt) input[type=text]');t[t.length-2]&&t[t.length-2].focus()});
$('b-addTxt').addEventListener('click',function(){draft.rows.push({id:A.uid(),type:'text',text:''});drawRows();var t=$('b-rows').querySelectorAll('.txt textarea');t[t.length-1].focus()});
$('boqCancel').addEventListener('click',function(){A.closeSheet('boqSheet')});
function commit(){draft.updatedAt=new Date().toISOString();
  if(isNew){draft.createdAt=draft.updatedAt;data.boqs.push(draft);isNew=false}else{var i=data.boqs.map(function(b){return b.id}).indexOf(draft.id);data.boqs[i]=draft}
  A.save();var dw=$('b-delWrap');dw.innerHTML='';dw.appendChild(delBtn())}
$('b-save').addEventListener('click',function(){commit();A.closeSheet('boqSheet');render()});
$('b-preview').addEventListener('click',function(){commit();doc(draft)});

/* ---------- document (print / PDF) ---------- */
function doc(b){var old=$('bqDoc');if(old)old.remove();var t=totals(b),n=0;
  var tb=el('tbody');(b.rows||[]).forEach(function(r){
    if(r.type==='text'){if(lines(r.text).length)tb.appendChild(el('tr',null,el('td',{class:'tx',colspan:'3'},r.text)));return}
    n++;var q=A.num(r.qty),p=A.num(r.price);
    tb.appendChild(el('tr',null,el('td',{class:'n'},n),el('td',null,el('div',{class:'it'},r.title||''),r.spec?el('div',{class:'spx'},r.spec):null,
      (q&&p)?el('div',{class:'qline'},(money(q)+' '+(r.unit||'')).trim()+' × '+money(p)+' ج.م'):null,r.std!==false?el('div',{class:'std'},STD):null),
      el('td',{class:'num'},money(rowTotal(r)))))});
  var info=[['العميل',b.client],['المشروع',b.project],['المساحة',b.area],['حالة الوحدة',b.state],['المكونات',b.parts],['مدة الإشراف',b.supDur]].filter(function(x){return x[1]});
  function ul(t){return el('ul',null,lines(t).map(function(l){return el('li',null,l)}))}
  var page=el('div',{class:'bqp'},
    el('div',{class:'head'},el('div',{class:'brand'},el('img',{src:'logo.webp',alt:'2B'}),el('div',{class:'t'},el('strong',null,'2B للتشطيبات'),el('span',null,'تشطيبات وتصميم داخلي · م/ إبراهيم خالد برج'),el('span',{dir:'ltr',style:'text-align:right'},'010 6767 7470 · 015 0889 8345'))),
      el('div',{class:'doc'},el('h1',null,'مقايسة وعرض سعر'),b.no?el('span',null,'رقم العرض: '+b.no):null,b.date?el('span',null,'التاريخ: ',el('bdi',{dir:'ltr'},dmy(b.date))):null)),
    info.length?el('div',{class:'info'},info.map(function(x){return el('div',null,el('b',null,x[0]+':'),' '+x[1])})):null,
    el('table',null,el('thead',null,el('tr',null,el('th',{style:'width:30px;text-align:center'},'م'),el('th',null,'البند والمواصفات'),el('th',{class:'num'},'الإجمالي (ج.م)'))),tb),
    el('div',{class:'sum'},el('div',{class:'totbox'},el('div',null,el('span',null,'إجمالي الأعمال'),el('span',null,money(t.works)+' ج.م')),
      t.sup?el('div',null,el('span',null,'إشراف المكتب'+(b.supDur?' خلال '+b.supDur:'')),el('span',null,money(t.sup)+' ج.م')):null,
      el('div',{class:'grand'},el('span',null,'الإجمالي النهائي'),el('span',null,money(t.grand)+' ج.م')))),
    el('p',{class:'words'},'فقط '+words(t.grand)+' جنيه مصري لا غير'),
    el('div',{class:'terms'},el('div',null,
        lines(b.payWorks).length?[el('h3',null,'شروط الدفع – قيمة الأعمال'),ul(b.payWorks)]:null,
        (t.sup&&lines(b.paySup).length)?[el('h3',{style:'margin-top:8px'},'شروط الدفع – إشراف المكتب ('+money(t.sup)+' ج.م)'),ul(b.paySup)]:null),
      el('div',null,lines(b.notes).length?[el('h3',null,'ملاحظات'),ul(b.notes)]:null)),
    el('div',{class:'sign'},el('div',null,'عن 2B للتشطيبات',el('span')),el('div',null,'توقيع العميل بالموافقة',el('span'))),
    el('p',{class:'foot'},'2B.. Your Home To Be · بيتك كما يجب أن يكون'));
  var wrap=el('div',{id:'bqDoc',role:'dialog','aria-modal':'true','aria-label':'المقايسة'},
    el('div',{class:'bar'},el('button',{type:'button',class:'btn',onclick:function(){wrap.remove();document.body.style.overflow=$('boqSheet').hidden?'':'hidden'}},'‹ رجوع'),
      el('button',{type:'button',class:'btn primary',style:'background:#FFF8EE;color:#5A3A22;border-color:#FFF8EE',onclick:function(){window.print()}},'🖨️ PDF / طباعة')),page);
  document.body.appendChild(wrap);document.body.style.overflow='hidden';
  function fit(){var w=wrap.clientWidth-16,pw=page.offsetWidth;if(pw>w){var k=w/pw;page.style.transform='scale('+k+')';page.style.marginBottom=(-(1-k)*page.offsetHeight+14)+'px';page.style.marginRight='8px'}}
  requestAnimationFrame(fit)}

/* ---------- list ---------- */
function card(b){var t=totals(b),items=(b.rows||[]).filter(function(r){return r.type==='item'}).length;
  return el('article',{class:'card',style:'--sc:var(--brand)'},
    el('div',{class:'row'},el('div',null,el('h3',null,b.client||'من غير اسم عميل'),el('span',{class:'meta'},[b.no,b.date?A.fmtDate(b.date):''].filter(Boolean).join(' · ')))),
    b.project?el('div',{class:'meta'},el('span',null,'المشروع: ',el('b',null,b.project))):null,
    el('div',{class:'figs'},el('div',{class:'fig'},el('small',null,'عدد البنود'),el('b',null,items)),el('div',{class:'fig mine'},el('small',null,'الإجمالي النهائي'),el('b',null,money(t.grand)+' ج.م'))),
    el('div',{class:'actions'},el('button',{type:'button',class:'btn primary',onclick:function(){open(clone(b))}},'تعديل'),
      el('button',{type:'button',class:'btn',onclick:function(){doc(b)}},'شوف / PDF'),
      el('button',{type:'button',class:'btn',onclick:function(){var c=clone(b);c.id=A.uid();c.no=nextNo();c.date=A.todayStr();c.client='';c.project='';open(c,true)}},'استخدمها تنبليت')))}
function render(){var L=$('boqList');L.innerHTML='';
  if(A.view()==='boq')$('sub').textContent=data.boqs.length+' مقايسة';
  if(!data.boqs.length)L.appendChild(el('div',{class:'empty'},el('h2',null,'لسه مفيش مقايسات'),el('p',{style:'margin:0'},'دوس "+ مقايسة جديدة" تحت.')));
  data.boqs.slice().sort(function(a,b){return (b.updatedAt||'').localeCompare(a.updatedAt||'')}).forEach(function(b){L.appendChild(card(b))});
  A.renderHome()}
function chooser(){var w=el('div',{class:'viewer',style:'background:rgba(0,0,0,.6)'},
  el('div',{class:'box',style:'max-width:420px;width:100%'},el('p',null,el('b',null,'تبدأ المقايسة الجديدة إزاي؟')),
    el('button',{type:'button',class:'btn primary big',onclick:function(){w.remove();open(blank(true),true)}},'بتنبليت 2B (16 بند جاهزين من غير أسعار)'),
    el('button',{type:'button',class:'btn big',onclick:function(){w.remove();open(blank(false),true)}},'فاضية'),
    data.boqs.length?el('p',{class:'hint'},'أو استخدم مقايسة قديمة: دوس "استخدمها تنبليت" على كارتها.'):null,
    el('button',{type:'button',class:'btn',onclick:function(){w.remove()}},'إلغاء')));document.body.appendChild(w)}
A.boq={render:render,open:chooser,home:function(){$('homeBoq').textContent=data.boqs.length?data.boqs.length+' مقايسة':'مقايسة وعرض سعر بتنبليت 2B'}};
A.boq.home();
})();
