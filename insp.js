/* قسم المعاينات: معاينات مستقلة + بلان حيطة بحيطة + صور الموقع (IndexedDB) */
(function(){
'use strict';
var A=window.APP; if(!A)return;
var $=A.$, el=A.el, data=A.data;
if(!Array.isArray(data.inspections))data.inspections=[];

/* ---------- styles ---------- */
var css=''+
'.ins-today{background:var(--surface);border:1.5px solid var(--s-visit);border-radius:14px;padding:12px 14px;font-weight:700;color:var(--s-visit)}'+
'.ins-sec{display:flex;flex-direction:column;gap:12px;background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:14px}'+
'.ins-sec h3{font-size:18px}'+
'.room{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding-top:10px}'+
'.room:first-of-type{border-top:0;padding-top:0}'+
'.room b{font-family:var(--display)}'+
'.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}'+
'.thumbs img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;cursor:pointer;background:var(--sunk)}'+
'.plan{background:#fff;border:1.5px solid var(--line);border-radius:14px;width:100%;height:30vh;min-height:170px;display:block;touch-action:manipulation}'+
'.ptop{position:sticky;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:1;background:var(--bg);padding:4px 0 8px;display:flex;flex-direction:column;gap:6px;box-shadow:0 8px 8px -8px rgba(0,0,0,.15)}'+
'.ptop .pstats{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.ptop .fig{padding:5px 7px}.ptop .fig small{font-size:11px}.ptop .fig b{font-size:14px}'+
'.plan-empty{display:grid;place-items:center;color:var(--muted);text-align:center;padding:20px;font-size:14px}'+
'.wall{display:grid;grid-template-columns:auto 1fr 1fr auto;gap:8px;align-items:end;border-top:1px solid var(--line);padding-top:10px}'+
'.wall:first-child{border-top:0;padding-top:0}'+
'.wall .wn{font-family:var(--display);font-weight:800;font-size:15px;min-width:28px;height:46px;display:grid;place-items:center;border-radius:10px;background:var(--sunk)}'+
'.wall .note{grid-column:2/4}'+
'.wall .del{min-height:46px;padding:0 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--muted);cursor:pointer;font:inherit;font-size:13px}'+
'.wall label{font-size:12px;font-weight:700;color:var(--muted);display:block;margin-bottom:2px}'+
'.pstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}'+
'.closed-ok{color:var(--s-won);font-weight:700}.closed-no{color:var(--s-quote);font-weight:700}'+
'.howto{background:var(--sunk);border-radius:12px;padding:12px 14px;font-size:14px;margin:0}'+
'.viewer{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px)}'+
'.viewer img{max-width:100%;max-height:78vh;border-radius:8px}'+
'.viewer .actions{justify-content:center}';
document.head.appendChild(el('style',null,css));

/* ---------- photos in IndexedDB ---------- */
var dbp=null;
function idb(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{var r=indexedDB.open('2b-photos',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('photos')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}catch(e){rej(e)}});return dbp}
function tx(mode,fn){return idb().then(function(db){return new Promise(function(res,rej){var t=db.transaction('photos',mode),s=t.objectStore('photos'),out=fn(s);
  t.oncomplete=function(){res(out&&out.result!==undefined?out.result:undefined)};t.onerror=function(){rej(t.error)}})})}
function putPhoto(id,url){return tx('readwrite',function(s){return s.put(url,id)})}
function getPhoto(id){return tx('readonly',function(s){return s.get(id)})}
function delPhoto(id){return tx('readwrite',function(s){return s.delete(id)})}
function allPhotoIds(){var ids=[];data.inspections.forEach(function(i){(i.photos||[]).forEach(function(p){ids.push(p)})});return ids}
A.exportPhotos=function(){var out={},ids=allPhotoIds();return Promise.all(ids.map(function(id){return getPhoto(id).then(function(u){if(u)out[id]=u}).catch(function(){})})).then(function(){return out})};
A.importPhotos=function(map){return Promise.all(Object.keys(map||{}).map(function(id){return putPhoto(id,map[id]).catch(function(){})}))};
function shrink(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),img=new Image();
  img.onload=function(){var m=1600,w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,m/Math.max(w,h));
    var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',0.75))};
  img.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'))};img.src=u})}

/* ---------- plan geometry ---------- */
var TURNS=[['R90','لف يمين'],['L90','لف شمال'],['R45','نص لفة يمين (45°)'],['L45','نص لفة شمال (45°)'],['S','على طول (نفس الاتجاه)']];
var TD={R90:90,L90:-90,R45:45,L45:-45,S:0};
function geo(walls){var x=0,y=0,h=0,pts=[[0,0]],per=0;
  walls.forEach(function(w){var L=A.num(w.len);if(L>0){x+=L*Math.cos(h*Math.PI/180);y+=L*Math.sin(h*Math.PI/180);per+=L}pts.push([x,y]);h+=TD[w.turn]||0});
  var gap=Math.hypot(x,y),area=0;for(var i=0;i<pts.length;i++){var p=pts[i],q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]}
  return {pts:pts,per:per,gap:gap,area:Math.abs(area)/2,closed:walls.length>=3&&gap<0.05}}
function m(n){return (Math.round(n*100)/100).toLocaleString('en-US')}
function planSVG(room,forExport){var g=geo(room.walls||[]),P=g.pts,valid=(room.walls||[]).some(function(w){return A.num(w.len)>0});
  if(!valid)return null;
  var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]}),minx=Math.min.apply(0,xs),maxx=Math.max.apply(0,xs),miny=Math.min.apply(0,ys),maxy=Math.max.apply(0,ys);
  var span=Math.max(maxx-minx,maxy-miny,1),pad=span*0.2,fs=span*0.055,cx=0,cy=0;P.forEach(function(p){cx+=p[0];cy+=p[1]});cx/=P.length;cy/=P.length;
  var vb=[minx-pad,miny-pad-(forExport?fs*2:0),maxx-minx+pad*2,maxy-miny+pad*2+(forExport?fs*2:0)];
  var NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox',vb.join(' '));s.setAttribute('class','plan');s.setAttribute('role','img');s.setAttribute('aria-label','بلان '+(room.name||'الأوضة'));
  function add(tag,at,txt){var e=document.createElementNS(NS,tag);Object.keys(at).forEach(function(k){e.setAttribute(k,at[k])});if(txt!=null)e.textContent=txt;s.appendChild(e);return e}
  if(forExport){add('rect',{x:vb[0],y:vb[1],width:vb[2],height:vb[3],fill:'#fff'});add('text',{x:vb[0]+vb[2]/2,y:vb[1]+fs*1.6,'font-size':fs*1.2,'font-weight':'700','text-anchor':'middle',fill:'#231B15','font-family':'Helvetica, Arial, sans-serif'},(room.name||'')+' — '+m(g.area)+' م²')}
  if(g.closed)add('polygon',{points:P.slice(0,-1).map(function(p){return p.join(',')}).join(' '),fill:'#F4ECDD'});
  var sw=span*0.012;
  for(var i=0;i<P.length-1;i++){var a=P[i],b=P[i+1],w=room.walls[i];if(!(A.num(w.len)>0))continue;
    add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#5A3A22','stroke-width':sw*2.2,'stroke-linecap':'round'});
    var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=mx-cx,dy=my-cy,d=Math.hypot(dx,dy)||1,o=fs*1.1;
    add('text',{x:mx+dx/d*o,y:my+dy/d*o+fs*0.35,'font-size':fs,'font-weight':'700','text-anchor':'middle',fill:'#231B15','font-family':'Helvetica, Arial, sans-serif'},m(A.num(w.len)));
    add('text',{x:mx-dx/d*o*0.9,y:my-dy/d*o*0.9+fs*0.3,'font-size':fs*0.7,'text-anchor':'middle',fill:'#B0521E','font-family':'Helvetica, Arial, sans-serif'},String(i+1))}
  var last=P[P.length-1];
  if(!g.closed&&g.gap>0.05&&room.walls.length>1)add('line',{x1:last[0],y1:last[1],x2:0,y2:0,stroke:'#B3261E','stroke-width':sw,'stroke-dasharray':(sw*3)+' '+(sw*2)});
  add('circle',{cx:0,cy:0,r:sw*2.6,fill:'#2E7D4F'});
  if(!g.closed)add('circle',{cx:last[0],cy:last[1],r:sw*2.6,fill:'#B0521E'});
  return s}
function sharePlan(room){var s=planSVG(room,true);if(!s)return;var vb=s.getAttribute('viewBox').split(' ').map(Number),W=1400,H=Math.round(W*vb[3]/vb[2]);
  s.setAttribute('width',W);s.setAttribute('height',H);s.setAttribute('xmlns','http://www.w3.org/2000/svg');
  var url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s)),img=new Image();
  img.onload=function(){var c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);
    c.toBlob(function(b){var name='بلان-'+(room.name||'أوضة')+'.png',f=null;try{f=new File([b],name,{type:'image/png'})}catch(e){}
      if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(function(){});return}
      var a=el('a',{href:URL.createObjectURL(b),download:name});document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},1500)},'image/png')};
  img.src=url}

/* ---------- views & sheets (DOM) ---------- */
var view=el('main',{class:'wrap',id:'inspView',hidden:true},el('div',{class:'ins-today',id:'insToday',hidden:true}),el('section',{class:'list',id:'insList','aria-live':'polite'}));
$('leadsView').parentNode.insertBefore(view,$('leadsView'));
var tile=el('button',{type:'button',class:'tile','data-go':'insp'},el('span',{class:'ti'},'📐'),el('span',null,el('b',null,'المعاينات'),el('em',{id:'homeInsp'},'المواعيد والبلان والصور')));
$('homeView').appendChild(tile);tile.addEventListener('click',function(){A.go('insp')});

function field(id,label,input){return el('div',{class:'field'},el('label',{for:id},label),input)}
function sel(id,opts){return el('select',{id:id},opts.map(function(o){return el('option',{value:o[0]},o[1])}))}
var STATUS=[['scheduled','متحددة'],['done','خلصت'],['cancelled','اتلغت']];
var QUOTE=[['','لسه'],['yes','هنبعت عرض سعر'],['sent','عرض السعر اتبعت'],['no','مش هنبعت']];
var SC={scheduled:'--s-visit',done:'--s-won',cancelled:'--s-lost'};

var iSheet=el('div',{class:'sheet',id:'insSheet',hidden:true,role:'dialog','aria-modal':'true','aria-labelledby':'insTitle'},
  el('div',{class:'head'},el('h2',{id:'insTitle'},'معاينة جديدة'),el('button',{type:'button',class:'btn',id:'insCancel'},'إلغاء')),
  el('form',{class:'body',id:'insForm',novalidate:true},
    el('div',{class:'ins-sec'},el('h3',null,'العميل والميعاد'),
      el('div',{class:'grid'},
        field('i-name','اسم العميل',el('input',{id:'i-name',type:'text',autocomplete:'off'})),
        field('i-phone','رقم الموبايل',el('input',{id:'i-phone',type:'tel',inputmode:'tel',dir:'ltr',autocomplete:'off'})),
        field('i-area','المنطقة',el('input',{id:'i-area',type:'text'})),
        field('i-address','العنوان بالتفصيل',el('input',{id:'i-address',type:'text',placeholder:'الكمبوند، العمارة، الدور، الشقة'})),
        field('i-date','تاريخ المعاينة',el('input',{id:'i-date',type:'date'})),
        field('i-time','الساعة',el('input',{id:'i-time',type:'time'})),
        field('i-status','حالة المعاينة',sel('i-status',STATUS)))),
    el('div',{class:'ins-sec'},el('h3',null,'البلان والمقاسات'),
      el('p',{class:'hint',style:'margin:0'},'كل أوضة أو مكان (ريسبشن، مطبخ، حمام…) ليه بلان لوحده.'),
      el('div',{id:'i-rooms'}),
      el('button',{type:'button',class:'btn',id:'i-addRoom'},'+ أوضة / مكان جديد')),
    el('div',{class:'ins-sec'},el('h3',null,'صور من الموقع'),
      el('div',{class:'thumbs',id:'i-thumbs'}),
      el('label',{class:'btn',style:'display:inline-flex;align-items:center;justify-content:center;width:fit-content'},'📷 صوّر أو اختار صور',el('input',{type:'file',id:'i-photo',accept:'image/*',multiple:true,hidden:true})),
      el('p',{class:'hint',id:'i-photoMsg',style:'margin:0',role:'status'})),
    el('div',{class:'ins-sec'},el('h3',null,'الملاحظات والنتيجة'),
      field('i-state','حالة الوحدة',el('textarea',{id:'i-state',placeholder:'طوب أحمر؟ محارة؟ فيه رطوبة أو شروخ؟'})),
      field('i-req','طلبات العميل',el('textarea',{id:'i-req',placeholder:'عايز إيه بالظبط، ذوقه، ميزانيته…'})),
      el('div',{class:'grid'},field('i-quote','عرض السعر',sel('i-quote',QUOTE))),
      field('i-notes','ملاحظات تانية',el('textarea',{id:'i-notes'}))),
    el('p',{class:'err',id:'insErr',role:'alert',hidden:true}),
    el('button',{type:'submit',class:'btn primary big'},'حفظ المعاينة'),
    el('div',{id:'i-delWrap'})));
document.body.appendChild(iSheet);

var pSheet=el('div',{class:'sheet',id:'planSheet',hidden:true,role:'dialog','aria-modal':'true','aria-labelledby':'planTitle'},
  el('div',{class:'head'},el('h2',{id:'planTitle'},'البلان'),el('button',{type:'button',class:'btn',id:'planCancel'},'إلغاء')),
  el('div',{class:'body'},
    el('div',{class:'grid'},
      field('r-name','اسم المكان',el('input',{id:'r-name',type:'text',placeholder:'مثلاً: الريسبشن'})),
      field('r-h','ارتفاع السقف (متر)',el('input',{id:'r-h',type:'number',min:'0',step:'0.01',inputmode:'decimal',placeholder:'مثلاً: 2.9'}))),
    el('div',{class:'ptop'},el('div',{id:'r-plan'}),el('div',{class:'pstats',id:'r-stats'})),
    el('p',{class:'howto'},'اقف في أي ركن ⬤ وامشي جنب الحيطة. اكتب طول كل حيطة بالمتر، وفي آخرها اختار هتلف يمين ولا شمال. كمّل لحد ما ترجع للركن اللي بدأت منه، والبلان هيقفل لوحده.'),
    el('div',{class:'ins-sec'},el('h3',null,'الحيطان'),el('div',{id:'r-walls'}),el('button',{type:'button',class:'btn primary',id:'r-addWall'},'+ حيطة جديدة')),
    el('div',{class:'actions'},
      el('button',{type:'button',class:'btn primary big',id:'r-save',style:'flex:1'},'حفظ البلان'),
      el('button',{type:'button',class:'btn big',id:'r-share'},'ابعت صورة البلان')),
    el('div',{id:'r-delWrap'})));
document.body.appendChild(pSheet);

/* ---------- state ---------- */
var draft=null,isNew=false,added=[],removed=[],room=null,roomIdx=-1,thumbs={};
function clone(o){return JSON.parse(JSON.stringify(o))}
function find(id){return data.inspections.filter(function(x){return x.id===id})[0]||null}

function openInsp(id){var src=id?find(id):null;isNew=!src;added=[];removed=[];
  draft=src?clone(src):{id:A.uid(),status:'scheduled',quote:'',rooms:[],photos:[],date:A.todayStr()};
  ['name','phone','area','address','date','time','state','req','notes'].forEach(function(k){$('i-'+k).value=draft[k==='req'?'requests':k]||''});
  $('i-status').value=draft.status||'scheduled';$('i-quote').value=draft.quote||'';
  $('insTitle').textContent=isNew?'معاينة جديدة':'معاينة: '+(draft.name||'');$('insErr').hidden=true;$('i-photoMsg').textContent='';
  var dw=$('i-delWrap');dw.innerHTML='';if(!isNew)dw.appendChild(delBtn('امسح المعاينة دي',function(){
      (draft.photos||[]).concat(removed).forEach(function(p){delPhoto(p).catch(function(){})});
      data.inspections=data.inspections.filter(function(x){return x.id!==draft.id});A.save();A.closeSheet('insSheet');render()}));
  drawRooms();drawThumbs();A.openSheet('insSheet')}
function delBtn(label,fn){var w=el('div',{class:'actions'});function idle(){w.innerHTML='';w.appendChild(el('button',{type:'button',class:'btn',style:'color:var(--muted)',onclick:ask},label))}
  function ask(){w.innerHTML='';w.appendChild(el('div',{class:'confirm'},'متأكد؟ مش هتقدر ترجّعها.',el('button',{type:'button',class:'btn danger',onclick:fn},'أيوه، امسح'),el('button',{type:'button',class:'btn',onclick:idle},'لأ')))}
  idle();return w}
function readInsp(){['name','phone','area','address','date','time','state','notes'].forEach(function(k){draft[k]=$('i-'+k).value.trim()});
  draft.requests=$('i-req').value.trim();draft.status=$('i-status').value;draft.quote=$('i-quote').value}
$('insCancel').addEventListener('click',function(){added.forEach(function(p){delPhoto(p).catch(function(){})});A.closeSheet('insSheet')});
$('insForm').addEventListener('submit',function(e){e.preventDefault();readInsp();
  if(!draft.name&&!draft.phone){$('insErr').textContent='اكتب اسم العميل أو رقمه على الأقل.';$('insErr').hidden=false;return}
  var now=new Date().toISOString();draft.updatedAt=now;
  if(isNew){draft.createdAt=now;data.inspections.push(draft)}else{var i=data.inspections.map(function(x){return x.id}).indexOf(draft.id);data.inspections[i]=draft}
  removed.forEach(function(p){delPhoto(p).catch(function(){})});A.save();A.closeSheet('insSheet');render()});

/* rooms list inside inspection */
function roomStats(r){var g=geo(r.walls||[]),h=A.num(r.height);return {area:g.area,per:g.per,wallArea:h?g.per*h:0,closed:g.closed}}
function drawRooms(){var box=$('i-rooms');box.innerHTML='';
  if(!draft.rooms.length){box.appendChild(el('p',{class:'hint',style:'margin:0'},'لسه مفيش بلان.'));return}
  var tot=0;draft.rooms.forEach(function(r,i){var s=roomStats(r);tot+=s.area;
    box.appendChild(el('div',{class:'room'},el('span',null,el('b',null,r.name||('مكان '+(i+1))),el('span',{class:'meta',style:'display:block'},(r.walls||[]).length+' حيطة · '+m(s.area)+' م²'+(s.closed?'':' · لسه مقفلش'))),
      el('button',{type:'button',class:'btn',onclick:function(){openRoom(i)}},'افتح البلان')))});
  box.appendChild(el('p',{class:'meta',style:'margin:8px 0 0'},'إجمالي المساحة: ',el('b',null,m(tot)+' م²')))}
$('i-addRoom').addEventListener('click',function(){openRoom(-1)});

/* plan editor */
function openRoom(i){roomIdx=i;room=i>=0?clone(draft.rooms[i]):{id:A.uid(),name:'',height:'',walls:[{len:'',turn:'R90',note:''}]};
  $('r-name').value=room.name||'';$('r-h').value=room.height||'';$('planTitle').textContent=i>=0?'بلان: '+(room.name||''):'بلان جديد';
  var dw=$('r-delWrap');dw.innerHTML='';if(i>=0)dw.appendChild(delBtn('امسح البلان ده',function(){draft.rooms.splice(roomIdx,1);A.closeSheet('planSheet');A.openSheet('insSheet');drawRooms()}));
  drawWalls();drawPlan();A.openSheet('planSheet')}
function drawWalls(){var box=$('r-walls');box.innerHTML='';
  room.walls.forEach(function(w,i){
    var len=el('input',{type:'number',min:'0',step:'0.01',inputmode:'decimal',value:w.len,placeholder:'متر','aria-label':'طول الحيطة '+(i+1)});
    len.addEventListener('input',function(){w.len=len.value;drawPlan()});
    var t=el('select',{'aria-label':'بعد الحيطة '+(i+1)},TURNS.map(function(o){return el('option',{value:o[0],selected:o[0]===w.turn},o[1])}));
    t.addEventListener('change',function(){w.turn=t.value;drawPlan()});
    var note=el('input',{type:'text',value:w.note||'',placeholder:'فيها باب أو شباك؟ (اختياري)','aria-label':'ملاحظة الحيطة '+(i+1)});
    note.addEventListener('input',function(){w.note=note.value});
    box.appendChild(el('div',{class:'wall'},el('span',{class:'wn'},i+1),el('div',null,el('label',null,'الطول (م)'),len),el('div',null,el('label',null,'في آخرها'),t),
      el('button',{type:'button',class:'del','aria-label':'امسح الحيطة '+(i+1),onclick:function(){room.walls.splice(i,1);if(!room.walls.length)room.walls.push({len:'',turn:'R90',note:''});drawWalls();drawPlan()}},'مسح'),
      el('div',{class:'note'},note)))})}
$('r-addWall').addEventListener('click',function(){var prev=room.walls[room.walls.length-1];room.walls.push({len:'',turn:prev?prev.turn:'R90',note:''});drawWalls();drawPlan();
  var ins=$('r-walls').querySelectorAll('input[type=number]');ins[ins.length-1].focus()});
$('r-h').addEventListener('input',function(){room.height=$('r-h').value;drawPlan()});
$('r-name').addEventListener('input',function(){room.name=$('r-name').value});
function stat(label,val,cls){return el('div',{class:'fig'+(cls?' '+cls:'')},el('small',null,label),el('b',null,val))}
function drawPlan(){var box=$('r-plan');box.innerHTML='';var s=planSVG(room,false);
  box.appendChild(s||el('div',{class:'plan plan-empty'},'اكتب طول أول حيطة والبلان هيترسم هنا'));
  var st=roomStats(room),g=geo(room.walls),sb=$('r-stats');sb.innerHTML='';
  sb.appendChild(stat('مساحة الأرضية',m(st.area)+' م²','mine'));
  sb.appendChild(stat('طول الحيطان',m(st.per)+' م'));
  if(st.wallArea)sb.appendChild(stat('مساحة الحيطان (للدهان)',m(st.wallArea)+' م²'));
  var filled=room.walls.filter(function(w){return A.num(w.len)>0}).length;
  if(filled>=2)sb.appendChild(el('div',{class:'fig'},el('small',null,'الأوضة'),el('b',{class:st.closed?'closed-ok':'closed-no',style:'font-size:14px'},st.closed?'✓ مقفولة صح':'فاضل '+m(g.gap)+' م عشان تقفل')))}
$('planCancel').addEventListener('click',function(){A.closeSheet('planSheet');A.openSheet('insSheet')});
$('r-save').addEventListener('click',function(){room.name=$('r-name').value.trim();room.height=$('r-h').value;
  if(roomIdx>=0)draft.rooms[roomIdx]=room;else draft.rooms.push(room);A.closeSheet('planSheet');A.openSheet('insSheet');drawRooms()});
$('r-share').addEventListener('click',function(){room.name=$('r-name').value.trim();sharePlan(room)});

/* photos */
function drawThumbs(){var box=$('i-thumbs');box.innerHTML='';
  (draft.photos||[]).forEach(function(id){var img=el('img',{alt:'صورة من الموقع'});box.appendChild(img);
    (thumbs[id]?Promise.resolve(thumbs[id]):getPhoto(id)).then(function(u){if(u){thumbs[id]=u;img.src=u}}).catch(function(){});
    img.addEventListener('click',function(){viewPhoto(id,img.src)})})}
function viewPhoto(id,src){var v=el('div',{class:'viewer',role:'dialog','aria-modal':'true'},el('img',{src:src,alt:'صورة من الموقع'}),
  el('div',{class:'actions'},el('button',{type:'button',class:'btn',onclick:function(){v.remove()}},'رجوع'),
    el('button',{type:'button',class:'btn danger',style:'background:var(--surface)',onclick:function(){draft.photos=draft.photos.filter(function(p){return p!==id});
      if(added.indexOf(id)>-1){delPhoto(id).catch(function(){});added=added.filter(function(p){return p!==id})}else removed.push(id);v.remove();drawThumbs()}},'امسح الصورة')));
  document.body.appendChild(v)}
$('i-photo').addEventListener('change',function(e){var files=[].slice.call(e.target.files||[]);e.target.value='';if(!files.length)return;
  $('i-photoMsg').textContent='بحفظ الصور…';var ok=0;
  files.reduce(function(p,f){return p.then(function(){return shrink(f).then(function(u){var id='ph_'+A.uid();return putPhoto(id,u).then(function(){thumbs[id]=u;draft.photos.push(id);added.push(id);ok++})}).catch(function(){})})},Promise.resolve())
  .then(function(){drawThumbs();$('i-photoMsg').textContent=ok===files.length?'':'فيه '+(files.length-ok)+' صورة ما اتحفظتش.'})});

/* ---------- list ---------- */
function when(i){return [i.date?A.fmtDate(i.date):'',i.time?fmtTime(i.time):''].filter(Boolean).join(' – ')}
function fmtTime(t){var p=t.split(':'),h=+p[0],mm=p[1];return (h%12||12)+':'+mm+(h<12?' ص':' م')}
function card(i){var tel=A.telLink(i.phone),wa=A.waLink(i.phone),tot=0;(i.rooms||[]).forEach(function(r){tot+=roomStats(r).area});
  var st=el('select',{class:'stsel','aria-label':'حالة معاينة '+(i.name||''),onchange:function(e){i.status=e.target.value;i.updatedAt=new Date().toISOString();A.save();render()}},STATUS.map(function(o){return el('option',{value:o[0],selected:o[0]===i.status},o[1])}));
  var q=QUOTE.filter(function(o){return o[0]===(i.quote||'')})[0];
  return el('article',{class:'card',style:'--sc:var('+(SC[i.status]||'--line')+')'},
    el('div',{class:'row'},el('div',null,el('h3',null,i.name||'بدون اسم'),el('span',{class:'status'},el('span',{class:'dot',style:'background:var('+(SC[i.status]||'--line')+')'}),when(i)||'من غير ميعاد')),st),
    i.phone?el('div',{class:'contact'},el('span',{class:'num'},i.phone),tel?el('a',{class:'pill call',href:tel},'📞 اتصال'):null,wa?el('a',{class:'pill wa',href:wa,target:'_blank',rel:'noopener'},'واتساب'):null):null,
    (i.area||i.address)?el('div',{class:'meta'},el('span',null,'المكان: ',el('b',null,[i.area,i.address].filter(Boolean).join(' – ')))):null,
    el('div',{class:'meta'},el('span',null,'البلان: ',el('b',null,(i.rooms||[]).length?(i.rooms.length+' مكان · '+m(tot)+' م²'):'لسه')),el('span',null,'الصور: ',el('b',null,(i.photos||[]).length)),
      i.quote?el('span',null,'عرض السعر: ',el('b',null,q?q[1]:'')):null),
    i.requests?el('p',{class:'notes'},i.requests):null,
    el('div',{class:'actions'},el('button',{type:'button',class:'btn primary',onclick:function(){openInsp(i.id)}},'افتح المعاينة')))}
function render(){var L=$('insList');L.innerHTML='';var today=A.todayStr();
  var up=data.inspections.filter(function(i){return i.status==='scheduled'}).sort(function(a,b){return ((a.date||'9')+(a.time||'')).localeCompare((b.date||'9')+(b.time||''))});
  var rest=data.inspections.filter(function(i){return i.status!=='scheduled'}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
  var tn=up.filter(function(i){return i.date===today}).length,late=up.filter(function(i){return i.date&&i.date<today}).length;
  $('insToday').hidden=!(tn||late);$('insToday').textContent='📐 '+[tn?(tn===1?'عندك معاينة النهارده':'عندك '+tn+' معاينات النهارده'):'',late?(late+' معاينة ميعادها عدّى ولسه ما اتقفلتش'):''].filter(Boolean).join(' · ');
  if(A.view()==='insp')$('sub').textContent=data.inspections.length+' معاينة';
  if(!data.inspections.length){L.appendChild(el('div',{class:'empty'},el('h2',null,'لسه مفيش معاينات'),el('p',{style:'margin:0'},'دوس "+ معاينة جديدة" تحت.')));return}
  if(up.length)L.appendChild(el('h2',{style:'font-size:18px'},'الجاية'));up.forEach(function(i){L.appendChild(card(i))});
  if(rest.length)L.appendChild(el('h2',{style:'font-size:18px;margin-top:8px'},'اللي خلصت أو اتلغت'));rest.forEach(function(i){L.appendChild(card(i))});
  A.renderHome()}
A.insp={render:render,open:function(){openInsp()},home:function(){var up=data.inspections.filter(function(i){return i.status==='scheduled'}).length;
  $('homeInsp').textContent=data.inspections.length?data.inspections.length+' معاينة · '+up+' جاية':'المواعيد والبلان والصور'}};
A.insp.home();
})();
