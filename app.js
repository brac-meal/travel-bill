const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const now=new Date(),today=new Date(now-now.getTimezoneOffset()*6e4).toISOString().slice(0,10);
let me=load('me',null),pin=me?me.pin:null,D,tab='trip',month=today.slice(0,7),edit=null,F={};
const fresh=()=>({trips:[],other:[],auth:[],mobile:me.mobile,office:'HCMP-FSSL-'+me.area,programme:'MLP - HCMP',codes:[['1394','5106010101-01'],['MIS','001'],['','']],
place:['Ramu Office','HCMP R/O','Kutupalong','Goaliapalong AC','Kolatoli'],purpose:['Market Price Monitoring','Training on PSEA','Meeting with PDDR','Attend ACMC Meeting'],mode:['CNG','Tomtom','Bus','Rickshaw','Motorcycle'],item:['Lunch at Kutupalong Branch','Lunch at Kolatoli'],
routes:{'Ramu Office|Kutupalong':[30,100],'Ramu Office|HCMP R/O':[11,60],'Ramu Office|Goaliapalong AC':[25,90]}});
const save=()=>{try{localStorage.setItem('d'+pin,JSON.stringify(D))}catch{alert('Could not save on this phone. Free some storage.')}};
const dmy=d=>d?d.split('-').reverse().join('.'):'',ampm=t=>{if(!t)return'';let[h,m]=t.split(':');return`${String(h%12||12).padStart(2,'0')}:${m} ${h<12?'AM':'PM'}`};
const mine=a=>a.filter(x=>x.date.startsWith(month)).sort((a,b)=>(a.date+(a.t1||'')).localeCompare(b.date+(b.t1||''))),sum=a=>a.reduce((s,x)=>s+(+x.taka||0),0);
const guess=to=>!!to&&(D.outside?.[to]??!to.toLowerCase().includes(me.area.toLowerCase())),needs=t=>t.needs??guess(t.to),uniq=a=>[...new Set(a)].join(', ');
function auths(){const out=[];let j=null;
for(const t of [...D.trips].sort((a,b)=>(a.date+a.t1).localeCompare(b.date+b.t1)||a.id-b.id)){if(j&&t.date!==j.last&&!guess(t.from))j=null;
if(needs(t)){if(!j){const p=out.at(-1);if(p&&p.date===t.date){j=p;j.ret=null}else out.push(j={date:t.date,t1:t.t1,to:[],purpose:[]})}j.to.push(t.to);j.purpose.push(t.purpose);j.last=t.date}
else if(j){j.ret=t;j=null}}
return out.filter(x=>x.date.startsWith(month)).map(x=>({...x,to:uniq(x.to),purpose:uniq(x.purpose),back:x.ret?x.ret.date:x.last})).map(x=>{const r=D.ret?.[x.date]||{};return{...x,ad:r.ad??x.ret?.date??'',at:r.at??x.ret?.t2??'',why:r.why??''}})}
function words(n){const a=' One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' '),b='  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
const w=n=>n<20?a[n]:n<100?b[n/10|0]+' '+a[n%10]:n<1000?a[n/100|0]+' Hundred '+w(n%100):n<1e5?w(n/1000|0)+' Thousand '+w(n%1000):n<1e7?w(n/1e5|0)+' Lakh '+w(n%1e5):w(n/1e7|0)+' Crore '+w(n%1e7);
const tk=Math.floor(n),ps=Math.round((n-tk)*100);return((w(tk).trim()||'Zero')+' Taka'+(ps?' and '+w(ps).trim()+' Paisa':'')).replace(/ +/g,' ')+' Only'}
const inp=(k,l,type='text',x='')=>`<div><label>${l}</label><input id="${k}" type="${type}" value="${esc(F[k])}" ${x}></div>`;
const pick=(k,l,list)=>`<label>${l}</label><div class="chips">${D[list].map(v=>`<button class="${F[k]===v?'on':''}" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div><input id="${k}" placeholder="Not listed? Type once" value="${D[list].includes(F[k])?'':esc(F[k])}">`;
const card=(t,title,sub,amt,extra='')=>`<div class="card"><span class="amt">${amt}</span><b>${esc(title)}</b><br>${esc(sub)}<br><button data-ed="${t.id}">Edit</button><button data-del="${t.id}">Delete</button>${extra}</div>`;
const read=()=>document.querySelectorAll('#m input[id],#m select[id]').forEach(e=>{if(e.type==='checkbox'||e.id==='month'||e.type==='search')return;if(e.value||!e.placeholder.startsWith('Not'))F[e.id]=e.value});
const monthBox=()=>`<label>Month</label><input id="month" type="month" value="${month}">`;
function render(){
if(!me){$('n').innerHTML='';$('m').innerHTML='<p>Enter your details once. This phone will remember them.</p>'+['name:Your name','pin:Your PIN','designation:Designation','mobile:Mobile number','area:Work station (for example Ramu)','supervisor:Supervisor name','spin:Supervisor PIN','sdes:Supervisor designation'].map(x=>{const[k,l]=x.split(':');return inp(k,l,'text',['pin','spin','mobile'].includes(k)?'inputmode="numeric"':'')}).join('')+'<button class="go" data-reg>Save my details</button>';return}
D??=load('d'+pin,null)||fresh();$('who').textContent=`${me.name}, PIN ${esc(pin)}`;
let h='';
if(tab==='trip'){F.date??=today;h=inp('date','Date','date')+pick('from','From','place')+pick('to','To','place')+`<div class="two">${inp('t1','Start time','time')}${inp('t2','Arrival time','time')}</div>`+pick('purpose','Purpose','purpose')+pick('mode','Transport','mode')+`<div class="two">${inp('km','Distance (km)','number','inputmode="decimal"')}${inp('taka','Fare (Taka)','number','inputmode="decimal"')}</div><label><input type="checkbox" id="needs" style="width:auto" ${(F.needs??guess(F.to))?'checked':''}> Travel authorisation needed for this day</label><button class="go" data-add="trips">${edit?'Save changes':'Add trip'}</button>`+mine(D.trips).map(t=>card(t,`${t.from} to ${t.to}`,`${dmy(t.date)}, ${t.purpose}, ${t.mode}`,'৳'+t.taka,`<button data-back="${t.id}">Add return</button>${needs(t)?'<br>📝 Authorisation needed':''}`)).join('')}
if(tab==='other'){F.date??=today;h=inp('date','Date','date')+pick('detail','Expense','item')+inp('taka','Amount (Taka)','number','inputmode="decimal"')+`<button class="go" data-add="other">${edit?'Save changes':'Add expense'}</button>`+mine(D.other).map(t=>card(t,t.detail,dmy(t.date),'৳'+t.taka)).join('')}
if(tab==='auth'){const l=auths();h='<p>Made automatically from your trips.</p>'+(l.map(t=>`<div class="card"><b>${esc(t.to)}</b><br>${dmy(t.date)}, ${esc(t.purpose)}<br>${[['ad','প্রকৃত ফেরার তারিখ (actual return date)','date'],['at','সময় (actual return time)','time'],['why','Reason if return date changed (optional)','text']].map(([k,l,y])=>`<label>${l}</label><input type="${y}" data-ret="${t.date},${k}" value="${esc(t[k])}">`).join('')}</div>`).join('')||'<p>No trip needs authorisation this month.</p>')+`<label><input type="checkbox" id="twin" style="width:auto"> Print two copies of each</label><button class="go" data-print="auth">Print authorisations</button><button class="go" data-pdf="auth">Save authorisations as PDF</button>`}
if(tab==='bill'){const a=sum(mine(D.trips)),b=sum(mine(D.other));h=monthBox()+`<p>Travel ৳${a}<br>Other expenses ৳${b}</p><div class="total">৳${a+b}</div><p>${words(a+b)}</p><button class="go" data-print="bill">Print travel bill</button><button class="go" data-pdf="bill">Save travel bill as PDF</button><p>In the print screen choose A4, two-sided (flip on long edge).</p>`}
if(tab==='me'){h=`<p><b>${esc(me.designation)}</b><br>Supervisor: ${esc(me.supervisor)}</p>`+['mobile:Mobile number','office:Head office / Area / Project','programme:Programme (authorisation)'].map(s=>{const[k,l]=s.split(':');return`<label>${l}</label><input data-set="${k}" value="${esc(D[k])}">`}).join('')+D.codes.map((c,i)=>`<div class="two">${['Project code','Budget code'].map((l,j)=>`<div><label>${l} ${i+1}</label><input data-code="${i},${j}" value="${esc(c[j])}"></div>`).join('')}</div>`).join('')+`<button class="go" data-out>Change my details</button>`}
$('m').innerHTML=(['trip','other','auth'].includes(tab)?monthBox():'')+h;
$('n').innerHTML=[['trip','🛺','Trips'],['other','🍛','Other'],['auth','📝','Authorise'],['bill','🖨️','Bill'],['me','👤','Me']].map(([k,i,l])=>`<button data-tab="${k}" class="${k===tab?'on':''}"><span>${i}</span>${l}</button>`).join('')}
const head=(logo)=>`<img src="${logo}" style="height:11mm">`;
function billHTML(){const T=mine(D.trips),O=mine(D.other),a=sum(T),b=sum(O),N=Math.max(1,Math.ceil(T.length/14),Math.ceil(O.length/22));let out='';
const rows=(list,n,f)=>Array.from({length:n},(_,i)=>`<tr>${f(list[i])}</tr>`).join(''),cells=v=>v.map(x=>`<td>${esc(x)}</td>`).join(''),money=x=>x?[Math.floor(x.taka),String(Math.round(x.taka*100)%100||'')]:['',''];
for(let p=0;p<N;p++){const last=p===N-1;
out+=`<div class="page bill"><div style="display:flex;justify-content:space-between;align-items:end">${head(LOGO_BILL)}<table style="width:85mm"><tr><th style="width:9mm">SL</th><th>Project Code</th><th style="width:34mm">Budget Code</th><th>Taka</th></tr>${D.codes.map((c,i)=>`<tr>${cells([i+1,c[0],c[1],''])}</tr>`).join('')}</table></div><h2>TRAVELLING BILL</h2><p><i>Head office/Area/Centre/Project : ${esc(D.office)}</i></p><p><b>Name : ${esc(me.name)} &emsp; PIN: ${esc(pin)} &emsp; Designation : ${esc(me.designation)} &emsp; Mobile No : ${esc(D.mobile)}</b></p>
<table><colgroup>${[19,22,17,22,17,32,19,15,18,9].map(w=>`<col style="width:${w}mm">`).join('')}</colgroup><tr><th rowspan="2">Date</th><th colspan="2">FROM</th><th colspan="2">TO</th><th rowspan="2">Purpose</th><th rowspan="2">Transport</th><th rowspan="2">Distance (K.M.)</th><th rowspan="2">Taka</th><th rowspan="2">Ps.</th></tr><tr><th>Place</th><th>Time</th><th>Place</th><th>Time</th></tr>${rows(T.slice(p*14,p*14+14),14,t=>cells(t?[dmy(t.date),t.from,ampm(t.t1),t.to,ampm(t.t2),t.purpose,t.mode,t.km,...money(t)]:Array(10).fill('')))}
${last?[['Sub-Total',a],['Other expenses : (on reverse page)',b],['Total Bill',a+b]].map(([l,v])=>`<tr><td colspan="5" style="border:0"></td><th colspan="3">${l}</th><th colspan="2">${v}</th></tr>`).join(''):''}</table>
${last?`<p><b>Total : ${words(a+b)}</b></p><div class="sign"><div>Signature of Payee/ Applicant<br>Date:</div><div>Authorized Signature<br>Designation:</div></div>`:'<p>Continued on next sheet</p>'}</div>`;
const part=O.slice(p*22,p*22+22);
out+=`<div class="page bill"><h2>OTHER EXPENSES</h2><table><colgroup><col style="width:28mm"><col><col style="width:25mm"><col style="width:12mm"></colgroup><tr><th>Date</th><th>Detail Description</th><th>Taka</th><th>Ps.</th></tr>${rows(part,22,x=>cells(x?[dmy(x.date),x.detail,...money(x)]:['','','','']))}<tr><th colspan="2">Sub-Total Taka</th><th colspan="2">${sum(part)}</th></tr></table></div>`}
return out}
function authHTML(twice){const X=v=>(v-3)*.3815+'mm',Y=v=>(v-3)*.372+'mm';
const T=(x,y,v,w,c='')=>`<div style="position:absolute;left:${X(x)};top:calc(${Y(y)} - 2.3mm);width:${w?w*.3815+'mm':'auto'};line-height:4.6mm;${w?'':'white-space:nowrap;'}${c}">${v}</div>`,L=y=>`<div style="position:absolute;left:0;right:0;top:${Y(y)};border-top:1pt solid #000"></div>`;
const all=auths().flatMap(t=>twice?[t,t]:[t]).map(t=>`<div class="auth"><img src="${LOGO_AUTH}" style="position:absolute;left:${X(10)};top:${Y(7)};width:${72*.3815}mm">
<b style="position:absolute;right:1mm;top:${Y(10)}">FORM: ১৪/১৮/২০১১</b>${T(216,40,'<b>ভ্রমণ অনুমোদনপত্র</b>',0,'font-size:11pt')}
${T(5,72,'নাম: '+esc(me.name),146)}${T(153,72,'পিন: '+esc(pin))}${T(251,72,'পদবি: '+esc(me.designation),146)}${T(399,72,'কর্মস্থল: '+esc(me.area),96)}
${T(5,105,'কর্মসূচি/বিভাগ: '+esc(D.programme),290)}${T(300,105,'গন্তব্যস্থল: '+esc(t.to),195)}
${T(5,137,'ভ্রমণ শুরুর তারিখ: '+dmy(t.date))}${T(202,137,'সময়: '+ampm(t.t1))}${T(301,137,'ভ্রমনের উদ্দেশ্য: '+esc(t.purpose),194)}
${T(202,171,'সম্ভাব্য ফেরার তারিখ: '+dmy(t.back))}${L(196)}
${T(5,208,'আবেদনকারীর সাক্ষর:')}${T(5,225,'তারিখ:')}${T(252,208,'অনুমোদনকারীর সাক্ষর:')}${T(252,225,'নাম: '+esc(me.supervisor),145)}${T(399,225,'পিন: '+esc(me.spin&&me.spin.padStart(8,'0')))}${T(252,242,'পদবী: '+esc(me.sdes),243)}
<div style="position:absolute;left:${X(249)};top:${Y(196)};height:${56*.372}mm;border-left:1pt solid #000"></div>${L(252)}
${T(5,265,'<b>ভ্রমণ শেষে পূরণ করতে হবে:</b>',0,'font-size:11pt')}${T(5,285,'প্রকৃত ফেরার তারিখ: '+dmy(t.ad))}${T(301,285,'সময়: '+ampm(t.at))}${T(5,307,'সম্ভাব্য ফেরার তারিখ পরিবর্তিত হলে তার কারণ: '+esc(t.why),490)}${L(320)}
${T(5,345,'অনুমোদনকারীর সাক্ষর:')}${T(252,345,'তারিখ:')}</div>`);return all.map((h,i)=>i%2?'':`<div class="page">${h}${all[i+1]||''}</div>`).join('')}
document.onclick=e=>{const el=e.target.closest('button,[data-who]');if(!el)return;const d=el.dataset;
read();
if('reg'in d){const m={};for(const k of ['name','pin','designation','mobile','area','supervisor','spin','sdes']){m[k]=(F[k]||'').trim();if(!m[k]&&k!=='spin'&&k!=='sdes')return alert('Please fill all your details and your supervisor name.')}
me=m;pin=m.pin;D=load('d'+pin,null);if(D)D.mobile=m.mobile;else D=fresh();save();try{localStorage.setItem('me',JSON.stringify(m))}catch{}F={};tab='trip'}
else if(d.k){F[d.k]=d.v;if(d.k==='to')delete F.needs;const r=D.routes[F.from+'|'+F.to]||D.routes[F.to+'|'+F.from];if(r&&(d.k==='from'||d.k==='to'))[F.km,F.taka]=r}
else if(d.tab){tab=d.tab;F={};edit=null}
else if(d.add){const k=d.add,need={trips:['date','from','to','t1','t2','purpose','mode','taka'],other:['date','detail','taka'],auth:['date','to','purpose','back']}[k];
if(need.some(n=>!F[n]))return alert('Please fill: '+need.filter(n=>!F[n]).join(', '));
for(const[f,l]of[['from','place'],['to','place'],['purpose','purpose'],['mode','mode'],['detail','item']])if(F[f]&&!D[l].includes(F[f]))D[l].push(F[f]);
if(k==='trips'&&F.km)D.routes[F.from+'|'+F.to]=[F.km,F.taka];
const x={...F,id:edit||Date.now()};if(k==='trips'){x.needs=F.needs??guess(F.to);(D.outside??={})[F.to]=x.needs}D[k]=D[k].filter(t=>t.id!==x.id).concat(x);month=x.date.slice(0,7);F={date:x.date};edit=null;save()}
else if(d.ed){const k={trip:'trips',other:'other',auth:'auth'}[tab];F={...D[k].find(t=>t.id==d.ed)};edit=F.id;scrollTo(0,0)}
else if(d.del){if(!confirm('Delete this entry?'))return;const k={trip:'trips',other:'other',auth:'auth'}[tab];D[k]=D[k].filter(t=>t.id!=d.del);save()}
else if(d.back){const t=D.trips.find(x=>x.id==d.back);F={...t,from:t.to,to:t.from,t1:'',t2:''};delete F.needs;edit=null;scrollTo(0,0)}
else if(d.auth){F={...auths().find(a=>a.auto&&a.date===d.auth)};delete F.auto;edit=null;scrollTo(0,0)}
else if(d.print||d.pdf){const k=d.print||d.pdf,h=k==='bill'?billHTML():authHTML($('twin').checked);if(!h)return alert('Add an authorisation first.');$('print').innerHTML=h;if(d.pdf)return pdf(k,el);return setTimeout(()=>window.print(),300)}
else if('out'in d){F={...me,mobile:D.mobile};me=D=null;tab='trip'}
render()};
async function pdf(k,btn){const box=$('print'),label=btn.textContent;btn.disabled=true;btn.textContent='Making PDF…';box.className='shot';
try{await document.fonts.ready;const doc=new jspdf.jsPDF({unit:'mm',format:'a4'});let i=0;
for(const el of box.querySelectorAll('.page')){const c=await html2canvas(el,{scale:2.5,backgroundColor:'#fff',windowWidth:1200}),r=Math.min(190/c.width,281/c.height);if(i++)doc.addPage();doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',10,8,c.width*r,c.height*r)}
doc.save(`${k==='bill'?'Travel_bill':'Travel_authorisation'}_${pin}_${month}.pdf`)}catch{alert('Could not make the PDF. Use Print and choose Save as PDF.')}
box.className='';btn.disabled=false;btn.textContent=label}
document.onchange=e=>{const t=e.target,d=t.dataset;if(t.id==='needs')F.needs=t.checked;if(t.id==='to'&&$('needs')){delete F.needs;$('needs').checked=guess(t.value)}if(t.id==='month'&&t.value){month=t.value;read();render()}
if(d.ret){const[a,k]=d.ret.split(',');((D.ret??={})[a]??={})[k]=t.value;save()}if(d.set){D[d.set]=t.value;save()}if(d.code){const[i,j]=d.code.split(',');D.codes[i][j]=t.value;save()}};
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
