/* قسم المقايسات: نفس تنبليت مقايسة 2B (رأس + جدول بنود + إجمالي + تفقيط + شروط + توقيع)
   + ملحق البرنامج الزمني وجدول الدفعات (مراحل، أسابيع، عربون، تقسيم الإشراف) */
(function(){
'use strict';
var A=window.APP; if(!A)return;
var $=A.$, el=A.el, data=A.data;
if(!Array.isArray(data.boqs))data.boqs=[];

var STD='والأعمال شاملة المصنعيات والخامات وكل ما يلزم لنهو البند طبقاً لأصول الصناعة والمواصفات الفنية وتعليمات جهاز الإشراف.';
var PAY_WORKS='تُسدد قيمة الأعمال على دفعات مقدمة، وتُدفع كل دفعة قبل بدء الأعمال الخاصة بها.\nدفعة مقدمة عند التعاقد، ودفعة تالية بعد الانتهاء من كل مرحلة وقبل بدء المرحلة التي تليها.\nدفعة نهائية لاستكمال أعمال التشطيب وتسليم الوحدة.\nتفاصيل المراحل ومواعيد الدفعات طبقاً للبرنامج الزمني وجدول الدفعات المرفق.';
var PAY_SUP='20٪ في منتصف المرحلة الأولى، و20٪ عند نهايتها.\n20٪ عند نهاية المرحلة الثانية، و20٪ في منتصف المرحلة الثالثة.\n20٪ بعد التسليم النهائي للوحدة.';
var NOTES='الأسعار مقطوعية لكل بند حسب المواصفات المذكورة.\nالأسعار قابلة للزيادة أو النقصان بنسبة 10٪ من إجمالي المقايسة، وذلك طبقاً لتحرك أسعار الخامات في السوق.\nأي أعمال إضافية أو تغيير في الخامات بناءً على طلب العميل تُحسب بشكل منفصل.\nلا يشمل: وحدات المطبخ والرخام، أجهزة التكييف، النجف والإضاءة الديكورية، الأثاث والستائر.\nالعرض ساري لمدة 15 يوماً من تاريخه.';
var SCH_NOTES='تُدفع قيمة أعمال كل مرحلة مقدماً قبل بدء العمل فيها، ولا تبدأ المرحلة التالية إلا بعد استلام المرحلة السابقة وسداد دفعة المرحلة الجديدة.\nعربون الأبواب والسكريت يُدفع مع دفعة المرحلة الثانية لبدء أخذ المقاسات والتصنيع، ويُدفع الباقي مع دفعة المرحلة الثالثة ويتم التركيب فيها.\nيُحتفظ بآخر دفعة من أتعاب الإشراف لحين التسليم النهائي للوحدة واستلام العميل لها.\nيتأثر البرنامج الزمني بأي تأخير في سداد الدفعات أو في اعتماد الخامات والألوان من العميل، أو بأي أعمال إضافية يطلبها.';
var EXEC_DUR='3 مراحل، من 4 إلى 6 أسابيع لكل مرحلة';

/* المراحل الافتراضية: [الاسم، الوصف، من أسبوع، لأسبوع، شروط الاستلام] */
var PH_DEF=[
['المرحلة الأولى','التأسيس والأسقف',1,6,'مراجعة أماكن نقاط الكهرباء والصحي مع العميل قبل المحارة.\nاختبار ضغط مواسير التغذية.\nاختبار مياه العزل لمدة 48 ساعة.\nاستلام الأسقف الجبس بورد وبيوت النور.'],
['المرحلة الثانية','الأرضيات والبورسلين',7,12,'استلام استواء الأرضيات والترويب والميول في الحمامات.\nاستلام بورسلين الحوائط وتقاطع العراميس.\nتركيب الألوميتال وإحكام الشبابيك.'],
['المرحلة الثالثة','التشطيب والتسليم',13,18,'تشغيل واختبار كل نقاط الكهرباء والإنارة.\nتشغيل الأطقم والخلاطات والتأكد من عدم وجود تسريب.\nمعاينة نهائية مع العميل وتسليم الوحدة نظيفة.']];
/* تقسيم الإشراف الافتراضي: [رقم المرحلة، mid=منتصفها / end=نهايتها، النسبة] */
var SUP_DEF=[[0,'mid',20],[0,'end',20],[1,'end',20],[2,'mid',20],[2,'end',20]];
var ORD=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة'];
var PH_COL=['#5A3A22','#7A5230','#9C6B3F','#6B4A2E','#B3814F','#8A5A35','#4A2F1B','#A87447'];

/* بنود التنبليت (من غير أسعار):
   [الاسم، المواصفات، من غير جملة الشمول؟، المرحلة، من أسبوع، لأسبوع، اسمه في البرنامج، أجزاء في مراحل تانية [[مرحلة، نسبة٪، من، لـ، اسم]]] */
var TPL=[
['تأسيس الكهرباء','توريد وتأسيس خراطيم وعلب وأسلاك نحاس (السويدي) ولوحة توزيع بقواطع لكامل الوحدة، شاملة نقاط الإنارة والأفياش والتكييفات والتليفون والدش والإنترنت.',false,0,1,3],
['تشطيب الكهرباء','توريد وتركيب المفاتيح والأفياش والسبوت لايت لكامل الوحدة، مع تأسيس وتوريد وتركيب الماجنتك تراك والإكسسوارات الخاصة به، وعمل إضاءة لبيت الستارة، وتوريد وتركيب الليدات المطلوبة.',false,2,15,17],
['تأسيس أعمال الصحي','تأسيس سباكة الحمامات والمطبخ ومواسير صرف التكييفات: مواسير تغذية PPR، ومواسير صرف بولي بروبلين KESSEL، وتوريد وتأسيس خلاط شاور دفن وقعدة دفن لكل حمام، وتأسيس مخارج خلاط الحوض وخلاط الشطاف، مع اختبار الضغط.',false,0,1,3],
['تأسيس التكييفات والشفاطات','تأسيس وحدات التكييف بمواسير نحاس معزولة وكابلات التوصيل، وتوريد وتركيب شفاطات سقف للمطبخ والحمامات شاملة مواسير الطرد.',false,0,2,3],
['أعمال العزل','عزل أسمنتي للحمامات والمطبخ على طبقتين مع رفع 30 سم على الحوائط، واختبار مياه لمدة 48 ساعة.',false,0,4,4,'أعمال العزل واختبار المياه'],
['تشطيب أعمال الصحي','تركيب الأطقم الصحية والخلاطات الدفن والإكسسوارات للحمامات، وتوريد الأطقم والخلاطات الخارجية بالاتفاق مع العميل.',false,2,15,16],
['أعمال المحارة','بؤج وأوتار وطرطشة عمومية ومحارة مستوية لحوائط الوحدة بالكامل، شاملة الخامات (رمل وأسمنت وأديبوند وشبك وكونفيس).',false,0,3,5],
['أعمال الجبس بورد','أسقف معلقة جبس بورد (كناوف) على قطاعات صاج 0.4 مم معتمدة، وبيت نور على الحوائط للإضاءة المخفية، مع التأسيس للماجنتك تراك وعمل بيت الستارة. جبس أخضر مقاوم للرطوبة في الحمامات، وجبس أحمر مقاوم للحريق في المطبخ.',false,0,5,6],
['الأرضيات','توريد وتركيب بورسلين 60×120 فرز أول للأرضيات شامل اللصق والترويب، مع وزرة من نفس الخامة.',false,1,8,11],
['بورسلين الحمامات والمطبخ','توريد وتركيب بورسلين أرضيات وحوائط الحمامات حتى السقف، وحوائط المطبخ بين الوحدات.',false,1,7,10],
['الدهانات','معجون GLC على 4 سكينة وصنفرة، ودهان بلاستيك (جوتن) 3 أوجه للحوائط والأسقف، والألوان حسب اختيار العميل.',false,2,13,17],
['الأبواب','توريد وتركيب أبواب HPL بتجليد حتى السقف، شاملة الحلق والكالون والمفصلات.',false,2,16,17,'الأبواب: باقي 50٪ والتركيب',[[1,50,10,15,'عربون الأبواب 50٪ (مقاسات وتصنيع)']]],
['الألوميتال','توريد وتركيب شبابيك ألوميتال.',false,1,11,12],
['زجاج السكريت','توريد وتركيب قطوعات شاور من الزجاج السكريت للحمامات، شاملة المفصلات والإكسسوارات والسيليكون.',false,2,17,17,'زجاج السكريت: باقي 50٪ والتركيب',[[1,50,11,16,'عربون السكريت 50٪ (مقاسات وتصنيع)']]],
['المرايات','توريد وتركيب مرايات للحمامات.',false,2,17,17],
['النظافة والتسليم','نظافة الوحدة ونقل المخلفات خارج الموقع طوال مدة التشطيب.',true,2,18,18,'النظافة النهائية والتسليم',[[0,50,1,6,'نقل المخلفات'],[1,30,7,12,'النظافة ونقل المخلفات']]]];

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
function pct(a,b,d){return b?(a/b*100).toFixed(d==null?1:d)+'٪':'—'}
function defPhases(){return PH_DEF.map(function(p){return {id:A.uid(),name:p[0],sub:p[1],from:p[2],to:p[3],accept:p[4]}})}
function defSup(){return SUP_DEF.map(function(s){return {id:A.uid(),ph:s[0],at:s[1],pct:s[2]}})}
function tplFor(title){return TPL.filter(function(t){return t[0]===String(title||'').trim()})[0]||null}
function applyPlan(r,t){r.phase=t?t[3]:0;r.wf=t?t[4]:'';r.wt=t?t[5]:'';r.mainLabel=t&&t[6]||'';
  r.parts=(t&&t[7]||[]).map(function(p){return {id:A.uid(),phase:p[0],pct:p[1],amount:'',wf:p[2],wt:p[3],label:p[4]}})}
function newItem(t){var r={id:A.uid(),type:'item',title:t?t[0]:'',spec:t?t[1]:'',std:t?!t[2]:true,qty:'',unit:'',price:'',total:'',priv:''};applyPlan(r,t);return r}
/* بيكمّل أي مقايسة قديمة بالحقول الجديدة من غير ما يغيّر شكلها */
function ensure(b){
  if(!Array.isArray(b.phases)||!b.phases.length){b.phases=defPhases();if(b.withSched==null)b.withSched=false}
  if(!Array.isArray(b.supPlan))b.supPlan=defSup();
  if(b.schNotes==null)b.schNotes=SCH_NOTES;if(b.execDur==null)b.execDur='';
  (b.rows||[]).forEach(function(r){if(r.type!=='item')return;if(r.phase==null)applyPlan(r,tplFor(r.title));if(!Array.isArray(r.parts))r.parts=[]});
  return b}
function blank(withTpl){var b={id:A.uid(),no:nextNo(),date:A.todayStr(),client:'',project:'',area:'',state:'',parts:'',supDur:'',sup:'',
  rows:[],payWorks:PAY_WORKS,paySup:PAY_SUP,notes:NOTES,withSched:true,execDur:EXEC_DUR,phases:defPhases(),supPlan:defSup(),schNotes:SCH_NOTES};
  if(withTpl)b.rows=TPL.map(newItem);
  return b}

/* ---------- حسابات البرنامج الزمني ---------- */
function clampPh(b,i){i=parseInt(i,10);if(isNaN(i)||i<0)i=0;return Math.min(i,b.phases.length-1)}
function phW(b,i){var p=b.phases[i];var f=parseInt(p.from,10)||1,t=parseInt(p.to,10)||f;return {f:f,t:Math.max(t,f)}}
/* كل بند بيتقسم لأجزاء: الأجزاء اللي في مراحل تانية (عربون مثلاً) والباقي في مرحلة البند */
function pieces(b){var out=[];
  (b.rows||[]).forEach(function(r,ri){if(r.type!=='item')return;var T=rowTotal(r),used=0;
    (r.parts||[]).forEach(function(p){var ph=clampPh(b,p.phase),w=phW(b,ph),a=A.num(p.amount)?A.num(p.amount):Math.round(T*A.num(p.pct)/100);used+=a;
      out.push({ph:ph,amt:a,wf:parseInt(p.wf,10)||w.f,wt:parseInt(p.wt,10)||parseInt(p.wf,10)||w.t,label:p.label||r.title||'',ri:ri})});
    var ph=clampPh(b,r.phase),w=phW(b,ph);
    out.push({ph:ph,amt:T-used,wf:parseInt(r.wf,10)||w.f,wt:parseInt(r.wt,10)||parseInt(r.wf,10)||w.t,label:r.mainLabel||r.title||'',ri:ri,main:true})});
  out.forEach(function(p){if(p.wt<p.wf)p.wt=p.wf});
  out.sort(function(a,b2){return a.ph-b2.ph||a.wf-b2.wf||a.ri-b2.ri});return out}
function supWeek(b,s){var i=clampPh(b,s.ph),w=phW(b,i);return s.at==='mid'?w.f+Math.floor((w.t-w.f)/2):w.t}
function supWhen(b,s){var i=clampPh(b,s.ph),p=b.phases[i],n=b.phases[i+1];
  if(s.at==='mid')return 'منتصف '+p.name;return n?'نهاية '+p.name+' وقبل بدء '+n.name:'بعد التسليم النهائي للوحدة'}
function plan(b){var t=totals(b),P=pieces(b);
  var ph=b.phases.map(function(p,i){var w=phW(b,i);return {p:p,i:i,f:w.f,t:w.t,works:0,sup:0,items:[],col:PH_COL[i%PH_COL.length]}});
  P.forEach(function(x){ph[x.ph].works+=x.amt;ph[x.ph].items.push(x)});
  var sups=b.supPlan.map(function(s){var a=t.sup*A.num(s.pct)/100;ph[clampPh(b,s.ph)].sup+=a;return {s:s,wk:supWeek(b,s),when:supWhen(b,s),amt:a,pct:A.num(s.pct)}});
  var ev={};function add(wk,when,isWorks,line){var e=ev[wk]||(ev[wk]={wk:wk,when:when,lines:[],amt:0});if(isWorks)e.when=when;e.lines.push(line);e.amt+=line[1]}
  sups.forEach(function(x){add(x.wk,x.when,false,['إشراف المكتب '+x.pct+'٪',x.amt])});
  ph.forEach(function(x,i){if(!x.works)return;add(i?x.f-1:0,i?'نهاية '+ph[i-1].p.name+' وقبل بدء '+x.p.name:'عند التعاقد وقبل بدء '+x.p.name,true,['قيمة أعمال '+x.p.name+' (مقدماً)',x.works])});
  var pays=Object.keys(ev).map(function(k){return ev[k]}).sort(function(a,b2){return a.wk-b2.wk});
  pays.forEach(function(e){e.lines.sort(function(a,b2){return a[0].indexOf('إشراف')===0?-1:1})});
  var supPct=b.supPlan.reduce(function(s,x){return s+A.num(x.pct)},0);
  var weeks=Math.max.apply(null,[1].concat(ph.map(function(x){return x.t}),P.map(function(x){return x.wt})));
  return {t:t,ph:ph,sups:sups,pays:pays,supPct:supPct,weeks:weeks,P:P}}

/* ---------- styles ---------- */
var css=''+
'.bq-row{background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}'+
'.bq-row.txt{border-style:dashed;background:var(--sunk)}'+
'.bq-rh{display:flex;align-items:center;gap:8px}'+
'.bq-rh .n{font-family:var(--display);font-weight:800;min-width:30px;height:30px;border-radius:8px;background:var(--brand);color:var(--brand-fg);display:grid;place-items:center;font-size:14px}'+
'.bq-rh .sp{flex:1}'+
'.bq-rh button,.bq-x{min-height:36px;min-width:36px;padding:0 8px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;font:inherit;font-size:13px}'+
'.bq-q{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px}'+
'.bq-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'+
'.bq-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'+
'.bq-row label.l,.bq-l{font-size:12px;font-weight:700;color:var(--muted);display:block;margin-bottom:2px}'+
'.bq-tot{font-family:var(--display);font-weight:800;font-size:17px;color:var(--brand)}'+
'.bq-chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.bq-chk input{width:20px;height:20px;min-height:0}'+
'.bq-det{border-top:1px dashed var(--line);padding-top:6px}.bq-det summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--brand);padding:4px 0}'+
'.bq-det[open] summary{margin-bottom:6px}'+
'.bq-part{border:1.5px dashed var(--line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;margin-top:6px;background:var(--sunk)}'+
'.bq-ph{border:1.5px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;border-right:6px solid var(--pc)}'+
'.bq-warn{color:#B3261E;font-size:13px;font-weight:700;margin:0}'+
'.bq-sum{position:sticky;bottom:0;z-index:1;background:var(--brand);color:var(--brand-fg);border-radius:14px;padding:10px 14px;display:flex;justify-content:space-between;gap:10px;font-family:var(--display);font-weight:800;box-shadow:0 -6px 16px rgba(0,0,0,.12)}'+
'.bq-sum small{display:block;font-size:11px;opacity:.85;font-weight:600}'+
/* print document */
'#bqDoc{position:fixed;inset:0;z-index:50;background:#e9e4db;overflow:auto;-webkit-overflow-scrolling:touch}'+
'#bqDoc .bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:#5A3A22}'+
'#bqDoc .bar .btn{min-height:42px}'+
'.bqp{background:#fff;color:#231B15;width:210mm;max-width:none;margin:14px auto;padding:13mm 12mm 15mm;font-family:"IBM Plex Sans Arabic",sans-serif;font-size:10.2pt;line-height:1.6;box-shadow:0 4px 20px rgba(0,0,0,.15);transform-origin:top right;direction:rtl}'+
'.bqp h1,.bqp h2,.bqp h3{font-family:Cairo,sans-serif;margin:0}'+
'.bqp .head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid #5A3A22}'+
'.bqp .brand{display:flex;align-items:center;gap:12px}.bqp .brand img{width:76px;height:76px;border-radius:8px;object-fit:cover}'+
'.bqp .brand .t{display:flex;flex-direction:column;gap:1px;font-size:9.5pt;color:#6B5E52}.bqp .brand strong{font-family:Cairo,sans-serif;font-size:16pt;color:#231B15}'+
'.bqp .doc{text-align:left;display:flex;flex-direction:column;gap:2px;font-size:9.5pt}.bqp .doc h1{font-size:20pt;color:#5A3A22}'+
'.bqp .info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 24px;background:#F5F0E8;border-radius:8px;padding:10px 14px;margin:14px 0;font-size:10pt}'+
'.bqp table{width:100%;border-collapse:collapse}.bqp thead{display:table-header-group}'+
'.bqp thead th{background:#5A3A22;color:#FFF8EE;font-family:Cairo,sans-serif;font-weight:700;padding:7px 8px;text-align:right;font-size:10pt}'+
'.bqp td{padding:8px;border-bottom:1px solid #DDD3C4;vertical-align:top}.bqp .boq tbody tr:nth-child(even) td{background:#FBF8F3}.bqp tr{break-inside:avoid}'+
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
/* schedule annex */
'.bqp.sch{font-size:9.8pt;line-height:1.5}.bqp.sch .doc h1{font-size:17pt}'+
'.bqp.sch .info{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 18px;font-size:9.6pt;margin:12px 0}'+
'.bqp.sch h2{font-size:12pt;color:#5A3A22;margin:12px 0 5px;display:flex;align-items:center;gap:8px;break-after:avoid}'+
'.bqp.sch h2 .k{background:#5A3A22;color:#FFF8EE;border-radius:5px;padding:0 7px;font-size:10pt}'+
'.bqp.sch thead th{padding:5px 6px;font-size:9.4pt}.bqp.sch td{padding:3px 6px;vertical-align:middle}'+
'.bqp.sch td.c,.bqp.sch th.c{text-align:center}.bqp.sch .num{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap}.bqp.sch td.num{font-weight:600;font-size:9.8pt}'+
'.bqp.sch tr.ph td{font-family:Cairo,sans-serif;font-weight:800;color:#FFF8EE;font-size:10pt;padding:5px 6px}'+
'.bqp.sch tr.sub td{font-weight:700;background:#F5F0E8}'+
'.bqp.sch tr.grand td{background:#5A3A22;color:#FFF8EE;font-family:Cairo,sans-serif;font-weight:800;font-size:11pt;border:0}'+
'.bqp .cards{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px;break-inside:avoid}'+
'.bqp .pcard{border:1.5px solid #C9B79F;border-radius:8px;overflow:hidden}'+
'.bqp .pcard .top{color:#FFF8EE;font-family:Cairo,sans-serif;font-weight:800;padding:6px 10px;font-size:10.5pt}'+
'.bqp .pcard .top small{display:block;font-family:"IBM Plex Sans Arabic",sans-serif;font-weight:500;font-size:8.6pt;opacity:.9}'+
'.bqp .pcard dl{margin:0;padding:6px 10px;display:grid;grid-template-columns:1fr auto;gap:2px 8px;font-size:9.2pt}'+
'.bqp .pcard dt{color:#6B5E52}.bqp .pcard dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums;text-align:left}.bqp .pcard dd.big{font-family:Cairo,sans-serif;font-size:11pt;color:#5A3A22}'+
'.bqp .gantt{table-layout:fixed;font-size:8.4pt}.bqp .gantt th{padding:3px 0;text-align:center;font-size:8.2pt}'+
'.bqp .gantt th.it{text-align:right;padding-right:6px;width:165px}.bqp .gantt tr.top th{border-left:2px solid #fff}'+
'.bqp .gantt td{padding:0;height:15px;border-bottom:1px solid #EEE6DA;border-left:1px solid #F3EDE4}'+
'.bqp .gantt td.it{padding:1px 6px;line-height:1.25;font-size:8.2pt}'+
'.bqp .gantt td.on{position:relative}.bqp .gantt td.on::after{content:"";position:absolute;inset:3px 0;background:var(--c)}'+
'.bqp .gantt td.on.s::after{border-top-right-radius:4px;border-bottom-right-radius:4px;right:1px}.bqp .gantt td.on.e::after{border-top-left-radius:4px;border-bottom-left-radius:4px;left:1px}'+
'.bqp .gantt td.pay{position:relative}.bqp .gantt td.pay::before{content:"";position:absolute;top:50%;left:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;background:#B8860B;transform:rotate(45deg)}'+
'.bqp .gantt tr.ph td{padding:3px 6px;font-size:9pt}'+
'.bqp .legend{display:flex;gap:16px;font-size:8.6pt;color:#6B5E52;margin-top:5px;align-items:center}'+
'.bqp .legend i{display:inline-block;width:9px;height:9px;background:#B8860B;transform:rotate(45deg);margin-left:6px;vertical-align:middle}'+
'.bqp .accept{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px;break-inside:avoid}'+
'.bqp .accept>div{border:1px solid #DDD3C4;border-radius:8px;padding:7px 10px;font-size:9pt}.bqp .accept h3{font-size:10pt;margin-bottom:3px}.bqp .accept ul{margin:0;padding-right:16px}'+
'.bqp .pbar{height:7px;background:#EEE6DA;border-radius:4px;overflow:hidden;min-width:60px}.bqp .pbar span{display:block;height:100%}'+
'.bqp.sch .terms{display:block;margin-top:12px}'+
'.bqp .brk{break-before:page}.bqp .avoid{break-inside:avoid}'+
'@media print{@page{size:A4;margin:12mm 11mm 14mm}html,body{background:#fff!important}body>*:not(#bqDoc){display:none!important}'+
'#bqDoc{position:static;overflow:visible;background:#fff}#bqDoc .bar{display:none}.bqp{margin:0;padding:0;box-shadow:none;transform:none!important;width:auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'.bqp.sch{break-before:page}}';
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
        field('b-client','العميل',inp('b-client','مثلاً: أ/ محمد أحمد')),field('b-project','المشروع',inp('b-project','مثلاً: شقة – التجمع الخامس')),
        field('b-area','المساحة',inp('b-area','مثلاً: 140 م² داخلي + 50 م² جاردن')),field('b-state','حالة الوحدة',inp('b-state','مثلاً: طوب أحمر بدون محارة')),
        field('b-parts','المكونات',inp('b-parts','مثلاً: ريسبشن، 2 غرفة، 3 حمامات، مطبخ')),field('b-supDur','مدة الإشراف',inp('b-supDur','مثلاً: 6 أشهر')))),
    el('div',{class:'ins-sec'},el('h3',null,'البنود'),
      el('p',{class:'hint',style:'margin:0'},'كل بند تحته "المرحلة والبرنامج الزمني": المرحلة اللي يتدفع فيها، والأسابيع، والعربون لو في جزء يتدفع بدري.'),
      el('div',{id:'b-rows',style:'display:flex;flex-direction:column;gap:10px'}),
      el('div',{class:'actions'},el('button',{type:'button',class:'btn primary',id:'b-addItem'},'+ بند'),el('button',{type:'button',class:'btn',id:'b-addTxt'},'+ كلام / عنوان'))),
    el('div',{class:'ins-sec'},el('h3',null,'الإشراف'),
      el('div',{class:'grid'},field('b-sup','إشراف المكتب (ج.م)',inp('b-sup','مثلاً: 130000','number','numeric'))),
      el('span',{class:'bq-l',style:'margin-top:6px'},'تقسيم دفعات الإشراف'),
      el('div',{id:'b-supPlan',style:'display:flex;flex-direction:column;gap:8px'}),
      el('div',{class:'actions'},el('button',{type:'button',class:'btn',id:'b-addSup'},'+ دفعة إشراف'))),
    el('div',{class:'ins-sec'},el('h3',null,'المراحل والبرنامج الزمني'),
      el('label',{class:'bq-chk',style:'font-size:14px;color:var(--fg);font-weight:700'},el('input',{type:'checkbox',id:'b-withSched'}),'طلّع البرنامج الزمني وجدول الدفعات مع المقايسة'),
      el('div',{id:'b-schWrap',style:'display:flex;flex-direction:column;gap:8px'},
        field('b-execDur','مدة التنفيذ (بتظهر في الجدول)',inp('b-execDur','مثلاً: 3 مراحل، من 4 إلى 6 أسابيع لكل مرحلة')),
        el('div',{id:'b-phases',style:'display:flex;flex-direction:column;gap:8px'}),
        el('div',{class:'actions'},el('button',{type:'button',class:'btn',id:'b-addPh'},'+ مرحلة')),
        field('b-schNotes','ملاحظات الجدول (كل سطر نقطة)',el('textarea',{id:'b-schNotes',rows:5})))),
    el('div',{class:'ins-sec'},el('h3',null,'الشروط والملاحظات'),el('p',{class:'hint',style:'margin:0'},'كل سطر بيطلع نقطة لوحده في المقايسة.'),
      field('b-payWorks','شروط الدفع – قيمة الأعمال',el('textarea',{id:'b-payWorks',rows:4})),
      field('b-paySup','شروط الدفع – إشراف المكتب',el('textarea',{id:'b-paySup',rows:3})),
      field('b-notes','ملاحظات',el('textarea',{id:'b-notes',rows:6}))),
    el('div',{id:'b-warn'}),
    el('div',{class:'bq-sum',id:'b-sum'}),
    el('div',{class:'actions'},el('button',{type:'button',class:'btn primary big',id:'b-save',style:'flex:1'},'حفظ'),el('button',{type:'button',class:'btn big',id:'b-preview'},'شوف المقايسة')),
    el('div',{id:'b-delWrap'})));
document.body.appendChild(sheet);

/* ---------- editor ---------- */
var draft=null,isNew=false;
function clone(o){return JSON.parse(JSON.stringify(o))}
var HF=['no','date','client','project','area','state','parts','supDur','sup','payWorks','paySup','notes','execDur','schNotes'];
function open(b,fresh){draft=ensure(b);isNew=!!fresh;
  HF.forEach(function(k){var e=$('b-'+k);e.value=draft[k]==null?'':draft[k];e.oninput=function(){draft[k]=e.value;sum()}});
  var ws=$('b-withSched');ws.checked=!!draft.withSched;ws.onchange=function(){draft.withSched=ws.checked;$('b-schWrap').hidden=!ws.checked;sum()};$('b-schWrap').hidden=!draft.withSched;
  $('boqTitle').textContent=isNew?'مقايسة جديدة':'مقايسة '+(draft.client||draft.no);
  var dw=$('b-delWrap');dw.innerHTML='';if(!isNew)dw.appendChild(delBtn());
  drawPhases();drawSup();drawRows();sum();A.openSheet('boqSheet')}
function delBtn(){var w=el('div',{class:'actions'});function idle(){w.innerHTML='';w.appendChild(el('button',{type:'button',class:'btn',style:'color:var(--muted)',onclick:ask},'امسح المقايسة دي'))}
  function ask(){w.innerHTML='';w.appendChild(el('div',{class:'confirm'},'متأكد؟',el('button',{type:'button',class:'btn danger',onclick:function(){data.boqs=data.boqs.filter(function(x){return x.id!==draft.id});A.save();A.closeSheet('boqSheet');render()}},'أيوه، امسح'),el('button',{type:'button',class:'btn',onclick:idle},'لأ')))}
  idle();return w}
function sum(){var t=totals(draft);$('b-sum').innerHTML='';
  $('b-sum').appendChild(el('div',null,el('small',null,'إجمالي الأعمال'),money(t.works)));
  $('b-sum').appendChild(el('div',null,el('small',null,'الإشراف'),money(t.sup)));
  $('b-sum').appendChild(el('div',null,el('small',null,'الإجمالي النهائي'),money(t.grand)+' ج.م'));
  var w=$('b-warn');w.innerHTML='';if(!draft.withSched)return;var p=plan(draft),msgs=[];
  if(t.sup&&Math.abs(p.supPct-100)>0.01)msgs.push('نسب دفعات الإشراف مجموعها '+p.supPct+'٪ ولازم تبقى 100٪.');
  p.P.forEach(function(x){if(x.main&&x.amt<0)msgs.push('العربون في بند "'+(draft.rows[x.ri].title||'')+'" أكبر من قيمة البند.')});
  msgs.forEach(function(m){w.appendChild(el('p',{class:'bq-warn'},'⚠️ '+m))})}
function phSelect(val,onch){var s=el('select',null,draft.phases.map(function(p,i){return el('option',{value:String(i)},p.name||('المرحلة '+(ORD[i]||i+1)))}));s.value=String(clampPh(draft,val));s.onchange=function(){onch(+s.value)};return s}
function numIn(v,ph,onch){var e=el('input',{type:'number',min:'0',step:'any',inputmode:'decimal',placeholder:ph||'—'});e.value=v==null?'':v;e.oninput=function(){onch(e.value)};return e}
function txtIn(v,ph,onch){var e=el('input',{type:'text',placeholder:ph||''});e.value=v==null?'':v;e.oninput=function(){onch(e.value)};return e}
function lab(t,c){return el('div',null,el('span',{class:'bq-l'},t),c)}
function drawPhases(){var box=$('b-phases');box.innerHTML='';
  draft.phases.forEach(function(p,i){
    var acc=el('textarea',{rows:3,placeholder:'إيه اللي بيتاستلم في آخر المرحلة (كل سطر نقطة)'});acc.value=p.accept||'';acc.oninput=function(){p.accept=acc.value};
    var del=draft.phases.length>1?el('button',{type:'button',class:'bq-x',style:'color:var(--muted)',onclick:function(){
      draft.phases.splice(i,1);draft.rows.forEach(function(r){if(r.type!=='item')return;if(+r.phase>=i&&+r.phase>0)r.phase=+r.phase-1;r.parts.forEach(function(x){if(+x.phase>=i&&+x.phase>0)x.phase=+x.phase-1})});
      draft.supPlan.forEach(function(s){if(+s.ph>=i&&+s.ph>0)s.ph=+s.ph-1});drawPhases();drawSup();drawRows();sum()}},'مسح المرحلة'):null;
    box.appendChild(el('div',{class:'bq-ph',style:'--pc:'+PH_COL[i%PH_COL.length]},
      el('div',{class:'bq-g2'},lab('اسم المرحلة',txtIn(p.name,'المرحلة الأولى',function(v){p.name=v;drawRowsSoon();drawSupSoon()})),lab('وصفها',txtIn(p.sub,'مثلاً: التأسيس والأسقف',function(v){p.sub=v}))),
      el('div',{class:'bq-g2'},lab('من أسبوع',numIn(p.from,'1',function(v){p.from=v;sum()})),lab('لأسبوع',numIn(p.to,'6',function(v){p.to=v;sum()}))),
      lab('شروط استلام المرحلة',acc),del))})}
var tmr=null;function drawRowsSoon(){clearTimeout(tmr);tmr=setTimeout(function(){drawRows()},600)}
var tmr2=null;function drawSupSoon(){clearTimeout(tmr2);tmr2=setTimeout(function(){drawSup()},600)}
$('b-addPh').addEventListener('click',function(){var n=draft.phases.length,last=draft.phases[n-1],t=last?(parseInt(last.to,10)||0):0;
  draft.phases.push({id:A.uid(),name:'المرحلة '+(ORD[n]||n+1),sub:'',from:t+1,to:t+6,accept:''});drawPhases();drawSup();drawRows();sum()});
function drawSup(){var box=$('b-supPlan');box.innerHTML='';
  draft.supPlan.forEach(function(s,i){
    var at=el('select',null,el('option',{value:'mid'},'منتصفها'),el('option',{value:'end'},'نهايتها'));at.value=s.at==='mid'?'mid':'end';at.onchange=function(){s.at=at.value;sum()};
    box.appendChild(el('div',{class:'bq-part',style:'margin:0'},lab('المرحلة',phSelect(s.ph,function(v){s.ph=v;sum()})),el('div',{class:'bq-g2'},lab('إمتى',at),lab('النسبة ٪',numIn(s.pct,'20',function(v){s.pct=v;sum()}))),
      el('button',{type:'button',class:'bq-x',style:'color:var(--muted);align-self:flex-start',onclick:function(){draft.supPlan.splice(i,1);drawSup();sum()}},'مسح')))});
  box.appendChild(el('p',{class:'hint',style:'margin:0'},'آخر دفعة في "نهاية" آخر مرحلة = بعد التسليم النهائي.'))}
$('b-addSup').addEventListener('click',function(){draft.supPlan.push({id:A.uid(),ph:draft.phases.length-1,at:'end',pct:''});drawSup();sum()});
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
    /* المرحلة والبرنامج الزمني */
    var sm=el('summary');
    function smTxt(){var p=draft.phases[clampPh(draft,r.phase)];sm.textContent='المرحلة والبرنامج الزمني: '+(p?p.name:'')+(r.wf?' · أسبوع '+r.wf+(r.wt&&r.wt!=r.wf?'–'+r.wt:''):'')+(r.parts.length?' · مقسوم على '+(r.parts.length+1)+' أجزاء':'')}
    var partsBox=el('div');
    function drawParts(){partsBox.innerHTML='';r.parts.forEach(function(p,j){
      partsBox.appendChild(el('div',{class:'bq-part'},
        lab('اسمه في الجدول',txtIn(p.label,'مثلاً: عربون الأبواب 50٪ (مقاسات وتصنيع)',function(v){p.label=v})),
        lab('يتدفع في',phSelect(p.phase,function(v){p.phase=v;sum()})),
        el('div',{class:'bq-g2'},lab('النسبة ٪',numIn(p.pct,'50',function(v){p.pct=v;sum()})),lab('أو المبلغ',numIn(p.amount,'—',function(v){p.amount=v;sum()}))),
        el('div',{class:'bq-g3'},lab('من أسبوع',numIn(p.wf,'',function(v){p.wf=v})),lab('لأسبوع',numIn(p.wt,'',function(v){p.wt=v})),
          el('button',{type:'button',class:'bq-x',style:'color:var(--muted);align-self:end',onclick:function(){r.parts.splice(j,1);drawParts();smTxt();sum()}},'مسح الجزء'))))})}
    drawParts();smTxt();
    var det=el('details',{class:'bq-det'},sm,
      lab('المرحلة',phSelect(r.phase,function(v){r.phase=v;smTxt();sum()})),
      el('div',{class:'bq-g2'},lab('من أسبوع',numIn(r.wf,'',function(v){r.wf=v;smTxt()})),lab('لأسبوع',numIn(r.wt,'',function(v){r.wt=v;smTxt()}))),
      lab('اسمه في الجدول (اختياري)',txtIn(r.mainLabel,'لو فاضي بيتكتب اسم البند',function(v){r.mainLabel=v})),
      el('p',{class:'hint',style:'margin:4px 0 0'},'لو جزء من البند هيتدفع في مرحلة تانية (عربون مثلاً)، زوّده هنا. الباقي بيفضل في مرحلة البند.'),
      partsBox,
      el('button',{type:'button',class:'btn',style:'margin-top:6px',onclick:function(){r.parts.push({id:A.uid(),phase:Math.max(0,clampPh(draft,r.phase)-1),pct:50,amount:'',wf:'',wt:'',label:''});drawParts();smTxt();sum()}},'+ جزء في مرحلة تانية'));
    box.appendChild(el('div',{class:'bq-row'},el('div',{class:'bq-rh'},el('span',{class:'n'},n),el('span',{class:'sp'},tot),ctl),
      title,spec,
      el('div',{class:'bq-q'},el('div',null,el('label',{class:'l'},'الكمية'),qty),el('div',null,el('label',{class:'l'},'الوحدة'),unit),el('div',null,el('label',{class:'l'},'سعر الوحدة'),price)),
      el('div',null,el('label',{class:'l'},'الإجمالي (مقطوعية) — بيتحسب لوحده لو كتبت الكمية والسعر'),totIn),
      el('label',{class:'bq-chk'},std,'اكتب تحت البند: "والأعمال شاملة المصنعيات والخامات…"'),
      priv,det));
    upd()})}
$('b-addItem').addEventListener('click',function(){var r=newItem(null);r.phase=draft.phases.length-1;draft.rows.push(r);drawRows();
  var t=$('b-rows').querySelectorAll('.bq-row:not(.txt)');var last=t[t.length-1];var f=last&&last.querySelector('input[type=text]');f&&f.focus()});
$('b-addTxt').addEventListener('click',function(){draft.rows.push({id:A.uid(),type:'text',text:''});drawRows();var t=$('b-rows').querySelectorAll('.txt textarea');t[t.length-1].focus()});
$('boqCancel').addEventListener('click',function(){A.closeSheet('boqSheet')});
function commit(){draft.updatedAt=new Date().toISOString();
  if(isNew){draft.createdAt=draft.updatedAt;data.boqs.push(draft);isNew=false}else{var i=data.boqs.map(function(b){return b.id}).indexOf(draft.id);data.boqs[i]=draft}
  A.save();var dw=$('b-delWrap');dw.innerHTML='';dw.appendChild(delBtn())}
$('b-save').addEventListener('click',function(){commit();A.closeSheet('boqSheet');render()});
$('b-preview').addEventListener('click',function(){commit();doc(draft)});

/* ---------- document (print / PDF) ---------- */
function head(title,b,annex){return el('div',{class:'head'},el('div',{class:'brand'},el('img',{src:'logo.webp',alt:'2B'}),el('div',{class:'t'},el('strong',null,'2B للتشطيبات'),el('span',null,'تشطيبات وتصميم داخلي · م/ إبراهيم خالد برج'),el('span',{dir:'ltr',style:'text-align:right'},'010 6767 7470 · 015 0889 8345'))),
  el('div',{class:'doc'},el('h1',null,title),b.no?el('span',null,(annex?'ملحق العرض رقم: ':'رقم العرض: ')+b.no):null,b.date?el('span',null,'التاريخ: ',el('bdi',{dir:'ltr'},dmy(b.date))):null))}
function ul(t){return el('ul',null,lines(t).map(function(l){return el('li',null,l)}))}
function signs(){return [el('div',{class:'sign'},el('div',null,'عن 2B للتشطيبات',el('span')),el('div',null,'توقيع العميل بالموافقة',el('span'))),
  el('p',{class:'foot'},'2B.. Your Home To Be · بيتك كما يجب أن يكون')]}
function boqPage(b){var t=totals(b),n=0;
  var tb=el('tbody');(b.rows||[]).forEach(function(r){
    if(r.type==='text'){if(lines(r.text).length)tb.appendChild(el('tr',null,el('td',{class:'tx',colspan:'3'},r.text)));return}
    n++;var q=A.num(r.qty),p=A.num(r.price);
    tb.appendChild(el('tr',null,el('td',{class:'n'},n),el('td',null,el('div',{class:'it'},r.title||''),r.spec?el('div',{class:'spx'},r.spec):null,
      (q&&p)?el('div',{class:'qline'},(money(q)+' '+(r.unit||'')).trim()+' × '+money(p)+' ج.م'):null,r.std!==false?el('div',{class:'std'},STD):null),
      el('td',{class:'num'},money(rowTotal(r)))))});
  var info=[['العميل',b.client],['المشروع',b.project],['المساحة',b.area],['حالة الوحدة',b.state],['المكونات',b.parts],['مدة الإشراف',b.supDur]].filter(function(x){return x[1]});
  return el('div',{class:'bqp'},head('مقايسة وعرض سعر',b),
    info.length?el('div',{class:'info'},info.map(function(x){return el('div',null,el('b',null,x[0]+':'),' '+x[1])})):null,
    el('table',{class:'boq'},el('thead',null,el('tr',null,el('th',{style:'width:30px;text-align:center'},'م'),el('th',null,'البند والمواصفات'),el('th',{class:'num'},'الإجمالي (ج.م)'))),tb),
    el('div',{class:'sum'},el('div',{class:'totbox'},el('div',null,el('span',null,'إجمالي الأعمال'),el('span',null,money(t.works)+' ج.م')),
      t.sup?el('div',null,el('span',null,'إشراف المكتب'+(b.supDur?' خلال '+b.supDur:'')),el('span',null,money(t.sup)+' ج.م')):null,
      el('div',{class:'grand'},el('span',null,'الإجمالي النهائي'),el('span',null,money(t.grand)+' ج.م')))),
    el('p',{class:'words'},'فقط '+words(t.grand)+' جنيه مصري لا غير'),
    el('div',{class:'terms'},el('div',null,
        lines(b.payWorks).length?[el('h3',null,'شروط الدفع – قيمة الأعمال'),ul(b.payWorks)]:null,
        (t.sup&&lines(b.paySup).length)?[el('h3',{style:'margin-top:8px'},'شروط الدفع – إشراف المكتب ('+money(t.sup)+' ج.م)'),ul(b.paySup)]:null),
      el('div',null,lines(b.notes).length?[el('h3',null,'ملاحظات'),ul(b.notes)]:null)),
    signs())}
function schPage(b){var P=plan(b),t=P.t,W=P.weeks,N=P.ph.length;
  function h2(k,txt,cls){return el('h2',cls?{class:cls}:null,el('span',{class:'k'},String(k)),txt)}
  /* 1 cards */
  var cards=el('div',{class:'cards',style:'--n:'+N},P.ph.map(function(x){
    var dl=el('dl');[['المدة','الأسابيع '+x.f+' – '+x.t],['قيمة الأعمال',money(x.works)],['نسبتها من الأعمال',pct(x.works,t.works)],['إشراف المكتب',money(x.sup)],['إجمالي المرحلة',money(x.works+x.sup),'big']]
      .forEach(function(a){dl.appendChild(el('dt',null,a[0]));dl.appendChild(el('dd',a[2]?{class:a[2]}:null,a[1]))});
    return el('div',{class:'pcard'},el('div',{class:'top',style:'background:'+x.col},x.p.name,el('small',null,x.p.sub||'')),dl)}));
  /* 2 gantt */
  var payWk={};P.pays.forEach(function(e){if(e.wk>0)payWk[e.wk]=1});
  var trTop=el('tr',{class:'top'},el('th',{class:'it'},''));P.ph.forEach(function(x,i){var from=i?P.ph[i-1].t+1:1,to=i===N-1?W:x.t;if(to>=from)trTop.appendChild(el('th',{colspan:String(to-from+1),style:'background:'+x.col},x.p.name))});
  var trW=el('tr',null,el('th',{class:'it'},'البند / الأسبوع'));for(var w=1;w<=W;w++)trW.appendChild(el('th',null,String(w)));
  var gb=el('tbody');P.ph.forEach(function(x){gb.appendChild(el('tr',{class:'ph'},el('td',{colspan:String(W+1),style:'background:'+x.col},x.p.name+(x.p.sub?': '+x.p.sub:''))));
    x.items.forEach(function(it){var tr=el('tr',null,el('td',{class:'it'},it.label));
      for(var w=1;w<=W;w++){var on=w>=it.wf&&w<=it.wt,td=el('td',on?{class:'on'+(w===it.wf?' s':'')+(w===it.wt?' e':'')}:null);if(on)td.style.setProperty('--c',x.col);tr.appendChild(td)}
      gb.appendChild(tr)})});
  var pr=el('tr',null,el('td',{class:'it',style:'font-weight:700;color:#8A6508'},'الدفعات'));for(var w2=1;w2<=W;w2++)pr.appendChild(el('td',payWk[w2]?{class:'pay'}:null));gb.appendChild(pr);
  var gantt=el('table',{class:'gantt'},el('thead',null,trTop,trW),gb);
  /* 3 items */
  var ib=el('tbody');P.ph.forEach(function(x){ib.appendChild(el('tr',{class:'ph'},el('td',{colspan:'6',style:'background:'+x.col},x.p.name+(x.p.sub?': '+x.p.sub:'')+'  ·  الأسابيع '+x.f+' – '+x.t)));
    var mx=Math.max.apply(null,[1].concat(P.P.map(function(p){return p.amt})));
    x.items.forEach(function(it,i){ib.appendChild(el('tr',null,el('td',{class:'c'},String(i+1)),el('td',null,it.label),el('td',{class:'c'},it.wf===it.wt?String(it.wf):it.wf+' – '+it.wt),
      el('td',{class:'num'},money(it.amt)),el('td',{class:'num'},pct(it.amt,t.works)),el('td',null,el('div',{class:'pbar'},el('span',{style:'width:'+Math.max(0,it.amt/mx*100)+'%;background:'+x.col})))))});
    ib.appendChild(el('tr',{class:'sub'},el('td'),el('td',null,'إجمالي '+x.p.name),el('td'),el('td',{class:'num'},money(x.works)),el('td',{class:'num'},pct(x.works,t.works)),el('td')))});
  ib.appendChild(el('tr',{class:'grand'},el('td'),el('td',null,'إجمالي الأعمال'),el('td'),el('td',{class:'num'},money(t.works)),el('td',{class:'num'},'100٪'),el('td')));
  var items=el('table',null,el('thead',null,el('tr',null,el('th',{class:'c',style:'width:28px'},'م'),el('th',null,'البند'),el('th',{class:'c',style:'width:80px'},'الأسابيع'),el('th',{class:'num',style:'width:90px'},'القيمة (ج.م)'),el('th',{class:'num',style:'width:66px'},'من الأعمال'),el('th',{style:'width:80px'}))),ib);
  /* 4 acceptance */
  var acc=P.ph.filter(function(x){return lines(x.p.accept).length});
  var accept=acc.length?el('div',{class:'accept',style:'--n:'+acc.length},acc.map(function(x){return el('div',null,el('h3',{style:'color:'+x.col},x.p.name),ul(x.p.accept))})):null;
  /* 5 payments */
  var pb=el('tbody'),cum=0;P.pays.forEach(function(e,i){cum+=e.amt;
    var d=el('td');e.lines.forEach(function(l,j){d.appendChild(el('div',null,(j?'+ ':'')+l[0]+(e.lines.length>1?'  ('+money(l[1])+')':'')))});
    pb.appendChild(el('tr',null,el('td',{class:'c'},String(i+1)),el('td',{style:'font-weight:700'},e.when),el('td',{class:'c'},String(e.wk)),d,
      el('td',{class:'num'},money(e.amt)),el('td',{class:'num'},pct(e.amt,t.grand)),el('td',{class:'num'},money(cum)+' ('+pct(cum,t.grand,0)+')')))});
  pb.appendChild(el('tr',{class:'grand'},el('td'),el('td',{colspan:'3'},'إجمالي الدفعات'),el('td',{class:'num'},money(cum)),el('td',{class:'num'},pct(cum,t.grand,0)),el('td')));
  var pays=el('table',null,el('thead',null,el('tr',null,el('th',{class:'c',style:'width:28px'},'م'),el('th',{style:'width:165px'},'موعد الدفعة'),el('th',{class:'c',style:'width:54px'},'الأسبوع'),el('th',null,'البيان'),el('th',{class:'num',style:'width:86px'},'المبلغ (ج.م)'),el('th',{class:'num',style:'width:52px'},'النسبة'),el('th',{class:'num',style:'width:96px'},'المدفوع تراكمياً'))),pb);
  /* 6 supervision */
  var sb=el('tbody');P.sups.slice().sort(function(a,b2){return a.wk-b2.wk}).forEach(function(x,i){sb.appendChild(el('tr',null,el('td',{class:'c'},String(i+1)),el('td',null,x.when+' (الأسبوع '+x.wk+')'),el('td',{class:'num'},x.pct+'٪'),el('td',{class:'num'},money(x.amt))))});
  sb.appendChild(el('tr',{class:'grand'},el('td'),el('td',null,'إجمالي أتعاب الإشراف'),el('td',{class:'num'},P.supPct+'٪'),el('td',{class:'num'},money(P.sups.reduce(function(s,x){return s+x.amt},0)))));
  var sup=t.sup&&P.sups.length?el('table',{class:'avoid'},el('thead',null,el('tr',null,el('th',{class:'c',style:'width:28px'},'م'),el('th',null,'الموعد'),el('th',{class:'num',style:'width:70px'},'النسبة'),el('th',{class:'num',style:'width:110px'},'المبلغ (ج.م)'))),sb):null;
  var notes=lines(b.schNotes);if(b.no)notes.push('هذا الجدول ملحق بالمقايسة وعرض السعر رقم '+b.no+'، وتسري عليه نفس الشروط والملاحظات الواردة بها.');
  var k=0;
  return el('div',{class:'bqp sch'},head('البرنامج الزمني وجدول الدفعات',b,true),
    el('div',{class:'info'},el('div',null,el('b',null,'العميل:'),' '+(b.client||'')),el('div',null,el('b',null,'المشروع:'),' '+(b.project||'')),
      el('div',null,el('b',null,'مدة التنفيذ:'),' '+(b.execDur||(N+' مراحل، '+W+' أسبوع تقريباً'))),
      el('div',null,el('b',null,'إجمالي الأعمال:'),' '+money(t.works)+' ج.م'),el('div',null,el('b',null,'إشراف المكتب:'),' '+money(t.sup)+' ج.م'),el('div',null,el('b',null,'إجمالي التعاقد:'),' '+money(t.grand)+' ج.م')),
    h2(++k,'ملخص المراحل'),cards,
    h2(++k,'البرنامج الزمني للتنفيذ (بالأسبوع)'),gantt,
    el('div',{class:'legend'},el('span',null,el('i'),'موعد دفعة'),el('span',null,'المدد تقريبية وقد تقل حسب سير العمل وسرعة اعتماد الخامات من العميل.')),
    h2(++k,'بنود الأعمال في كل مرحلة ونسبتها','brk'),items,
    accept?[h2(++k,'شروط استلام كل مرحلة'),accept]:null,
    h2(++k,'جدول الدفعات','brk'),pays,el('p',{class:'words'},'فقط '+words(t.grand)+' جنيه مصري لا غير'),
    sup?[h2(++k,'تقسيم أتعاب إشراف المكتب'),sup]:null,
    notes.length?el('div',{class:'terms'},el('h3',null,'ملاحظات'),ul(notes.join('\n'))):null,
    signs())}
function doc(b){var old=$('bqDoc');if(old)old.remove();ensure(b);
  var pages=[boqPage(b)];if(b.withSched&&b.phases.length)pages.push(schPage(b));
  var wrap=el('div',{id:'bqDoc',role:'dialog','aria-modal':'true','aria-label':'المقايسة'},
    el('div',{class:'bar'},el('button',{type:'button',class:'btn',onclick:function(){wrap.remove();document.body.style.overflow=$('boqSheet').hidden?'':'hidden'}},'‹ رجوع'),
      el('button',{type:'button',class:'btn primary',style:'background:#FFF8EE;color:#5A3A22;border-color:#FFF8EE',onclick:function(){window.print()}},'🖨️ PDF / طباعة')),pages);
  document.body.appendChild(wrap);document.body.style.overflow='hidden';
  function fit(){pages.forEach(function(page){var w=wrap.clientWidth-16,pw=page.offsetWidth;if(pw>w){var k=w/pw;page.style.transform='scale('+k+')';page.style.marginBottom=(-(1-k)*page.offsetHeight+14)+'px';page.style.marginRight='8px'}})}
  requestAnimationFrame(fit)}

/* ---------- list ---------- */
function card(b){var t=totals(b),items=(b.rows||[]).filter(function(r){return r.type==='item'}).length;
  return el('article',{class:'card',style:'--sc:var(--brand)'},
    el('div',{class:'row'},el('div',null,el('h3',null,b.client||'من غير اسم عميل'),el('span',{class:'meta'},[b.no,b.date?A.fmtDate(b.date):''].filter(Boolean).join(' · ')))),
    b.project?el('div',{class:'meta'},el('span',null,'المشروع: ',el('b',null,b.project))):null,
    el('div',{class:'figs'},el('div',{class:'fig'},el('small',null,'عدد البنود'),el('b',null,items)),el('div',{class:'fig mine'},el('small',null,'الإجمالي النهائي'),el('b',null,money(t.grand)+' ج.م'))),
    el('div',{class:'actions'},el('button',{type:'button',class:'btn primary',onclick:function(){open(clone(b))}},'تعديل'),
      el('button',{type:'button',class:'btn',onclick:function(){doc(clone(b))}},'شوف / PDF'),
      el('button',{type:'button',class:'btn',onclick:function(){var c=clone(b);c.id=A.uid();c.no=nextNo();c.date=A.todayStr();c.client='';c.project='';open(c,true)}},'استخدمها تنبليت')))}
function render(){var L=$('boqList');L.innerHTML='';
  if(A.view()==='boq')$('sub').textContent=data.boqs.length+' مقايسة';
  if(!data.boqs.length)L.appendChild(el('div',{class:'empty'},el('h2',null,'لسه مفيش مقايسات'),el('p',{style:'margin:0'},'دوس "+ مقايسة جديدة" تحت.')));
  data.boqs.slice().sort(function(a,b){return (b.updatedAt||'').localeCompare(a.updatedAt||'')}).forEach(function(b){L.appendChild(card(b))});
  A.renderHome()}
function chooser(){var w=el('div',{class:'viewer',style:'background:rgba(0,0,0,.6)'},
  el('div',{class:'box',style:'max-width:420px;width:100%'},el('p',null,el('b',null,'تبدأ المقايسة الجديدة إزاي؟')),
    el('button',{type:'button',class:'btn primary big',onclick:function(){w.remove();open(blank(true),true)}},'بتنبليت 2B (16 بند + 3 مراحل وجدول دفعات، من غير أسعار)'),
    el('button',{type:'button',class:'btn big',onclick:function(){w.remove();open(blank(false),true)}},'فاضية'),
    data.boqs.length?el('p',{class:'hint'},'أو استخدم مقايسة قديمة: دوس "استخدمها تنبليت" على كارتها.'):null,
    el('button',{type:'button',class:'btn',onclick:function(){w.remove()}},'إلغاء')));document.body.appendChild(w)}
A.boq={render:render,open:chooser,home:function(){$('homeBoq').textContent=data.boqs.length?data.boqs.length+' مقايسة':'مقايسة وعرض سعر بتنبليت 2B'}};
A.boq.home();
})();
