function seedData(){
return {
settings:{name:"المركز الدولي لصيانة السيارات",address:"الزقازيق - الشرقية",phones:["01000000000"],services:["ميكانيكا عامة","كهرباء سيارات","عفشة وفرامل","تكييف وتبريد","سمكرة وبوية","غيار زيت وصيانة دورية"]},
seq:{job:1027,inv:206,cust:7},
customers:[
{id:"c1",name:"أحمد عبد العزيز",phone:"01002345678",cars:[{id:"v1",model:"تويوتا كورولا",year:"2019",plate:"4561 ط ر أ"}]},
{id:"c2",name:"محمود السيد إبراهيم",phone:"01011234567",cars:[{id:"v2",model:"هيونداي النترا",year:"2021",plate:"7892 ن ع س"}]},
{id:"c3",name:"شريف مصطفى",phone:"01098765432",cars:[{id:"v3",model:"نيسان صني",year:"2018",plate:"3214 ص م ن"}]},
{id:"c4",name:"سارة محمود",phone:"01123456789",cars:[{id:"v4",model:"كيا سيراتو",year:"2020",plate:"6543 ك س ر"}]},
{id:"c5",name:"محسن عبد الحميد",phone:"01145678901",cars:[{id:"v5",model:"شيفروليه لانوس",year:"2015",plate:"9856 ل ن س"}]},
{id:"c6",name:"شركة الأمل للنقل",phone:"01055512345",cars:[{id:"v6",model:"سكودا أوكتافيا",year:"2022",plate:"1478 س ك ط"},{id:"v7",model:"شيفروليه نقل N300",year:"2020",plate:"2580 ن ق ل"}]}
],
jobs:[
{id:"j1",num:"JC-1021",cust:"c1",car:"v1",date:"2026-12-01",due:"2026-12-01",status:"done",
 work:[{d:"غيار زيت موتور + فلتر زيت",p:850},{d:"فلتر هواء",p:250}],
 parts:[],labor:150,notes:"زيت شل هيلكس 10W40",inv:"i1"},
{id:"j2",num:"JC-1022",cust:"c2",car:"v2",date:"2026-12-02",due:"2026-12-04",status:"ready",
 work:[{d:"تيل فرامل أمامي",p:950},{d:"سيرفيس فرامل كامل",p:200}],
 parts:[],labor:250,notes:"العميلة هتيجي تستلم آخر النهاردة",inv:"i2"},
{id:"j3",num:"JC-1023",cust:"c6",car:"v6",date:"2026-12-03",due:"2026-12-06",status:"progress",
 work:[{d:"مساعدين خلفي (كايابا) - زوجي",p:2400},{d:"جلد عفشة",p:450}],
 parts:[],labor:350,notes:"",inv:null},
{id:"j4",num:"JC-1024",cust:"c4",car:"v4",date:"2026-12-04",due:"2026-12-07",status:"waiting",
 work:[{d:"كمبروسر تكييف",p:1800},{d:"شحن فريون",p:300}],
 parts:[],labor:0,notes:"في انتظار وصول الكمبروسر",inv:null},
{id:"j5",num:"JC-1025",cust:"c3",car:"v3",date:"2026-11-28",due:"2026-11-29",status:"done",
 work:[{d:"بطارية فارتا 70 أمبير",p:2450},{d:"فحص دينامو",p:300}],
 parts:[],labor:0,notes:"",inv:"i3"},
{id:"j6",num:"JC-1026",cust:"c5",car:"v5",date:"2026-12-04",due:"2026-12-09",status:"waiting",
 work:[{d:"رش رفرف يمين + صلح صدمة",p:1800}],
 parts:[],labor:0,notes:"",inv:null},
{id:"j7",num:"JC-1027",cust:"c6",car:"v7",date:"2026-12-04",due:"2026-12-05",status:"progress",
 work:[{d:"خرط أقراص فرامل أمامية",p:900}],
 parts:[{n:"تيل فرامل أمامي",q:1,p:750},{n:"زيت فرامل DOT4",q:1,p:120}],labor:230,notes:"عربية نقل - مستعجلة",inv:null}
],
invoices:[
{id:"i1",num:"INV-205",job:"j1",date:"2026-12-01",paid:true},
{id:"i2",num:"INV-206",job:"j2",date:"2026-12-04",paid:false},
{id:"i3",num:"INV-203",job:"j5",date:"2026-11-29",paid:true}
]
};
}
