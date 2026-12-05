// ==== jobs ====
function vJobs(filter){
 filter=filter||"open";
 const stBtn=(k,l)=>'<button class="btn sm '+(filter===k?"pri":"ghost")+'" onclick="vJobs(\''+k+'\')">'+l+'</button>';
 let h='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">'+stBtn("open","مفتوحة")+stBtn("waiting","في الانتظار")+stBtn("progress","شغال")+stBtn("ready","جاهز")+stBtn("done","اتسلمت")+stBtn("all","الكل")+'</div>';
 h+='<button class="btn pri fab" onclick="go(\'#/job/new\')">＋ كارت شغل جديد</button>';
 let list=db.jobs.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.num.localeCompare(a.num));
 if(filter==="open")list=list.filter(j=>j.status!=="done");
 else if(filter!=="all")list=list.filter(j=>j.status===filter);
 if(!list.length)h+='<div class="empty">مفيش كروت هنا</div>';
 list.forEach(j=>{
  const c=cust(j.cust);
  h+='<div class="card tap" onclick="go(\'#/job/'+j.id+'\')"><div class="row between"><div class="grow"><b class="t">'+j.num+'</b> <span class="muted sm">'+esc(c.name)+'</span><div class="muted sm">'+esc(carDesc(c,j.car))+'</div><div class="muted sm">التسليم: '+fdate(j.due)+'</div></div><div style="text-align:left"><b class="t">'+fmt(jobTotal(j))+'</b><div><span class="chip '+j.status+'">'+STATUS[j.status]+'</span></div></div></div></div>';
 });
 shell(h,"jobs");
}

function vJobNew(presetCust){
 let h='<h2 class="sec">كارت شغل جديد</h2><div class="card">';
 h+='<label class="f">العميل</label><select class="in" id="jc" onchange="jobCarOpts()"><option value="">— اختار العميل —</option>';
 db.customers.forEach(c=>{h+='<option value="'+c.id+'"'+(presetCust===c.id?" selected":"")+'>'+esc(c.name)+'</option>'});
 h+='</select>';
 h+='<label class="f">العربية</label><select class="in" id="jv"></select>';
 h+='<div id="newcar" style="display:none"><input class="in" id="jvnew" placeholder="موديل العربية + اللوحة (مثال: كيا سبورتاج 2022 - 1234 ك ر م)"></div>';
 h+='<div class="divider"></div><b class="t sm">الشغل المطلوب</b><div id="wlines"></div>';
 h+='<button class="addl" onclick="addWLine()">＋ سطر شغل</button>';
 h+='<div class="divider"></div><b class="t sm">قطع الغيار</b><div id="plines"></div>';
 h+='<button class="addl" onclick="addPLine()">＋ قطعة غيار</button>';
 h+='<label class="f">أجرة الشغل (ج.م)</label><input class="in" id="jl" inputmode="numeric" value="0">';
 h+='<label class="f">تاريخ التسليم</label><input class="in" id="jd" type="date">';
 h+='<label class="f">ملاحظات</label><textarea class="in" id="jn"></textarea>';
 h+='<button class="btn pri block" style="margin-top:12px" onclick="saveJob()">حفظ كارت الشغل</button></div>';
 shell(h,"jobs");
 const t=new Date();$("#jd").value=new Date(t.getTime()+2*864e5).toISOString().slice(0,10);
 jobCarOpts();addWLine();
}
function jobCarOpts(){
 const c=cust($("#jc").value),s=$("#jv");let o="";
 if(c)(c.cars||[]).forEach(v=>{o+='<option value="'+v.id+'">'+esc(v.model+" "+v.year+" • "+v.plate)+'</option>'});
 o+='<option value="_new">＋ عربية جديدة</option>';
 s.innerHTML=o;
 $("#newcar").style.display="none";
 s.onchange=()=>{$("#newcar").style.display=s.value==="_new"?"block":"none"};
}
function addWLine(){const d=document.createElement("div");d.className="lrow";d.innerHTML='<input class="in" placeholder="الوصف (مثال: تغيير زيت)"><input class="in num" inputmode="numeric" placeholder="السعر"><button class="xbtn" onclick="this.parentNode.remove()">×</button>';$("#wlines").appendChild(d)}
function addPLine(){const d=document.createElement("div");d.className="lrow";d.innerHTML='<input class="in" placeholder="اسم القطعة"><input class="in qty" inputmode="numeric" placeholder="عدد" value="1"><input class="in num" inputmode="numeric" placeholder="سعر الوحدة"><button class="xbtn" onclick="this.parentNode.remove()">×</button>';$("#plines").appendChild(d)}
function saveJob(){
 const cid=$("#jc").value;if(!cid)return alert("اختار العميل");
 let vid=$("#jv").value;
 if(vid==="_new"){const t=$("#jvnew").value.trim();if(!t)return alert("اكتب بيانات العربية");vid="v"+Date.now();cust(cid).cars.push({id:vid,model:t,year:"",plate:""})}
 const work=[],parts=[];
 document.querySelectorAll("#wlines .lrow").forEach(r=>{const i=r.querySelectorAll("input");if(i[0].value.trim())work.push({d:i[0].value.trim(),p:+i[1].value||0})});
 document.querySelectorAll("#plines .lrow").forEach(r=>{const i=r.querySelectorAll("input");if(i[0].value.trim())parts.push({n:i[0].value.trim(),q:+i[1].value||1,p:+i[2].value||0})});
 if(!work.length&&!parts.length)return alert("ضيف سطر شغل أو قطعة غيار واحدة على الأقل");
 const j={id:"j"+Date.now(),num:"JC-"+(++db.seq.job),cust:cid,car:vid,date:new Date().toISOString().slice(0,10),due:$("#jd").value,status:"waiting",work:work,parts:parts,labor:+$("#jl").value||0,notes:$("#jn").value.trim(),inv:null};
 db.jobs.push(j);save();
 const c=cust(cid);
 notify("كارت شغل جديد "+j.num,c.name+" — "+carDesc(c,vid));
 go("#/job/"+j.id);
}
function vJob(id){
 const j=db.jobs.find(x=>x.id===id);if(!j)return go("#/jobs");
 const c=cust(j.cust);const inv=invOfJob(j);
 let h='<div class="card"><div class="row between"><b class="t" style="font-size:17px">'+j.num+'</b><span class="chip '+j.status+'">'+STATUS[j.status]+'</span></div>';
 h+='<div class="muted sm" style="margin-top:4px">دخلت: '+fdate(j.date)+' • التسليم: '+fdate(j.due)+'</div>';
 h+='<div class="divider"></div>';
 h+='<div class="kv"><span class="muted">العميل</span><b>'+esc(c.name)+'</b></div>';
 h+='<div class="kv"><span class="muted">تليفون</span><a href="tel:'+esc(c.phone)+'">'+esc(c.phone)+'</a></div>';
 h+='<div class="kv"><span class="muted">العربية</span><b>'+esc(carDesc(c,j.car))+'</b></div></div>';
 h+='<div class="card"><b class="t sm">الشغل المطلوب</b><table class="lines"><tr><th>البيان</th><th class="numcell">القيمة</th></tr>';
 (j.work||[]).forEach(w=>{h+='<tr><td>'+esc(w.d)+'</td><td class="numcell">'+fmt(w.p)+'</td></tr>'});
 (j.parts||[]).forEach(p=>{h+='<tr><td>'+esc(p.n)+' × '+p.q+'</td><td class="numcell">'+fmt(p.q*p.p)+'</td></tr>'});
 if(+j.labor)h+='<tr><td>أجرة الشغل</td><td class="numcell">'+fmt(j.labor)+'</td></tr>';
 h+='</table><div class="tot"><span>الإجمالي</span><span>'+fmt(jobTotal(j))+'</span></div>';
 if(j.notes)h+='<div class="muted sm" style="margin-top:6px">ملاحظات: '+esc(j.notes)+'</div>';
 h+='</div>';
 h+='<div class="card noprint"><b class="t sm">تغيير الحالة</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">';
 Object.keys(STATUS).forEach(k=>{h+='<button class="btn sm '+(j.status===k?"pri":"ghost")+'" onclick="setStatus(\''+j.id+'\',\''+k+'\')">'+STATUS[k]+'</button>'});
 h+='</div></div>';
 if(inv)h+='<button class="btn ghost block" onclick="go(\'#/invoice/'+inv.id+'\')">عرض الفاتورة '+inv.num+'</button>';
 else h+='<button class="btn green block" onclick="makeInvoice(\''+j.id+'\')">إصدار فاتورة</button>';
 shell(h,"jobs");
}
function setStatus(id,st){const j=db.jobs.find(x=>x.id===id);j.status=st;save();vJob(id)}

// ==== invoices ====
function vInvoices(){
 let h='<button class="btn ghost fab" onclick="go(\'#/jobs\')">الفواتير بتطلع من كارت الشغل ←</button>';
 const list=db.invoices.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.num.localeCompare(a.num));
 if(!list.length)h+='<div class="empty">مفيش فواتير لسه</div>';
 list.forEach(i=>{
  const j=invJob(i),c=cust(j.cust);
  h+='<div class="card tap" onclick="go(\'#/invoice/'+i.id+'\')"><div class="row between"><div><b class="t">'+esc(i.num)+'</b> <span class="muted sm">'+esc(c.name)+'</span><div class="muted sm">'+fdate(i.date)+' • '+j.num+'</div></div><div style="text-align:left"><b class="t">'+fmt(jobTotal(j))+'</b><div><span class="chip '+(i.paid?"paid":"unpaid")+'">'+(i.paid?"مدفوعة":"غير مدفوعة")+'</span></div></div></div></div>';
 });
 shell(h,"invoices");
}
function makeInvoice(jid){
 const j=db.jobs.find(x=>x.id===jid);
 const inv={id:"i"+Date.now(),num:"INV-"+(++db.seq.inv),job:jid,date:new Date().toISOString().slice(0,10),paid:false};
 db.invoices.push(inv);j.inv=inv.id;save();
 go("#/invoice/"+inv.id);
}
function vInvoice(id){
 const i=db.invoices.find(x=>x.id===id);if(!i)return go("#/invoices");
 const j=invJob(i),c=cust(j.cust),s=db.settings;
 let h='<div class="inv"><div class="head"><div class="n">'+esc(s.name)+'</div><div class="muted sm">'+esc(s.address)+(s.phones.length?' • '+s.phones.map(esc).join(' - '):'')+'</div></div>';
 h+='<div class="demoprint">بيانات تجريبية — للعرض فقط</div>';
 h+='<div class="kv"><span class="muted">رقم الفاتورة</span><b>'+esc(i.num)+'</b></div>';
 h+='<div class="kv"><span class="muted">التاريخ</span><b>'+fdate(i.date)+'</b></div>';
 h+='<div class="kv"><span class="muted">كارت الشغل</span><b>'+j.num+'</b></div>';
 h+='<div class="kv"><span class="muted">العميل</span><b>'+esc(c.name)+'</b></div>';
 h+='<div class="kv"><span class="muted">العربية</span><b>'+esc(carDesc(c,j.car))+'</b></div>';
 h+='<div class="divider"></div><table class="lines"><tr><th>البيان</th><th>العدد</th><th class="numcell">القيمة</th></tr>';
 (j.work||[]).forEach(w=>{h+='<tr><td>'+esc(w.d)+'</td><td>1</td><td class="numcell">'+fmt(w.p)+'</td></tr>'});
 (j.parts||[]).forEach(p=>{h+='<tr><td>'+esc(p.n)+'</td><td>'+p.q+'</td><td class="numcell">'+fmt(p.q*p.p)+'</td></tr>'});
 if(+j.labor)h+='<tr><td>أجرة الشغل</td><td>1</td><td class="numcell">'+fmt(j.labor)+'</td></tr>';
 h+='</table><div class="tot"><span>الإجمالي</span><span>'+fmt(jobTotal(j))+'</span></div>';
 h+='<div style="text-align:center;margin-top:10px"><span class="chip '+(i.paid?"paid":"unpaid")+'">'+(i.paid?"مدفوعة ✓":"غير مدفوعة")+'</span></div>';
 h+='<div class="muted sm" style="text-align:center;margin-top:12px">شكراً لتعاملكم معنا</div></div>';
 h+='<div class="row noprint" style="gap:8px;margin-top:10px">';
 h+='<button class="btn '+(i.paid?"ghost":"green")+' grow" onclick="togglePaid(\''+i.id+'\')">'+(i.paid?"إلغاء الدفع":"اتدفعت ✓")+'</button>';
 h+='<button class="btn pri grow" onclick="window.print()">طباعة</button></div>';
 h+='<button class="btn ghost block noprint" style="margin-top:8px" onclick="go(\'#/job/'+j.id+'\')">رجوع لكارت الشغل</button>';
 shell(h,"invoices");
}
function togglePaid(id){const i=db.invoices.find(x=>x.id===id);i.paid=!i.paid;save();vInvoice(id)}

// ==== settings ====
function vSettings(){
 const s=db.settings;
 let h='<h2 class="sec">بيانات المركز</h2><div class="card">';
 h+='<label class="f">اسم المركز</label><input class="in" id="sn" value="'+esc(s.name)+'">';
 h+='<label class="f">العنوان</label><input class="in" id="sa" value="'+esc(s.address)+'">';
 h+='<label class="f">أرقام التليفون (افصل بينها بفاصلة)</label><input class="in" id="sp" value="'+esc(s.phones.join("، "))+'">';
 h+='<label class="f">الخدمات (افصل بينها بفاصلة)</label><textarea class="in" id="ss">'+esc(s.services.join("، "))+'</textarea>';
 h+='<button class="btn pri block" style="margin-top:12px" onclick="saveSettings()">حفظ البيانات</button></div>';
 h+='<div class="card"><b class="t sm">الخدمات الحالية</b><div class="muted sm" style="margin-top:4px">'+s.services.map(esc).join(" • ")+'</div></div>';
 h+='<h2 class="sec">التطبيق</h2><div class="card">';
 h+='<button class="btn pri block" id="installBtn" style="display:none;margin-bottom:8px">تثبيت التطبيق على الموبايل</button>';
 h+='<button class="btn ghost block" style="margin-bottom:8px" onclick="askNotif()">تفعيل الإشعارات</button>';
 h+='<div class="muted sm" id="notifState"></div></div>';
 h+='<div class="card"><button class="btn ghost block" onclick="resetDemo()">استعادة البيانات التجريبية</button></div>';
 shell(h,"settings");
 setupInstall();notifState();
}
function saveSettings(){
 db.settings.name=$("#sn").value.trim()||db.settings.name;
 db.settings.address=$("#sa").value.trim();
 db.settings.phones=$("#sp").value.split(/[،,]/).map(x=>x.trim()).filter(Boolean);
 db.settings.services=$("#ss").value.split(/[،,]/).map(x=>x.trim()).filter(Boolean);
 save();document.title=db.settings.name;vSettings();alert("اتحفظت البيانات");
}
function resetDemo(){if(confirm("هيمسح أي تعديلات ويرجع البيانات التجريبية. متأكد؟")){db=seedData();save();go("#/");route()}}

// ==== install + notifications ====
let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;const b=$("#installBtn");if(b)b.style.display="block"});
function setupInstall(){const b=$("#installBtn");if(!b)return;if(deferredPrompt)b.style.display="block";b.onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;b.style.display="none"}}
function notifState(){const el=$("#notifState");if(!el)return;if(!("Notification" in window)){el.textContent="المتصفح ده مش بيدعم إشعارات";return}el.textContent="حالة الإشعارات: "+(Notification.permission==="granted"?"مفعلة ✓":Notification.permission==="denied"?"مرفوضة من المتصفح":"لسه متفعلتش")}
async function askNotif(){
 if(!("Notification" in window))return alert("المتصفح ده مش بيدعم إشعارات");
 const p=await Notification.requestPermission();notifState();
 if(p==="granted")notify("الإشعارات اشتغلت ✓","هيوصلك إشعار لما يحصل حاجة جديدة في المركز");
}
function notify(title,body){
 if(!("Notification" in window)||Notification.permission!=="granted")return;
 const o={body:body,icon:"icon-192.png",badge:"icon-192.png",dir:"rtl",lang:"ar"};
 if(navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(r=>r.showNotification(title,o)).catch(()=>new Notification(title,o))}
 else new Notification(title,o);
}

// ==== router + boot ====
function route(){
 const h=location.hash||"#/";const p=h.slice(2).split("?")[0].split("/");
 const q=(h.split("?")[1]||"");const cust=new URLSearchParams(q).get("cust");
 if(p[0]===""||p[0]==="home")return vHome();
 if(p[0]==="customers")return vCustomers();
 if(p[0]==="customer"&&p[1]==="new")return vCustomerNew();
 if(p[0]==="customer")return vCustomer(p[1]);
 if(p[0]==="jobs")return vJobs();
 if(p[0]==="job"&&p[1]==="new")return vJobNew(cust);
 if(p[0]==="job")return vJob(p[1]);
 if(p[0]==="invoices")return vInvoices();
 if(p[0]==="invoice")return vInvoice(p[1]);
 if(p[0]==="settings")return vSettings();
 vHome();
}
window.addEventListener("hashchange",route);
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
document.title=db.settings.name;
route();
