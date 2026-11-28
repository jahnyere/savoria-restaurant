(function(){
var C=window.SAV||{},live=!!(C.url&&C.key&&window.supabase),sb=live?supabase.createClient(C.url,C.key):null;
var $=function(s){return document.querySelector(s)},N=function(n){return'₦'+n.toLocaleString('en-NG')};
function go(){location.replace('login.html')}
function D(y,m,d){return new Date(y,m,d,12)}
function add(d,n){return D(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function same(a,b){return !!a&&!!b&&a.getTime()===b.getTime()}
var n0=new Date(),TD=D(n0.getFullYear(),n0.getMonth(),n0.getDate());
function fr(x){return x-Math.floor(x)}
function day(d){var s=d.getFullYear()*372+d.getMonth()*31+d.getDate(),r=fr(Math.sin(s*12.9898)*43758.5453),r2=fr(r*7.31),
w=[.8,.85,.9,1,1.25,1.5,1.35][(d.getDay()+6)%7],sa=Math.round((300000+r*120000)*w/500)*500;
return[sa,Math.round(sa*(.38+r2*.12)/500)*500,Math.round(sa/13000)]}
function sum(a,b){var t=[0,0,0,0];for(var d=a;d<=b;d=add(d,1)){var x=day(d);t[0]+=x[0];t[1]+=x[1];t[2]+=x[2];t[3]++}return t}
function mon(d){return add(d,-((d.getDay()+6)%7))}
var PR=[['Today',function(){return[TD,TD]}],['Yesterday',function(){var y=add(TD,-1);return[y,y]}],['Last 7 days',function(){return[add(TD,-6),TD]}],['This week',function(){return[mon(TD),TD]}],['Last week',function(){var m=add(mon(TD),-7);return[m,add(m,6)]}],['This month',function(){return[D(TD.getFullYear(),TD.getMonth(),1),TD]}],['Last month',function(){var y=TD.getFullYear(),m=TD.getMonth();return[D(y,m-1,1),D(y,m,0)]}],['Custom',null]];
function fmt(d){return d.toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'})}
function txt(a,b){return same(a,b)?fmt(a):fmt(a)+' to '+fmt(b)}
function pname(a,b){for(var i=0;i<PR.length-1;i++){var r=PR[i][1]();if(same(r[0],a)&&same(r[1],b))return PR[i][0]}return'Custom'}
var cur=[TD,TD],a=TD,b=TD,pick=false,vy=TD.getFullYear(),vm=TD.getMonth();
function kp(){var t=sum(cur[0],cur[1]),s=t[0],o=t[1];
$('#drl').textContent=pname(cur[0],cur[1])+': '+txt(cur[0],cur[1]);
$('#k').innerHTML=[['Sales',N(s),'Money in from orders, '+t[3]+(t[3]===1?' day':' days')],['Money out',N(o),'Purchases and expenses'],['Estimated profit',N(s-o),Math.round((s-o)/s*100)+'% of sales'],['Orders',t[2],'Average '+N(Math.round(s/t[2]))+' per order']].map(function(x){return'<div class="card k"><small>'+x[0]+'</small><b>'+x[1]+'</b><span>'+x[2]+'</span></div>'}).join('')}
function draw(){
var e=b||a,first=D(vy,vm,1),lead=(first.getDay()+6)%7,n=D(vy,vm+1,0).getDate(),h='',i;
$('#mt').textContent=first.toLocaleDateString('en-NG',{month:'long',year:'numeric'});
for(i=0;i<lead;i++)h+='<span></span>';
for(i=1;i<=n;i++){var d=D(vy,vm,i),c=[];
if(same(d,a))c.push('st');if(same(d,e))c.push('en');if(d>a&&d<e)c.push('in');if(same(d,TD))c.push('td');
h+='<button type="button" data-d="'+i+'" class="'+c.join(' ')+'"'+(d>TD?' disabled':'')+' aria-label="'+d.toDateString()+'">'+i+'</button>'}
$('#dg').innerHTML=h;
$('#nm').disabled=vy===TD.getFullYear()&&vm===TD.getMonth();
var nm=pname(a,e);
$('#pre').innerHTML=PR.map(function(p){return'<li><button type="button" data-p="'+p[0]+'"'+(p[0]===nm?' aria-current="true"':'')+'>'+p[0]+'</button></li>'}).join('');
$('#pr').textContent=txt(a,e)}
function open(o){$('#pop').hidden=!o;$('#drb').setAttribute('aria-expanded',o);
if(o){a=cur[0];b=cur[1];pick=false;vy=a.getFullYear();vm=a.getMonth();draw()}}
function start(email){
$('#who').textContent=email;if(!live)$('#bn').hidden=false;
$('#dt').textContent=new Date().toLocaleDateString('en-NG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
var O=[['SAV-1042','Chinedu O.','Delivery',18500,'Paid online','Out for delivery','out'],['SAV-1041','Ibinabo A.','Pickup',12000,'Paid online','Preparing','prep'],['SAV-1040','Tamuno E.','Delivery',27500,'Cash on delivery','Pending','pending'],['SAV-1039','Ngozi U.','Delivery',9500,'Paid online','Delivered','done'],['SAV-1038','Emeka D.','Pickup',15000,'Cash collected','Delivered','done'],['SAV-1037','Preye K.','Delivery',21000,'Unpaid','Cancelled','cancel'],['SAV-1036','Ada N.','Delivery',33500,'Cash on delivery','Pending','pending']];
var S=[['Chicken',8,'kg',15],['Catfish',0,'kg',6],['Rice',22,'kg',20],['Palm oil',4,'L',10],['Tomatoes',12,'kg',10],['Plantain',40,'pcs',30]];
var Y=[['Paid online',318000,0],['Cash collected',120500,0],['Cash still with riders',48000,1]];
var low=S.filter(function(s){return s[1]<=s[3]}).length,pend=O.filter(function(o){return o[6]==='pending'}).length;
$('#ch').innerHTML='<span class="chip">'+pend+' orders waiting for confirmation</span><span class="chip">'+low+' items low or out of stock</span><span class="chip">'+N(48000)+' cash with riders</span>';
kp();
$('#ot').innerHTML=O.map(function(o){return'<tr><td><b>'+o[0]+'</b></td><td>'+o[1]+'</td><td>'+o[2]+'</td><td>'+N(o[3])+'</td><td>'+o[4]+'</td><td><span class="b '+o[6]+'">'+o[5]+'</span></td></tr>'}).join('');
$('#sk').innerHTML=S.map(function(s){var st=s[1]===0?['Out','low']:s[1]<=s[3]?['Low','low']:['OK','ok'];
return'<div><p><span>'+s[0]+'</span><span><b>'+s[1]+' '+s[2]+'</b> <span class="b '+st[1]+'">'+st[0]+'</span></span></p><div class="bar"><i class="'+(st[1]==='low'?'w':'')+'" style="width:'+Math.min(100,s[1]/(s[3]*2)*100)+'%"></i></div></div>'}).join('');
var T=Y.reduce(function(x,y){return x+y[1]},0);
$('#py').innerHTML=Y.map(function(y){return'<div><p><span>'+y[0]+'</span><b>'+N(y[1])+'</b></p><div class="bar"><i class="'+(y[2]?'w':'')+'" style="width:'+Math.round(y[1]/T*100)+'%"></i></div></div>'}).join('')}
$('#drb').addEventListener('click',function(){open($('#pop').hidden)});
$('#cn').addEventListener('click',function(){open(false)});
$('#ap').addEventListener('click',function(){cur=[a,b||a];kp();open(false)});
$('#pm').addEventListener('click',function(){var d=D(vy,vm-1,1);vy=d.getFullYear();vm=d.getMonth();draw()});
$('#nm').addEventListener('click',function(){var d=D(vy,vm+1,1);vy=d.getFullYear();vm=d.getMonth();draw()});
$('#dg').addEventListener('click',function(e){var t=e.target.closest('button');if(!t||t.disabled)return;var d=D(vy,vm,+t.dataset.d);
if(!pick){a=d;b=null;pick=true}else{if(d<a){b=a;a=d}else b=d;pick=false}draw()});
$('#pre').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
for(var i=0;i<PR.length-1;i++)if(PR[i][0]===t.dataset.p){var r=PR[i][1]();a=r[0];b=r[1];pick=false;vy=a.getFullYear();vm=a.getMonth()}draw()});
document.addEventListener('click',function(e){if(!$('#pop').hidden&&!$('.dp').contains(e.target))open(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
$('#so').addEventListener('click',function(){if(live)sb.auth.signOut().then(go);else{sessionStorage.removeItem('sav_demo');go()}});
var bg=$('#bg'),sd=$('#side');bg.addEventListener('click',function(){var o=sd.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
if(live)sb.auth.getSession().then(function(r){var s=r.data.session;s?start(s.user.email):go()});
else if(sessionStorage.getItem('sav_demo'))start('demo@savoria.example');else go();
})();
