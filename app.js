// ==== state ====
const KEY="eldawly_db_v1";
let db;
try{db=JSON.parse(localStorage.getItem(KEY))||seedData()}catch(e){db=seedData()}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
save();

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>(Number(n)||0).toLocaleString("en-US")+" ج.م";
const fdate=d=>{if(!d)return"";const p=d.split("-");return p[2]+"/"+p[1]+"/"+p[0]};
const STATUS={waiting:"في الانتظار",progress:"شغال دلوقتي",ready:"جاهز للاستلام",done:"اتسلمت"};
function cust(id){return db.customers.find(c=>c.id===id)}
function carOf(c,id){return (c.cars||[]).find(v=>v.id===id)}
function carDesc(c,id){const v=carOf(c,id);return v?v.model+" "+v.year+" • "+v.plate:"-"}
function jobTotal(j){return (j.work||[]).reduce((a,w)=>a+(+w.p||0),0)+(j.parts||[]).reduce((a,p)=>a+(+p.q||0)*(+p.p||0),0)+(+j.labor||0)}
function invJob(inv){return db.jobs.find(j=>j.id===inv.job)}
function invOfJob(j){return j.inv?db.invoices.find(i=>i.id===j.inv):null}
function monthKey(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function inMonth(ds){return ds&&ds.slice(0,7)===monthKey()}

// ==== shell ====
function shell(html,tab){
 $("#hName").textContent=db.settings.name;
 $("#hSub").textContent=db.settings.address+(db.settings.phones[0]?" • "+db.settings.phones[0]:"");
 $("#app").innerHTML=html;
 document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on",a.dataset.r===tab));
 window.scrollTo(0,0);
}
function go(h){location.hash=h}

// ==== dashboard ====
function vHome(){
 const mInv=db.invoices.filter(i=>inMonth(i.date));
 const mSum=mInv.reduce((a,i)=>a+jobTotal(invJob(i)),0);
 const paidSum=mInv.filter(i=>i.paid).reduce((a,i)=>a+jobTotal(invJob(i)),0);
 const unpaidSum=mSum-paidSum;
 const open=db.jobs.filter(j=>j.status!=="done");
 const unpaidInv=db.invoices.filter(i=>!i.paid);
 const today=new Date().toISOString().slice(0,10);
 const todayJobs=db.jobs.filter(j=>j.date===today).length;
 let h="";
 h+='<button class="btn pri fab" onclick="go(\'#/job/new\')">＋ كارت شغل جديد</button>';
 h+='<div class="grid c2">'
  +'<div class="stat"><div class="v">'+fmt(mSum)+'</div><div class="l">شغل الشهر ده</div></div>'
  +'<div class="stat ok"><div class="v">'+fmt(paidSum)+'</div><div class="l">اتحصل</div></div>'
  +'<div class="stat warn"><div class="v">'+fmt(unpaidSum)+'</div><div class="l">لسه متحصلش</div></div>'
  +'<div class="stat"><div class="v">'+open.length+'</div><div class="l">كارت شغل مفتوح</div></div>'
  +'</div>';
 if(unpaidInv.length){
  h+='<h2 class="sec">فواتير غير مدفوعة</h2>';
  unpaidInv.forEach(i=>{const j=invJob(i),c=cust(j.cust);
   h+='<div class="card tap" onclick="go(\'#/invoice/'+i.id+'\')"><div class="row between"><div><b class="t">'+esc(i.num)+'</b> <span class="muted sm">• '+esc(c.name)+'</span><div class="muted sm">'+fdate(i.date)+'</div></div><div style="text-align:left"><b class="t" style="color:var(--red)">'+fmt(jobTotal(j))+'</b><div><span class="chip unpaid">غير مدفوعة</span></div></div></div></div>';
  });
 }
 h+='<h2 class="sec">آخر كروت الشغل</h2>';
 db.jobs.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.num.localeCompare(a.num)).slice(0,5).forEach(j=>{
  const c=cust(j.cust);
  h+='<div class="card tap" onclick="go(\'#/job/'+j.id+'\')"><div class="row between"><div class="grow"><b class="t">'+j.num+'</b> <span class="muted sm">'+esc(c.name)+'</span><div class="muted sm">'+esc(carDesc(c,j.car))+'</div></div><div style="text-align:left"><b class="t">'+fmt(jobTotal(j))+'</b><div><span class="chip '+j.status+'">'+STATUS[j.status]+'</span></div></div></div></div>';
 });
 h+='<div class="muted sm" style="text-align:center;margin-top:8px">عربيات دخلت النهاردة: '+todayJobs+'</div>';
 shell(h,"home");
}

// ==== customers ====
function vCustomers(){
 let h='<div class="search"><input class="in" id="q" placeholder="ابحث بالاسم أو رقم العربية أو التليفون…" oninput="vCustomersQ(this.value)"></div>';
 h+='<button class="btn ghost fab" onclick="go(\'#/customer/new\')">＋ عميل جديد</button><div id="clist">'+custList("")+'</div>';
 shell(h,"customers");
}
function custList(q){
 q=(q||"").trim();
 let list=db.customers;
 if(q)list=list.filter(c=>c.name.includes(q)||c.phone.includes(q)||(c.cars||[]).some(v=>v.plate.includes(q)||v.model.includes(q)));
 if(!list.length)return '<div class="empty">مفيش عملاء مطابقين</div>';
 let h="";
 list.forEach(c=>{
  const jcount=db.jobs.filter(j=>j.cust===c.id).length;
  h+='<div class="card tap" onclick="go(\'#/customer/'+c.id+'\')"><div class="row"><div class="avatar">'+esc(c.name.trim()[0]||"؟")+'</div><div class="grow"><b class="t">'+esc(c.name)+'</b><div class="muted sm">'+esc(c.phone)+'</div><div class="muted sm">'+(c.cars||[]).map(v=>esc(v.model)).join("، ")+'</div></div><div class="muted sm">'+jcount+' كارت</div></div></div>';
 });
 return h;
}
function vCustomersQ(q){$("#clist").innerHTML=custList(q)}

function vCustomerNew(){
 let h='<h2 class="sec">عميل جديد</h2><div class="card">';
 h+='<label class="f">الاسم</label><input class="in" id="cn">';
 h+='<label class="f">رقم التليفون</label><input class="in" id="cp" inputmode="tel">';
 h+='<div class="divider"></div><b class="t sm">العربية</b>';
 h+='<label class="f">الموديل</label><input class="in" id="vm" placeholder="مثال: تويوتا كورولا">';
 h+='<label class="f">الموديل سنة</label><input class="in" id="vy" inputmode="numeric" placeholder="2020">';
 h+='<label class="f">رقم اللوحة</label><input class="in" id="vp" placeholder="4561 ط ر أ">';
 h+='<button class="btn pri block" style="margin-top:12px" onclick="saveCustomer()">حفظ العميل</button></div>';
 shell(h,"customers");
}
function saveCustomer(){
 const n=$("#cn").value.trim();if(!n)return alert("اكتب اسم العميل");
 const c={id:"c"+(++db.seq.cust)+"_"+Date.now(),name:n,phone:$("#cp").value.trim(),cars:[]};
 const vm=$("#vm").value.trim();
 if(vm)c.cars.push({id:"v"+Date.now(),model:vm,year:$("#vy").value.trim(),plate:$("#vp").value.trim()});
 db.customers.push(c);save();go("#/customer/"+c.id);
}
function vCustomer(id){
 const c=cust(id);if(!c)return go("#/customers");
 let h='<div class="card"><div class="row"><div class="avatar">'+esc(c.name[0])+'</div><div class="grow"><b class="t" style="font-size:17px">'+esc(c.name)+'</b><div class="muted">'+esc(c.phone)+'</div></div><a class="btn ghost sm" href="tel:'+esc(c.phone)+'">اتصل</a></div></div>';
 h+='<h2 class="sec">العربيات</h2>';
 (c.cars||[]).forEach(v=>{
  h+='<div class="card"><b class="t">'+esc(v.model)+' '+esc(v.year)+'</b><div class="muted sm">اللوحة: '+esc(v.plate)+'</div></div>';
 });
 h+='<button class="btn ghost fab" onclick="go(\'#/job/new?cust='+c.id+'\')">＋ كارت شغل للعميل ده</button>';
 const jobs=db.jobs.filter(j=>j.cust===id).sort((a,b)=>b.date.localeCompare(a.date));
 if(jobs.length){h+='<h2 class="sec">كروت الشغل</h2>';
  jobs.forEach(j=>{h+='<div class="card tap" onclick="go(\'#/job/'+j.id+'\')"><div class="row between"><div><b class="t">'+j.num+'</b><div class="muted sm">'+fdate(j.date)+'</div></div><span class="chip '+j.status+'">'+STATUS[j.status]+'</span></div></div>'});
 }
 shell(h,"customers");
}
