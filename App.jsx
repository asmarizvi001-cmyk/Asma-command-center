import { useState, useEffect, useRef } from "react";

const C = {
  bg:"#0f0e17",card:"#1a1828",border:"#2d2b45",
  accent:"#f4845f",mint:"#a7c5bd",gold:"#e8c99a",
  text:"#fffffe",muted:"#9991b0",danger:"#e06c75",
  success:"#98c379",warn:"#e5c07b",purple:"#c678dd",
};
const ss = {
  app:{fontFamily:"'Lora',Georgia,serif",background:C.bg,minHeight:"100vh",color:C.text,maxWidth:500,margin:"0 auto",paddingBottom:24},
  card:{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:16,marginBottom:12},
  ttl:{fontSize:11,fontWeight:"bold",color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:10},
  row:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},
  btn:(v)=>({padding:"8px 16px",borderRadius:10,border:v==="ghost"?`1px solid ${C.border}`:"none",background:v==="primary"?C.accent:v==="success"?C.success:v==="danger"?C.danger:"transparent",color:v==="ghost"?C.muted:"#fff",fontSize:12,fontFamily:"'Lora',serif",cursor:"pointer",fontWeight:"bold"}),
  inp:{background:"#252336",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 12px",color:C.text,fontFamily:"'Lora',serif",fontSize:13,width:"100%",boxSizing:"border-box",outline:"none"},
  tag:(col)=>({display:"inline-block",padding:"2px 9px",borderRadius:99,background:col+"22",color:col,fontSize:11,fontWeight:"bold",border:`1px solid ${col}44`}),
  alert:(col)=>({background:col+"18",border:`1px solid ${col}44`,borderRadius:12,padding:"10px 14px",marginBottom:10,color:col,fontSize:13,lineHeight:1.5}),
  cb:{width:18,height:18,accentColor:C.accent,cursor:"pointer",flexShrink:0},
  bar:{height:8,background:C.border,borderRadius:99,overflow:"hidden",marginTop:8},
  div:{height:1,background:C.border,margin:"10px 0"},
};

const TODAY_IDX = new Date().getDay();
const TODAY = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][TODAY_IDX];
const TODAY_DATE = new Date().getDate();
const TODAY_MONTH = new Date().getMonth()+1;
const fmt=(d)=>d?new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"—";
const daysSince=(d)=>d?Math.floor((Date.now()-new Date(d))/(1000*60*60*24)):999;
const greet=()=>{const h=new Date().getHours();return h<12?"Good Morning ☀️":h<17?"Good Afternoon 🌤️":"Good Evening 🌙";};
const NOW=new Date("2026-05-23T10:00:00").toISOString();

// ── SMART REMINDERS ───────────────────────────────────────────────
const getReminders=()=>{
  const reminders=[];
  const h=new Date().getHours();
  const d=new Date().getDate();
  const m=new Date().getMonth()+1;
  const day=new Date().getDay(); // 0=Sun,4=Thu

  // Berberine before dinner - remind around 8 PM
  if(h>=19&&h<21) reminders.push({type:"warn",msg:"⏰ Take Berberine now — 30 mins before dinner! 🌿"});
  // After dinner supplements
  if(h>=20&&h<22) reminders.push({type:"mint",msg:"💊 After dinner: Hair-Skin tablet + Magnesium + Montair LC"});
  // Vitamin D every Thursday for all 3
  if(day===4) reminders.push({type:"purple",msg:"☀️ Thursday Vitamin D day — you, Zoya, Ayat & Ammi all need it!"});
  // B12 from 1 June
  if(m>=6) reminders.push({type:"gold",msg:"🔬 B12 strip today — let it dissolve under your tongue 💛"});
  // Zoya school starts 25 May
  if(m===5&&d===24) reminders.push({type:"accent",msg:"🎒 Zoya starts school TOMORROW (25 May)! Tiffin + bag ready?"});
  if(m===5&&d===25) reminders.push({type:"success",msg:"🎒 First day of school for Zoya today! Tiffin packed? ✅"});
  // Ayat school starts 27 May
  if(m===5&&d===26) reminders.push({type:"accent",msg:"🎒 Ayat starts school TOMORROW (27 May)! Bag & tiffin ready?"});
  if(m===5&&d===27) reminders.push({type:"success",msg:"🎒 First day of school for Ayat today! 🌸"});
  // Kannada class confirmation - remind a few days before 1 June
  if(m===5&&d>=28) reminders.push({type:"warn",msg:"📞 Reminder: Confirm Ayat's Kannada class with teacher before 1st June!"});
  if(m===6&&d===1) reminders.push({type:"accent",msg:"📚 Ayat's Kannada classes start TODAY! And your B12 strip starts today too 💛"});
  // Mom's meds restock - remind mid-month
  if(d===15) reminders.push({type:"warn",msg:"💊 Time to restock Ammi's meds — Sugar meds + Placida. Check levels now."});
  // Blood tests July
  if(m===6&&d>=25) reminders.push({type:"purple",msg:"🩸 Reminder: Book blood tests for Zoya, you & Ammi in July!"});
  if(m===7&&d<=5) reminders.push({type:"danger",msg:"🩸 Book blood tests NOW — Zoya, you & Ammi. Don't delay this one!"});
  // Zoya tuition fees reminder
  if(d===1) reminders.push({type:"warn",msg:"💸 Monthly fees due: Zoya tuition ₹5,000 + Both kids total ₹7,000"});

  return reminders;
};

const TIFFIN_ITEMS=[
  "Whole wheat bread / roti","Brown rice (pre-cooked)","Boiled eggs","Paneer cubes","Curd / hung curd",
  "Cherry tomatoes","Cucumber slices","Carrot sticks","Fruit (apple, banana, grapes)","Nuts & seeds mix",
  "Cheese slices","Peanut butter","Hummus","Sprouts","Oat energy balls (prep Sunday)",
];
const TIFFIN_PANTRY=[
  "Whole wheat bread","Brown rice","Eggs","Paneer","Curd","Cherry tomatoes","Cucumber","Carrots",
  "Mixed fruits","Mixed nuts & seeds","Cheese slices","Peanut butter","Hummus","Sprouts","Oats (for energy balls)",
  "Sandwich spreads","Lemon","Salt & pepper","Tiffin boxes (clean & ready)","Ice packs for tiffin",
];

const PANTRY_INIT=[
  {n:"Rice (Basmati)",cat:"Grains",h:true,restocked:null},
  {n:"Rice (Regular)",cat:"Grains",h:true,restocked:null},
  {n:"Atta (Wheat Flour)",cat:"Grains",h:true,restocked:NOW},
  {n:"Whole wheat bread",cat:"Grains",h:false,restocked:null},
  {n:"Maida",cat:"Grains",h:true,restocked:null},
  {n:"Poha",cat:"Grains",h:true,restocked:null},
  {n:"Oats",cat:"Grains",h:false,restocked:null},
  {n:"Sooji",cat:"Grains",h:true,restocked:null},
  {n:"Brown rice",cat:"Grains",h:false,restocked:null},
  {n:"Toor Dal",cat:"Dal & Protein",h:true,restocked:null},
  {n:"Moong Dal",cat:"Dal & Protein",h:false,restocked:null},
  {n:"Chana Dal",cat:"Dal & Protein",h:true,restocked:null},
  {n:"Rajma",cat:"Dal & Protein",h:false,restocked:null},
  {n:"Chole",cat:"Dal & Protein",h:true,restocked:null},
  {n:"Eggs",cat:"Dal & Protein",h:true,restocked:null},
  {n:"Paneer",cat:"Dal & Protein",h:false,restocked:null},
  {n:"Sprouts",cat:"Dal & Protein",h:false,restocked:null},
  {n:"Cooking Oil",cat:"Oils",h:true,restocked:null},
  {n:"Ghee",cat:"Oils",h:false,restocked:null},
  {n:"Salt",cat:"Oils",h:true,restocked:null},
  {n:"Sugar",cat:"Oils",h:false,restocked:null},
  {n:"Jaggery",cat:"Oils",h:true,restocked:null},
  {n:"Peanut butter",cat:"Oils",h:false,restocked:null},
  {n:"Hummus",cat:"Oils",h:false,restocked:null},
  {n:"Haldi",cat:"Spices",h:true,restocked:null},
  {n:"Jeera",cat:"Spices",h:true,restocked:null},
  {n:"Rai",cat:"Spices",h:true,restocked:null},
  {n:"Red Chilli Powder",cat:"Spices",h:false,restocked:null},
  {n:"Coriander Powder",cat:"Spices",h:true,restocked:null},
  {n:"Garam Masala",cat:"Spices",h:false,restocked:null},
  {n:"Chai Masala",cat:"Spices",h:true,restocked:null},
  {n:"Ginger-Garlic Paste",cat:"Spices",h:false,restocked:null},
  {n:"Onions",cat:"Fresh",h:false,restocked:null},
  {n:"Tomatoes",cat:"Fresh",h:true,restocked:null},
  {n:"Potatoes",cat:"Fresh",h:true,restocked:null},
  {n:"Cherry tomatoes",cat:"Fresh",h:false,restocked:null},
  {n:"Cucumber",cat:"Fresh",h:false,restocked:null},
  {n:"Carrots",cat:"Fresh",h:false,restocked:null},
  {n:"Garlic",cat:"Fresh",h:false,restocked:null},
  {n:"Ginger",cat:"Fresh",h:true,restocked:null},
  {n:"Lemons",cat:"Fresh",h:false,restocked:null},
  {n:"Bananas",cat:"Fresh",h:false,restocked:null},
  {n:"Apples",cat:"Fresh",h:false,restocked:null},
  {n:"Seasonal veggies",cat:"Fresh",h:false,restocked:null},
  {n:"Milk",cat:"Dairy",h:false,restocked:null},
  {n:"Curd / Yogurt",cat:"Dairy",h:true,restocked:null},
  {n:"Hung curd",cat:"Dairy",h:false,restocked:null},
  {n:"Butter",cat:"Dairy",h:false,restocked:null},
  {n:"Cheese slices",cat:"Dairy",h:false,restocked:null},
  {n:"Biscuits / Cookies",cat:"Snacks",h:true,restocked:null},
  {n:"Namkeen",cat:"Snacks",h:false,restocked:null},
  {n:"Mixed nuts & seeds",cat:"Snacks",h:true,restocked:null},
  {n:"Tea (Chai patti)",cat:"Drinks",h:true,restocked:NOW},
  {n:"Coffee",cat:"Drinks",h:false,restocked:null},
  {n:"Packaged Juice",cat:"Drinks",h:false,restocked:null},
  {n:"Dishwash liquid",cat:"Household",h:true,restocked:null},
  {n:"Detergent",cat:"Household",h:false,restocked:null},
  {n:"Floor cleaner",cat:"Household",h:true,restocked:null},
  {n:"Toilet cleaner",cat:"Household",h:false,restocked:null},
  {n:"Tissue / Paper towels",cat:"Household",h:true,restocked:null},
  {n:"Garbage bags",cat:"Household",h:false,restocked:null},
  {n:"Hand wash",cat:"Household",h:true,restocked:null},
  {n:"Sanitizer",cat:"Household",h:true,restocked:null},
  {n:"Tiffin boxes (clean)",cat:"Household",h:false,restocked:null},
  {n:"Ice packs for tiffin",cat:"Household",h:false,restocked:null},
  {n:"Cat Food (wet)",cat:"Cat 🐱",h:true,restocked:NOW},
  {n:"Cat Food (dry)",cat:"Cat 🐱",h:true,restocked:null},
  {n:"Cat Litter",cat:"Cat 🐱",h:true,restocked:null},
  {n:"Cat treats",cat:"Cat 🐱",h:false,restocked:null},
  // Supplements & Meds
  {n:"Berberine (You)",cat:"Supplements",h:false,restocked:null},
  {n:"Hair Skin Nails tablet (You)",cat:"Supplements",h:false,restocked:null},
  {n:"Magnesium (You)",cat:"Supplements",h:false,restocked:null},
  {n:"Montair LC (You)",cat:"Supplements",h:false,restocked:null},
  {n:"B12 strips (You)",cat:"Supplements",h:false,restocked:null},
  {n:"Vitamin D (You + Girls)",cat:"Supplements",h:false,restocked:null},
  {n:"Ammi sugar meds",cat:"Supplements",h:false,restocked:null},
  {n:"Placida (Ammi)",cat:"Supplements",h:false,restocked:null},
  {n:"Paracetamol",cat:"Medicines",h:true,restocked:null},
  {n:"Antacid",cat:"Medicines",h:false,restocked:null},
  {n:"Band-aids / First aid",cat:"Medicines",h:true,restocked:null},
  {n:"Sanitary pads",cat:"Medicines",h:false,restocked:null},
  {n:"Shampoo",cat:"Medicines",h:true,restocked:null},
  {n:"Hair oil",cat:"Medicines",h:false,restocked:null},
  {n:"Moisturiser / Sunscreen",cat:"Medicines",h:true,restocked:null},
  {n:"Nail File & Cuticle Trimmer",cat:"Medicines",h:true,restocked:NOW},
];

const INIT={
  steps:0,stepGoal:8000,mood:null,water:0,igUsed:0,igLimit:20,
  expenses:[
    {l:"Zepto order (Atta, Tea, Cat food, Nail file)",a:"575",cat:"Groceries",id:1748000000001,date:"23/5/2026"},
    {l:"Zoya tuition — Scapia card",a:"5000",cat:"Kids",id:1748000000002,date:"23/5/2026"},
  ],
  debts:[
    {l:"Ayat tuition (remaining from ₹7,000 total)",a:"2000",due:"1st of every month",id:2},
    {l:"Scapia card bill (tuition ₹5,000 + Zepto ₹575)",a:"5575",due:"Next billing cycle",id:3},
  ],
  salary:{monthly:0},
  pantry:PANTRY_INIT,
  grocery:[],
  meals:{
    Mon:{b:"Oats + banana",l:"Dal + brown rice + salad",d:"Grilled chicken + veggies",t1:"Paneer sandwich + fruit",t2:"Curd rice + cucumber"},
    Tue:{b:"Boiled eggs + toast",l:"Rajma + roti + curd",d:"Clear soup + bread",t1:"Pasta salad + nuts",t2:"Upma + juice"},
    Wed:{b:"Poha + tea",l:"Chole + rice",d:"Stir-fry veggies + tofu",t1:"Paratha + hung curd",t2:"Veg sandwich"},
    Thu:{b:"Smoothie bowl",l:"Mixed veg + roti",d:"Grilled fish + salad",t1:"Noodles + boiled egg",t2:"Rice + dal"},
    Fri:{b:"Upma",l:"Paneer bhurji + roti",d:"Khichdi",t1:"Fruit + nuts + cheese",t2:"Curd rice"},
    Sat:{b:"Dosas + chutney",l:"Pulao + raita",d:"Family dinner",t1:"Home",t2:"Home"},
    Sun:{b:"Oat pancakes",l:"Meal prep 🥘",d:"Soup + salad",t1:"Home",t2:"Home"},
  },
  kids:[
    {
      name:"Zoya (16)",
      schoolStart:"25 May 2026",
      schedule:[
        {day:"Mon-Sat",time:"5:30–6:30 PM",label:"Maths / Chem / Physics tuition",fee:5000},
        {day:"Daily",time:"8:30–9:30 PM",label:"Online tuition (other subjects)"},
      ],
      tasks:["Board prep — Maths","Chemistry practice problems","Physics numericals","Online tuition 8:30 PM"],
      hair:false,skin:false,
      screenLimit:90,screenUsed:0,
      tiffinToday:"",
    },
    {
      name:"Ayat (12)",
      schoolStart:"27 May 2026",
      schedule:[
        {day:"Daily",time:"8:30–9:30 PM",label:"Online tuition"},
        {day:"From 1 Jun",time:"TBD",label:"Kannada classes (confirm with teacher!)"},
      ],
      tasks:["Online tuition 8:30 PM","Kannada prep (starts 1 June)","20 min reading daily"],
      hair:false,skin:false,
      screenLimit:60,screenUsed:0,
      tiffinToday:"",
    },
  ],
  momMeds:false,
  momMedsStock:false,
  meds:[
    {n:"ADHD / Anxiety meds (You)",t:"Morning",done:false,note:"Update after today's assessment"},
    {n:"Antidepressant (You)",t:"Morning",done:false},
    {n:"Berberine (You)",t:"8:00 PM — 30 min before dinner 🌿",done:false},
    {n:"Hair Skin Nails tablet (You)",t:"After dinner",done:false},
    {n:"Magnesium (You)",t:"After dinner",done:false},
    {n:"Montair LC (You)",t:"After dinner",done:false},
    {n:"B12 strip (You)",t:"Daily from 1 June",done:false,note:"Starts 1 Jun"},
    {n:"Vitamin D (You + Zoya + Ayat)",t:"Every Thursday ☀️",done:false,note:"Thu only"},
  ],
  sc:{hair:false,skin:false,exercise:false,meditate:false,read:false},
  brainDump:"",weekWins:"",weekPlan:"",studyNote:"",
  adhdAssessmentNote:"Assessment today 23 May — update meds after",
  orderLog:[{date:"23 May 2026",source:"Zepto",items:["Atta","Tea","Cat Food (wet)","Nail File"],total:575}],
};

function useLS(key,init){
  const [v,sv]=useState(()=>{
    try{
      const s=localStorage.getItem(key);
      return s?{...init,...JSON.parse(s)}:init;
    }catch{return init;}
  });
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v));}catch{}},[key,v]);
  return [v,sv];
}

export default function App(){
  const [d,sd]=useLS("cc_v6",INIT);
  const [tab,setTab]=useState("home");
  const [exForm,setExForm]=useState({l:"",a:"",cat:"Food"});
  const [debtForm,setDebtForm]=useState({l:"",a:"",due:""});
  const [gItem,setGItem]=useState("");
  const [pantrySearch,setPantrySearch]=useState("");
  const [pantryFilter,setPantryFilter]=useState("All");
  const [orderText,setOrderText]=useState("");
  const [orderLoading,setOrderLoading]=useState(false);
  const [orderResult,setOrderResult]=useState("");
  const [salaryInput,setSalaryInput]=useState({monthly:"",notes:""});
  const [chat,setChat]=useState([]);
  const [msg,setMsg]=useState("");
  const [aiLoading,setAiLoading]=useState(false);
  const chatRef=useRef(null);

  const upd=(fn)=>sd(prev=>{const n=JSON.parse(JSON.stringify(prev));fn(n);return n;});
  const totalSpent=d.expenses.reduce((s,e)=>s+(+e.a),0);
  const totalOwed=d.debts.reduce((s,x)=>s+(+x.a),0);
  const missing=d.pantry.filter(p=>!p.h);
  const stale=d.pantry.filter(p=>p.h&&daysSince(p.restocked)>20);
  const medsDone=d.meds.filter(m=>m.done).length;
  const pct=(v,g)=>Math.min(100,(v/g)*100);
  const salary=+(d.salary?.monthly||0);
  const balance=salary-totalSpent-totalOwed;
  const cats=[...new Set(d.pantry.map(p=>p.cat))];
  const reminders=getReminders();

  useEffect(()=>{chatRef.current?.scrollTo(0,chatRef.current.scrollHeight);},[chat]);

  const sendAI=async()=>{
    if(!msg.trim()||aiLoading)return;
    const userMsg=msg.trim();setMsg("");
    const history=[...chat,{role:"user",content:userMsg}];
    setChat(history);setAiLoading(true);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:1000,
          system:`You are a warm personal assistant for Asma Rizvi, 38, single mother, corporate lawyer in Bangalore. Two daughters: Zoya (16, school starts 25 May, tuition 5:30-6:30 PM and 8:30-9:30 PM online) and Ayat (12, school 27 May, Kannada class from 1 June). Mother (Ammi, 77) at home. Asma has anxiety, depression, ADHD assessment today. Supplements: Berberine before dinner (~8 PM), Hair-Skin tablet + Magnesium + Montair LC after dinner, B12 from 1 June, Vitamin D every Thursday. Ammi takes sugar meds herself — Asma just needs to stock them + Placida. Blood tests for Zoya, Asma, Ammi in July. Tuition fees: ₹5000 (Zoya) + ₹7000 total both kids. Live data: Steps ${d.steps}/${d.stepGoal}. Salary ₹${salary||"not set"}. Spent ₹${totalSpent}. Owed ₹${totalOwed}. Balance ₹${balance}. Meds ${medsDone}/${d.meds.length}. Mood: ${d.mood||"not set"}. Be warm, under 100 words, like a caring brilliant friend.`,
          messages:history,
        }),
      });
      const data=await res.json();
      const reply=data.content?.map(b=>b.text||"").join("")||"Try again?";
      setChat([...history,{role:"assistant",content:reply}]);
    }catch{setChat([...history,{role:"assistant",content:"Hiccup! Try again 💙"}]);}
    setAiLoading(false);
  };

  const parseOrder=async()=>{
    if(!orderText.trim())return;
    setOrderLoading(true);setOrderResult("");
    try{
      const pantryNames=d.pantry.map(p=>p.n);
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:1000,
          system:`Pantry + expense tracker. Match order items to: ${JSON.stringify(pantryNames)}. Return ONLY JSON: {"matched":["item1"],"unmatched":["new item"],"total":575,"source":"Zepto","summary":"friendly 1-line"}. No markdown.`,
          messages:[{role:"user",content:orderText}],
        }),
      });
      const data=await res.json();
      const raw=data.content?.map(b=>b.text||"").join("")||"{}";
      const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
      const today=new Date().toISOString();
      upd(x=>{
        (parsed.matched||[]).forEach(name=>{const idx=x.pantry.findIndex(p=>p.n===name);if(idx>=0){x.pantry[idx].h=true;x.pantry[idx].restocked=today;}});
        (parsed.unmatched||[]).forEach(name=>{if(!x.pantry.find(p=>p.n===name))x.pantry.push({n:name,cat:"Other",h:true,restocked:today});});
        if(parsed.total)x.expenses.push({l:`${parsed.source||"Online"} order`,a:String(parsed.total),cat:"Groceries",id:Date.now(),date:new Date().toLocaleDateString("en-IN"),source:"Auto"});
        if(!x.orderLog)x.orderLog=[];
        x.orderLog.unshift({date:new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}),source:parsed.source||"Online",items:[...(parsed.matched||[]),...(parsed.unmatched||[])],total:parsed.total||0});
      });
      setOrderResult(parsed.summary||`✅ Updated ${(parsed.matched||[]).length} items & logged ₹${parsed.total||0}`);
      setOrderText("");
    }catch{setOrderResult("Couldn't parse. Try again.");}
    setOrderLoading(false);
  };

  const TABS=[
    {id:"home",e:"🏠",l:"Home"},{id:"wellness",e:"🌿",l:"Wellness"},
    {id:"meals",e:"🥗",l:"Meals"},{id:"pantry",e:"🧺",l:"Pantry"},
    {id:"family",e:"👨‍👩‍👧",l:"Family"},{id:"finance",e:"💰",l:"Finance"},
    {id:"care",e:"✨",l:"Self Care"},{id:"weekly",e:"📋",l:"Weekly"},
  ];

  // ══ HOME ══════════════════════════════════════════════════════════
  const Home=()=>(
    <div style={{padding:"16px 14px"}}>
      {/* Smart reminders */}
      {reminders.map((r,i)=><div key={i} style={ss.alert(C[r.type]||C.warn)}>{r.msg}</div>)}

      {missing.length>0&&<div style={ss.alert(C.warn)}>🛒 <b>Need:</b> {missing.slice(0,3).map(p=>p.n).join(", ")}{missing.length>3?` +${missing.length-3} more`:""}</div>}
      {d.meds.some(m=>!m.done)&&<div style={ss.alert(C.danger)}>💊 <b>Meds pending:</b> {d.meds.filter(m=>!m.done).slice(0,3).map(m=>m.n).join(", ")}</div>}
      {d.igUsed>=d.igLimit&&<div style={ss.alert(C.accent)}>📵 Instagram limit hit! Put it down 👑</div>}
      {salary>0&&<div style={ss.alert(balance<0?C.danger:balance<salary*0.1?C.warn:C.mint)}>💰 Balance: <b>₹{balance.toLocaleString("en-IN")}</b> {balance<0?"⚠️ Overspent!":balance<salary*0.1?"Running low":"Okay"}</div>}

      {/* Today's schedule highlight */}
      <div style={ss.card}>
        <div style={ss.ttl}>Today's Schedule ⏰</div>
        <div style={{fontSize:13,lineHeight:2,color:C.muted}}>
          <div>🎓 <b style={{color:C.gold}}>5:30–6:30 PM</b> — Zoya's Maths/Chem/Physics tuition (₹5,000/mo)</div>
          <div>💻 <b style={{color:C.gold}}>8:30–9:30 PM</b> — Zoya & Ayat online tuition</div>
          <div>🌿 <b style={{color:C.mint}}>~8:00 PM</b> — Your Berberine (30 min before dinner)</div>
          <div>💊 <b style={{color:C.mint}}>After dinner</b> — Hair-Skin + Magnesium + Montair LC</div>
          {TODAY_IDX===4&&<div>☀️ <b style={{color:C.gold}}>Thursday!</b> — Vitamin D for you + Zoya + Ayat</div>}
        </div>
      </div>

      {/* Steps */}
      <div style={ss.card}>
        <div style={ss.ttl}>Steps Today 👟</div>
        <div style={ss.row}>
          <div><span style={{fontSize:38,fontWeight:"bold",color:C.accent,lineHeight:1}}>{d.steps.toLocaleString()}</span><span style={{color:C.muted,fontSize:13}}> / {d.stepGoal.toLocaleString()}</span></div>
          <span style={ss.tag(pct(d.steps,d.stepGoal)>=100?C.success:pct(d.steps,d.stepGoal)>=50?C.warn:C.danger)}>{pct(d.steps,d.stepGoal)>=100?"🎉 Goal!":pct(d.steps,d.stepGoal)>=50?"Halfway!":"Go!"}</span>
        </div>
        <div style={ss.bar}><div style={{height:"100%",width:`${pct(d.steps,d.stepGoal)}%`,background:pct(d.steps,d.stepGoal)>=100?C.success:C.accent,borderRadius:99,transition:"width .4s"}}/></div>
        <div style={{display:"flex",gap:5,marginTop:10}}>
          {[500,1000,2000,5000].map(n=><button key={n} style={{...ss.btn("ghost"),flex:1}} onClick={()=>upd(x=>x.steps=Math.min(x.steps+n,99999))}>+{n>=1000?n/1000+"k":n}</button>)}
          <button style={{...ss.btn("ghost"),flex:1}} onClick={()=>upd(x=>x.steps=0)}>↺</button>
        </div>
      </div>

      {/* Mood */}
      <div style={ss.card}>
        <div style={ss.ttl}>Mood 💭</div>
        <div style={{display:"flex",justifyContent:"space-around"}}>
          {["😰","😔","😐","🙂","😊"].map(e=>(
            <button key={e} style={{fontSize:28,background:d.mood===e?C.border:"transparent",border:`2px solid ${d.mood===e?C.accent:"transparent"}`,borderRadius:12,padding:"6px 8px",cursor:"pointer",transform:d.mood===e?"scale(1.15)":"scale(1)",transition:"all .2s"}} onClick={()=>upd(x=>x.mood=e)}>{e}</button>
          ))}
        </div>
        {d.mood&&<div style={{marginTop:8,fontSize:12,color:C.muted,textAlign:"center",fontStyle:"italic"}}>
          {{"😰":"Breathe. You've survived 100% of your hard days. 💙","😔":"It's okay. Be gentle with yourself today.","😐":"Neutral is stable — one step at a time.","🙂":"Small wins matter. Keep going! 🌱","😊":"You're shining! Carry this energy. ✨"}[d.mood]}
        </div>}
      </div>

      {/* Water */}
      <div style={ss.card}>
        <div style={ss.ttl}>Water 💧</div>
        <div style={ss.row}>
          <div><span style={{fontSize:38,fontWeight:"bold",color:C.mint,lineHeight:1}}>{d.water}</span><span style={{color:C.muted,fontSize:13}}> / 8 glasses</span></div>
          <div style={{display:"flex",gap:6}}>
            <button style={ss.btn("ghost")} onClick={()=>upd(x=>x.water=Math.max(0,x.water-1))}>−</button>
            <button style={ss.btn("primary")} onClick={()=>upd(x=>x.water=Math.min(12,x.water+1))}>+ Glass</button>
          </div>
        </div>
        <div style={ss.bar}><div style={{height:"100%",width:`${pct(d.water,8)}%`,background:C.mint,borderRadius:99,transition:"width .4s"}}/></div>
      </div>

      {/* Meds */}
      <div style={ss.card}>
        <div style={ss.ttl}>Medicines & Supplements 💊 — {medsDone}/{d.meds.length}</div>
        {d.meds.map((m,i)=>(
          <div key={i} style={{...ss.row,marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <input type="checkbox" style={ss.cb} checked={m.done} onChange={e=>upd(x=>x.meds[i].done=e.target.checked)}/>
              <div>
                <div style={{fontSize:13,color:m.done?C.muted:C.text,textDecoration:m.done?"line-through":"none"}}>{m.n}</div>
                <div style={{fontSize:10,color:C.muted}}>{m.t}{m.note?` · ${m.note}`:""}</div>
              </div>
            </div>
            <span style={ss.tag(m.done?C.success:C.warn)}>{m.done?"✓":"Pending"}</span>
          </div>
        ))}
        {d.adhdAssessmentNote&&<div style={{...ss.alert(C.purple),marginBottom:0}}>🧠 {d.adhdAssessmentNote}</div>}
        <button style={{...ss.btn("ghost"),fontSize:11,marginTop:8,width:"100%"}} onClick={()=>upd(x=>x.adhdAssessmentNote="")}>Clear assessment note</button>
      </div>

      {/* Instagram */}
      <div style={ss.card}>
        <div style={ss.ttl}>📵 Instagram — You</div>
        <div style={ss.row}>
          <div><span style={{fontSize:38,fontWeight:"bold",color:d.igUsed>=d.igLimit?C.danger:C.gold,lineHeight:1}}>{d.igUsed}</span><span style={{color:C.muted,fontSize:13}}> / {d.igLimit} min</span></div>
          <div style={{display:"flex",gap:5}}>
            {[5,10,15].map(n=><button key={n} style={{...ss.btn("ghost"),fontSize:11,padding:"6px 10px"}} onClick={()=>upd(x=>x.igUsed=x.igUsed+n)}>+{n}m</button>)}
            <button style={{...ss.btn("ghost"),fontSize:11,padding:"6px 10px"}} onClick={()=>upd(x=>x.igUsed=0)}>↺</button>
          </div>
        </div>
        <div style={ss.bar}><div style={{height:"100%",width:`${pct(d.igUsed,d.igLimit)}%`,background:d.igUsed>=d.igLimit?C.danger:C.gold,borderRadius:99,transition:"width .4s"}}/></div>
      </div>
    </div>
  );

  // ══ FAMILY ════════════════════════════════════════════════════════
  const Family=()=>(
    <div style={{padding:"16px 14px"}}>

      {/* Tiffin section */}
      <div style={ss.card}>
        <div style={ss.ttl}>🎒 School Tiffin Planner</div>
        <div style={{...ss.alert(C.gold),fontSize:12}}>
          🏫 <b>Zoya</b> starts <b>25 May</b> · <b>Ayat</b> starts <b>27 May</b>
        </div>
        {d.kids.map((kid,ki)=>(
          <div key={ki} style={{marginBottom:10}}>
            <div style={{fontSize:12,color:C.accent,fontWeight:"bold",marginBottom:4}}>{kid.name} — Today's Tiffin</div>
            <input style={ss.inp} placeholder="What's in the tiffin today?" value={kid.tiffinToday||""} onChange={e=>upd(x=>x.kids[ki].tiffinToday=e.target.value)}/>
          </div>
        ))}
        <div style={ss.div}/>
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Healthy Tiffin Ideas 💡</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {TIFFIN_ITEMS.slice(0,8).map((item,i)=>(
            <span key={i} style={{...ss.tag(C.mint),fontSize:11}}>{item}</span>
          ))}
        </div>
        <div style={{...ss.alert(C.mint),marginTop:10,marginBottom:0,fontSize:12}}>
          🛒 <b>Stock for tiffins:</b> Whole wheat bread, eggs, paneer, curd, cherry tomatoes, cucumber, carrots, fruits, nuts, cheese slices, peanut butter
        </div>
      </div>

      {/* Zoya */}
      <div style={ss.card}>
        <div style={ss.ttl}>Zoya (16) 🌟</div>
        <div style={{...ss.alert(C.gold),fontSize:12,marginBottom:10}}>
          🏫 School from <b>25 May</b> · Tuition fees: <b>₹5,000/month</b>
        </div>
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Daily Schedule</div>
        {d.kids[0].schedule.map((s,i)=>(
          <div key={i} style={{fontSize:13,marginBottom:6,paddingLeft:8,borderLeft:`2px solid ${C.gold}`}}>
            <b style={{color:C.gold}}>{s.time}</b> — {s.label}{s.fee?<span style={{color:C.warn}}> (₹{s.fee.toLocaleString()}/mo)</span>:""}
            <div style={{fontSize:10,color:C.muted}}>{s.day}</div>
          </div>
        ))}
        <div style={ss.div}/>
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Study Tasks</div>
        {d.kids[0].tasks.map((t,ti)=>(
          <div key={ti} style={{fontSize:13,color:C.text,marginBottom:6,paddingLeft:8,borderLeft:`2px solid ${C.accent}`,lineHeight:1.4}}>{t}</div>
        ))}
        <div style={ss.div}/>
        {/* Screen time */}
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>📵 Zoya's Screen / Social Media</div>
        <div style={ss.row}>
          <div><span style={{fontSize:28,fontWeight:"bold",color:d.kids[0].screenUsed>=d.kids[0].screenLimit?C.danger:C.purple,lineHeight:1}}>{d.kids[0].screenUsed}</span><span style={{color:C.muted,fontSize:12}}> / {d.kids[0].screenLimit} min</span></div>
          <div style={{display:"flex",gap:5}}>
            {[15,30,60].map(n=><button key={n} style={{...ss.btn("ghost"),fontSize:11,padding:"5px 8px"}} onClick={()=>upd(x=>x.kids[0].screenUsed=x.kids[0].screenUsed+n)}>+{n}m</button>)}
            <button style={{...ss.btn("ghost"),fontSize:11,padding:"5px 8px"}} onClick={()=>upd(x=>x.kids[0].screenUsed=0)}>↺</button>
          </div>
        </div>
        <div style={ss.bar}><div style={{height:"100%",width:`${pct(d.kids[0].screenUsed,d.kids[0].screenLimit)}%`,background:d.kids[0].screenUsed>=d.kids[0].screenLimit?C.danger:C.purple,borderRadius:99,transition:"width .4s"}}/></div>
        {d.kids[0].screenUsed>=d.kids[0].screenLimit&&<div style={{...ss.alert(C.danger),marginTop:8,marginBottom:0,fontSize:12}}>⚠️ Zoya's screen time limit reached! Time to put the phone away.</div>}
        <div style={ss.div}/>
        <div style={{display:"flex",gap:20}}>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.kids[0].hair} onChange={e=>upd(x=>x.kids[0].hair=e.target.checked)}/> Hair oiled 💆</label>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.kids[0].skin} onChange={e=>upd(x=>x.kids[0].skin=e.target.checked)}/> Skincare 🧴</label>
        </div>
      </div>

      {/* Ayat */}
      <div style={ss.card}>
        <div style={ss.ttl}>Ayat (12) 🌸</div>
        <div style={{...ss.alert(C.mint),fontSize:12,marginBottom:10}}>
          🏫 School from <b>27 May</b> · 📚 Kannada class from <b>1 June</b> — confirm with teacher!
        </div>
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Schedule</div>
        {d.kids[1].schedule.map((s,i)=>(
          <div key={i} style={{fontSize:13,marginBottom:6,paddingLeft:8,borderLeft:`2px solid ${C.mint}`}}>
            <b style={{color:C.mint}}>{s.time}</b> — {s.label}
            <div style={{fontSize:10,color:C.muted}}>{s.day}</div>
          </div>
        ))}
        <div style={ss.div}/>
        {d.kids[1].tasks.map((t,ti)=>(
          <div key={ti} style={{fontSize:13,color:C.text,marginBottom:6,paddingLeft:8,borderLeft:`2px solid ${C.mint}`,lineHeight:1.4}}>{t}</div>
        ))}
        <div style={ss.div}/>
        <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>📵 Ayat's Screen Time</div>
        <div style={ss.row}>
          <div><span style={{fontSize:28,fontWeight:"bold",color:d.kids[1].screenUsed>=d.kids[1].screenLimit?C.danger:C.purple,lineHeight:1}}>{d.kids[1].screenUsed}</span><span style={{color:C.muted,fontSize:12}}> / {d.kids[1].screenLimit} min</span></div>
          <div style={{display:"flex",gap:5}}>
            {[15,30,60].map(n=><button key={n} style={{...ss.btn("ghost"),fontSize:11,padding:"5px 8px"}} onClick={()=>upd(x=>x.kids[1].screenUsed=x.kids[1].screenUsed+n)}>+{n}m</button>)}
            <button style={{...ss.btn("ghost"),fontSize:11,padding:"5px 8px"}} onClick={()=>upd(x=>x.kids[1].screenUsed=0)}>↺</button>
          </div>
        </div>
        <div style={ss.bar}><div style={{height:"100%",width:`${pct(d.kids[1].screenUsed,d.kids[1].screenLimit)}%`,background:d.kids[1].screenUsed>=d.kids[1].screenLimit?C.danger:C.purple,borderRadius:99,transition:"width .4s"}}/></div>
        {d.kids[1].screenUsed>=d.kids[1].screenLimit&&<div style={{...ss.alert(C.danger),marginTop:8,marginBottom:0,fontSize:12}}>⚠️ Ayat's screen limit reached!</div>}
        <div style={ss.div}/>
        <div style={{display:"flex",gap:20}}>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.kids[1].hair} onChange={e=>upd(x=>x.kids[1].hair=e.target.checked)}/> Hair oiled 💆</label>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.kids[1].skin} onChange={e=>upd(x=>x.kids[1].skin=e.target.checked)}/> Skincare 🧴</label>
        </div>
      </div>

      {/* Ammi */}
      <div style={ss.card}>
        <div style={ss.ttl}>Ammi 💗 (77)</div>
        <div style={{fontSize:13,color:C.muted,lineHeight:1.8}}>
          <b style={{color:C.gold}}>Sugar meds:</b> Ammi takes on her own ✓<br/>
          <b style={{color:C.gold}}>Placida:</b> Check stock regularly<br/>
          <b style={{color:C.gold}}>Restock reminder:</b> 15th of every month<br/>
          <b style={{color:C.gold}}>Blood test:</b> Book for July 🩸
        </div>
        <div style={ss.div}/>
        <label style={{display:"flex",alignItems:"center",gap:10,fontSize:13,cursor:"pointer",marginBottom:8}}>
          <input type="checkbox" style={ss.cb} checked={d.momMedsStock||false} onChange={e=>upd(x=>x.momMedsStock=e.target.checked)}/>
          Ammi's meds stocked (sugar meds + Placida) ✓
          {d.momMedsStock&&<span style={ss.tag(C.success)}>✓ Stocked</span>}
        </label>
      </div>
    </div>
  );

  // ══ WELLNESS ══════════════════════════════════════════════════════
  const Wellness=()=>(
    <div style={{padding:"16px 14px"}}>
      <div style={ss.alert(C.mint)}>💬 You are not failing. You are doing the work of four people. That matters.</div>
      {d.adhdAssessmentNote&&<div style={{...ss.alert(C.purple)}}><b>🧠 ADHD Assessment today!</b> Take notes, ask all your questions. This is a big step toward understanding yourself better. 💙<br/><br/><input style={ss.inp} placeholder="Update your meds / diagnosis notes here after the appointment..." value={d.adhdAssessmentNote==="Assessment today 23 May — update meds after"?"":d.adhdAssessmentNote} onChange={e=>upd(x=>x.adhdAssessmentNote=e.target.value)}/></div>}
      <div style={ss.card}>
        <div style={ss.ttl}>Daily Wellness ✅</div>
        {[{k:"exercise",l:"Movement / Walk 🏃‍♀️"},{k:"meditate",l:"5 min calm / breathing 🧘‍♀️"},{k:"read",l:"10 min reading / learning 📚"}].map(({k,l})=>(
          <div key={k} style={{...ss.row,marginBottom:12}}>
            <label style={{display:"flex",alignItems:"center",gap:10,fontSize:13,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.sc[k]||false} onChange={e=>upd(x=>x.sc[k]=e.target.checked)}/> {l}</label>
            {d.sc[k]&&<span style={ss.tag(C.success)}>✓</span>}
          </div>
        ))}
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>ADHD Toolkit 🎯</div>
        <div style={{fontSize:13,color:C.muted,lineHeight:1.9}}><b style={{color:C.gold}}>2-min rule:</b> Under 2 min → do it NOW.<br/><b style={{color:C.gold}}>Body doubling:</b> Work with music/podcast on.<br/><b style={{color:C.gold}}>Pomodoro:</b> 25 min focus → 5 min break.<br/><b style={{color:C.gold}}>Brain dump ↓</b></div>
        <textarea style={{...ss.inp,marginTop:10,minHeight:80,resize:"vertical"}} placeholder="Get everything out of your head..." value={d.brainDump} onChange={e=>upd(x=>x.brainDump=e.target.value)}/>
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>Grounding Resets 🌬️</div>
        {["Box breathing: In 4s → Hold 4s → Out 4s → Hold 4s. Repeat 4×.","5-4-3-2-1: 5 things you see, 4 feel, 3 hear, 2 smell, 1 taste.","Unclench jaw. Drop shoulders. Long slow exhale. You're safe."].map((t,i)=>(
          <div key={i} style={{fontSize:13,color:C.muted,marginBottom:10,paddingLeft:10,borderLeft:`2px solid ${C.mint}`,lineHeight:1.5}}>{t}</div>
        ))}
      </div>
    </div>
  );

  // ══ MEALS ═════════════════════════════════════════════════════════
  const Meals=()=>{
    const todayM=d.meals[TODAY]||{};
    return(
      <div style={{padding:"16px 14px"}}>
        <div style={ss.card}>
          <div style={ss.ttl}>Today ({TODAY}) 🍽️</div>
          {[{k:"b",l:"Breakfast 🌅"},{k:"l",l:"Lunch ☀️"},{k:"d",l:"Dinner 🌙"},{k:"t1",l:"Zoya's Tiffin 🎒"},{k:"t2",l:"Ayat's Tiffin 🎒"}].map(({k,l})=>(
            <div key={k} style={{marginBottom:10}}>
              <div style={{fontSize:11,color:C.muted,fontWeight:"bold",textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{l}</div>
              <input style={ss.inp} value={todayM[k]||""} onChange={e=>upd(x=>{if(!x.meals[TODAY])x.meals[TODAY]={};x.meals[TODAY][k]=e.target.value;})}/>
            </div>
          ))}
        </div>
        <div style={ss.card}>
          <div style={ss.ttl}>Week Overview 📅</div>
          {Object.entries(d.meals).map(([day,m])=>(
            <div key={day} style={{marginBottom:8}}>
              <div style={{fontSize:12,color:day===TODAY?C.accent:C.gold,fontWeight:"bold",marginBottom:2}}>{day===TODAY?`▶ ${day} (Today)`:day}</div>
              <div style={{fontSize:11,color:C.muted,paddingLeft:8}}>🌅 {m.b} · ☀️ {m.l} · 🌙 {m.d}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ══ PANTRY ════════════════════════════════════════════════════════
  const Pantry=()=>{
    const filtered=d.pantry.filter(p=>{
      const ms=p.n.toLowerCase().includes(pantrySearch.toLowerCase());
      const mc=pantryFilter==="All"||p.cat===pantryFilter||(pantryFilter==="Missing"&&!p.h)||(pantryFilter==="Stale"&&p.h&&daysSince(p.restocked)>20);
      return ms&&mc;
    });
    const grouped=filtered.reduce((acc,item)=>{acc[item.cat]=acc[item.cat]||[];acc[item.cat].push(item);return acc;},{});
    return(
      <div style={{padding:"16px 14px"}}>
        <div style={ss.card}>
          <div style={ss.ttl}>📦 Paste Online Order</div>
          <div style={{fontSize:12,color:C.muted,marginBottom:8,lineHeight:1.6}}>Upload invoice PDF or paste order text — I'll update pantry & log the expense automatically 🪄</div>
          <textarea style={{...ss.inp,minHeight:70,resize:"vertical",marginBottom:8}} placeholder="Paste order items here..." value={orderText} onChange={e=>setOrderText(e.target.value)}/>
          <button style={{...ss.btn("primary"),width:"100%"}} onClick={parseOrder} disabled={orderLoading}>{orderLoading?"🔄 Updating...":"✨ Update from Order"}</button>
          {orderResult&&<div style={{...ss.alert(C.mint),marginTop:8,marginBottom:0}}>✅ {orderResult}</div>}
        </div>
        <div style={{display:"flex",gap:6,overflowX:"auto",marginBottom:10,paddingBottom:4}}>
          {["All","Missing","Stale",...cats].map(f=>(
            <button key={f} style={{...ss.btn("ghost"),flexShrink:0,fontSize:11,padding:"5px 12px",border:`1px solid ${pantryFilter===f?C.accent:C.border}`,background:pantryFilter===f?C.accent+"22":"transparent",color:pantryFilter===f?C.accent:C.muted}} onClick={()=>setPantryFilter(f)}>{f}</button>
          ))}
        </div>
        <input style={{...ss.inp,marginBottom:12}} placeholder="🔍 Search..." value={pantrySearch} onChange={e=>setPantrySearch(e.target.value)}/>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[["Have",d.pantry.filter(p=>p.h).length,C.success],["Need",missing.length,C.danger],["Check",stale.length,C.warn]].map(([l,v,c])=>(
            <div key={l} style={{...ss.card,flex:1,marginBottom:0,padding:12,textAlign:"center"}}>
              <div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>{l}</div>
              <div style={{fontSize:26,fontWeight:"bold",color:c}}>{v}</div>
            </div>
          ))}
        </div>
        {Object.entries(grouped).map(([cat,items])=>(
          <div key={cat} style={ss.card}>
            <div style={ss.ttl}>{cat}</div>
            {items.map((item)=>{
              const idx=d.pantry.findIndex(p=>p.n===item.n);
              const old=item.h&&daysSince(item.restocked)>20;
              return(
                <div key={item.n} style={{...ss.row,marginBottom:10,paddingBottom:10,borderBottom:`1px solid ${C.border}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
                    <input type="checkbox" style={ss.cb} checked={item.h} onChange={e=>upd(x=>{x.pantry[idx].h=e.target.checked;if(e.target.checked)x.pantry[idx].restocked=new Date().toISOString();})}/>
                    <div>
                      <div style={{fontSize:13,color:item.h?C.text:C.danger}}>{item.n}</div>
                      <div style={{fontSize:10,color:old?C.warn:C.muted}}>{item.restocked?`Restocked: ${fmt(item.restocked)}${old?" ⚠️":""}`:"—"}</div>
                    </div>
                  </div>
                  <span style={ss.tag(item.h?(old?C.warn:C.success):C.danger)}>{item.h?(old?"Check":"✓"):"Need"}</span>
                </div>
              );
            })}
          </div>
        ))}
        <div style={ss.card}>
          <div style={ss.ttl}>Add Item</div>
          <div style={{display:"flex",gap:8}}>
            <input style={{...ss.inp,flex:1}} placeholder="Item name..." value={gItem} onChange={e=>setGItem(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&gItem.trim()){upd(x=>x.pantry.push({n:gItem.trim(),cat:"Other",h:false,restocked:null}));setGItem("");}}}/>
            <button style={ss.btn("primary")} onClick={()=>{if(gItem.trim()){upd(x=>x.pantry.push({n:gItem.trim(),cat:"Other",h:false,restocked:null}));setGItem("");}}}>Add</button>
          </div>
        </div>
        <div style={ss.card}>
          <div style={ss.ttl}>Shopping List 🛒</div>
          <button style={{...ss.btn("ghost"),width:"100%",marginBottom:10,fontSize:11}} onClick={()=>upd(x=>{missing.filter(m=>!x.grocery.find(g=>g.n===m.n)).forEach(m=>x.grocery.push({n:m.n,done:false}));})}>📋 Auto-add missing items</button>
          {d.grocery.length===0&&<div style={{fontSize:13,color:C.muted,textAlign:"center"}}>Empty</div>}
          {d.grocery.map((item,i)=>(
            <div key={i} style={{...ss.row,marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <input type="checkbox" style={ss.cb} checked={item.done} onChange={e=>upd(x=>{x.grocery[i].done=e.target.checked;if(e.target.checked){const pi=x.pantry.findIndex(p=>p.n===item.n);if(pi>=0){x.pantry[pi].h=true;x.pantry[pi].restocked=new Date().toISOString();}}})}/>
                <span style={{fontSize:13,textDecoration:item.done?"line-through":"none",color:item.done?C.muted:C.text}}>{item.n}</span>
              </div>
              <button style={{background:"transparent",border:"none",color:C.danger,cursor:"pointer",fontSize:18}} onClick={()=>upd(x=>x.grocery.splice(i,1))}>×</button>
            </div>
          ))}
          {d.grocery.some(g=>g.done)&&<button style={{...ss.btn("ghost"),width:"100%",fontSize:11,marginTop:8}} onClick={()=>upd(x=>x.grocery=x.grocery.filter(g=>!g.done))}>Clear done</button>}
        </div>
      </div>
    );
  };

  // ══ FINANCE ═══════════════════════════════════════════════════════
  const Finance=()=>{
    const expCats=["Food","Groceries","Transport","Kids","Medical","Household","Personal","EMI/Loan","Entertainment","Other"];
    const byCategory=d.expenses.reduce((acc,e)=>{acc[e.cat||"Other"]=(acc[e.cat||"Other"]||0)+(+e.a);return acc;},{});
    return(
      <div style={{padding:"16px 14px"}}>
        <div style={ss.card}>
          <div style={ss.ttl}>💼 Salary</div>
          {salary===0?(
            <div>
              <input style={{...ss.inp,marginBottom:8}} placeholder="Monthly take-home ₹" type="number" value={salaryInput.monthly} onChange={e=>setSalaryInput({...salaryInput,monthly:e.target.value})}/>
              <textarea style={{...ss.inp,marginBottom:8,minHeight:60,resize:"vertical"}} placeholder="Or paste salary slip text here..." value={salaryInput.notes} onChange={e=>setSalaryInput({...salaryInput,notes:e.target.value})}/>
              <button style={{...ss.btn("primary"),width:"100%"}} onClick={async()=>{
                if(salaryInput.monthly){upd(x=>x.salary.monthly=+salaryInput.monthly);setSalaryInput({monthly:"",notes:""});return;}
                if(salaryInput.notes){
                  try{
                    const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:500,system:"Extract net take-home from payslip. Return ONLY JSON: {\"net\":12345,\"gross\":15000,\"deductions\":2955}. No markdown.",messages:[{role:"user",content:salaryInput.notes}]})});
                    const data=await res.json();
                    const parsed=JSON.parse(data.content?.map(b=>b.text||"").join("")||"{}");
                    if(parsed.net){upd(x=>{x.salary.monthly=parsed.net;x.salary.gross=parsed.gross;x.salary.deductions=parsed.deductions;});}
                    setSalaryInput({monthly:"",notes:""});
                  }catch{}
                }
              }}>Save Salary</button>
            </div>
          ):(
            <div>
              <div style={{display:"flex",gap:8,marginBottom:10}}>
                {[["Take-Home",`₹${salary.toLocaleString("en-IN")}`,C.success],["Spent",`₹${totalSpent.toFixed(0)}`,C.danger],["Owed",`₹${totalOwed.toFixed(0)}`,C.warn],["Balance",`₹${balance.toLocaleString("en-IN")}`,balance<0?C.danger:C.mint]].map(([l,v,c])=>(
                  <div key={l} style={{...ss.card,flex:1,marginBottom:0,padding:10,textAlign:"center"}}>
                    <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:.5}}>{l}</div>
                    <div style={{fontSize:15,fontWeight:"bold",color:c}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:11,color:C.muted,marginBottom:4}}>Monthly spend rate</div>
              <div style={ss.bar}><div style={{height:"100%",width:`${pct(totalSpent+totalOwed,salary)}%`,background:pct(totalSpent+totalOwed,salary)>90?C.danger:pct(totalSpent+totalOwed,salary)>70?C.warn:C.mint,borderRadius:99}}/></div>
              <button style={{...ss.btn("ghost"),fontSize:11,marginTop:8}} onClick={()=>upd(x=>x.salary.monthly=0)}>Edit salary</button>
            </div>
          )}
        </div>
        <div style={ss.card}>
          <div style={ss.ttl}>Log Expense 💸</div>
          <input style={{...ss.inp,marginBottom:8}} placeholder="What for?" value={exForm.l} onChange={e=>setExForm({...exForm,l:e.target.value})}/>
          <div style={{display:"flex",gap:8,marginBottom:8}}>
            <input style={{...ss.inp,flex:1}} placeholder="₹ Amount" type="number" value={exForm.a} onChange={e=>setExForm({...exForm,a:e.target.value})}/>
            <select style={{...ss.inp,width:120}} value={exForm.cat} onChange={e=>setExForm({...exForm,cat:e.target.value})}>
              {expCats.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button style={{...ss.btn("primary"),width:"100%"}} onClick={()=>{if(exForm.l&&exForm.a){upd(x=>x.expenses.push({l:exForm.l,a:exForm.a,cat:exForm.cat,id:Date.now(),date:new Date().toLocaleDateString("en-IN")}));setExForm({l:"",a:"",cat:"Food"});}}}>Add</button>
        </div>
        {Object.keys(byCategory).length>0&&(
          <div style={ss.card}>
            <div style={ss.ttl}>By Category 📊</div>
            {Object.entries(byCategory).sort((a,b)=>b[1]-a[1]).map(([cat,amt])=>(
              <div key={cat} style={{marginBottom:8}}>
                <div style={{...ss.row,marginBottom:3}}><span style={{fontSize:12}}>{cat}</span><span style={{fontSize:12,fontWeight:"bold",color:C.accent}}>₹{amt.toFixed(0)}</span></div>
                <div style={ss.bar}><div style={{height:"100%",width:`${pct(amt,totalSpent)}%`,background:C.accent,borderRadius:99}}/></div>
              </div>
            ))}
          </div>
        )}
        <div style={ss.card}>
          <div style={ss.ttl}>Expenses 📋</div>
          {d.expenses.length===0&&<div style={{fontSize:13,color:C.muted,textAlign:"center"}}>Nothing logged</div>}
          {[...d.expenses].reverse().map(e=>(
            <div key={e.id} style={{...ss.row,marginBottom:10,paddingBottom:10,borderBottom:`1px solid ${C.border}`}}>
              <div><div style={{fontSize:13}}>{e.l}</div><div style={{fontSize:11,color:C.muted}}>{e.date} · {e.cat}</div></div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:C.danger,fontWeight:"bold"}}>−₹{(+e.a).toFixed(0)}</span>
                <button style={{background:"transparent",border:"none",color:C.muted,cursor:"pointer",fontSize:16}} onClick={()=>upd(x=>x.expenses=x.expenses.filter(ex=>ex.id!==e.id))}>×</button>
              </div>
            </div>
          ))}
          {d.expenses.length>0&&<div style={{...ss.row,fontWeight:"bold",fontSize:13}}><span>Total</span><span style={{color:C.danger}}>₹{totalSpent.toFixed(0)}</span></div>}
        </div>
        <div style={ss.card}>
          <div style={ss.ttl}>Outstanding / EMI 💳</div>
          <div style={{display:"flex",gap:6,marginBottom:8}}>
            <input style={{...ss.inp,flex:2}} placeholder="e.g. Tuition, EMI..." value={debtForm.l} onChange={e=>setDebtForm({...debtForm,l:e.target.value})}/>
            <input style={{...ss.inp,flex:1}} placeholder="₹" type="number" value={debtForm.a} onChange={e=>setDebtForm({...debtForm,a:e.target.value})}/>
          </div>
          <div style={{display:"flex",gap:6,marginBottom:8}}>
            <input style={{...ss.inp,flex:1}} placeholder="Due date" value={debtForm.due} onChange={e=>setDebtForm({...debtForm,due:e.target.value})}/>
            <button style={{...ss.btn("primary"),flexShrink:0}} onClick={()=>{if(debtForm.l&&debtForm.a){upd(x=>x.debts.push({...debtForm,id:Date.now()}));setDebtForm({l:"",a:"",due:""});}}}>Add</button>
          </div>
          {d.debts.map(x=>(
            <div key={x.id} style={{...ss.row,marginBottom:8}}>
              <div><div style={{fontSize:13}}>{x.l}</div>{x.due&&<div style={{fontSize:11,color:C.warn}}>Due: {x.due}</div>}</div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:C.warn,fontWeight:"bold"}}>₹{(+x.a).toFixed(0)}</span>
                <button style={{background:"transparent",border:"none",color:C.muted,cursor:"pointer"}} onClick={()=>upd(n=>n.debts=n.debts.filter(dd=>dd.id!==x.id))}>×</button>
              </div>
            </div>
          ))}
          {d.debts.length>0&&<div style={{...ss.row,borderTop:`1px solid ${C.border}`,paddingTop:8,marginTop:6,fontWeight:"bold"}}><span>Total</span><span style={{color:C.warn}}>₹{totalOwed.toFixed(0)}</span></div>}
        </div>
        <div style={ss.alert(C.mint)}>💡 Every rupee tracked is a rupee controlled. 🌱</div>
      </div>
    );
  };

  // ══ SELF CARE ═════════════════════════════════════════════════════
  const Care=()=>(
    <div style={{padding:"16px 14px"}}>
      <div style={ss.alert(C.accent)}>🌸 Self-care is not indulgence — it is maintenance. You deserve it.</div>
      <div style={ss.card}>
        <div style={ss.ttl}>Your Self Care ✨</div>
        {[{k:"hair",l:"Oil hair 💆‍♀️"},{k:"skin",l:"Full skincare 🧴"}].map(({k,l})=>(
          <div key={k} style={{...ss.row,marginBottom:12}}>
            <label style={{display:"flex",alignItems:"center",gap:10,fontSize:13,cursor:"pointer"}}><input type="checkbox" style={ss.cb} checked={d.sc[k]||false} onChange={e=>upd(x=>x.sc[k]=e.target.checked)}/> {l}</label>
            {d.sc[k]&&<span style={ss.tag(C.success)}>✓</span>}
          </div>
        ))}
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>Study & Growth 📖</div>
        <div style={{fontSize:13,color:C.muted,marginBottom:10,lineHeight:1.7}}>20 mins a day = extraordinary growth in a year. 🌱</div>
        <input style={ss.inp} placeholder="What I'm studying this week..." value={d.studyNote} onChange={e=>upd(x=>x.studyNote=e.target.value)}/>
      </div>
      <div style={ss.card}>
        <div style={{fontSize:14,color:C.gold,fontStyle:"italic",lineHeight:1.7,textAlign:"center"}}>"I am allowed to be both a masterpiece and a work in progress simultaneously." 🌟</div>
      </div>
    </div>
  );

  // ══ WEEKLY ════════════════════════════════════════════════════════
  const Weekly=()=>(
    <div style={{padding:"16px 14px"}}>
      <div style={ss.alert(C.gold)}>📅 Every Sunday is a new beginning. Look back, then forward.</div>
      {/* Upcoming important dates */}
      <div style={ss.card}>
        <div style={ss.ttl}>📌 Coming Up</div>
        <div style={{fontSize:13,lineHeight:2.2,color:C.muted}}>
          <div>🏫 <b style={{color:C.text}}>25 May</b> — Zoya's first day of school</div>
          <div>🏫 <b style={{color:C.text}}>27 May</b> — Ayat's first day of school</div>
          <div>📞 <b style={{color:C.warn}}>Before 1 Jun</b> — Confirm Ayat's Kannada teacher</div>
          <div>📚 <b style={{color:C.text}}>1 Jun</b> — Ayat's Kannada classes begin</div>
          <div>💊 <b style={{color:C.text}}>1 Jun</b> — Start B12 strips (daily)</div>
          <div>🩸 <b style={{color:C.purple}}>July</b> — Book blood tests: Zoya + Asma + Ammi</div>
          <div>💊 <b style={{color:C.warn}}>15th every month</b> — Restock Ammi's meds (sugar + Placida)</div>
          <div>💸 <b style={{color:C.danger}}>1st every month</b> — Tuition fees due: ₹7,000</div>
        </div>
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>Last Week Wins ✅</div>
        <textarea style={{...ss.inp,minHeight:90,resize:"vertical"}} placeholder="Wins, pride moments..." value={d.weekWins} onChange={e=>upd(x=>x.weekWins=e.target.value)}/>
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>This Week Intentions 🎯</div>
        <textarea style={{...ss.inp,minHeight:90,resize:"vertical"}} placeholder="Top priorities, what needs attention..." value={d.weekPlan} onChange={e=>upd(x=>x.weekPlan=e.target.value)}/>
      </div>
      <div style={ss.card}>
        <div style={ss.ttl}>Snapshot 📊</div>
        <div style={{fontSize:13,lineHeight:2.2,color:C.muted}}>
          <div>💰 Salary: <b style={{color:C.text}}>{salary?`₹${salary.toLocaleString("en-IN")}`:"Not set"}</b></div>
          <div>💸 Spent: <b style={{color:C.danger}}>₹{totalSpent.toFixed(0)}</b></div>
          <div>💳 Owed: <b style={{color:C.warn}}>₹{totalOwed.toFixed(0)}</b></div>
          <div>💚 Balance: <b style={{color:balance<0?C.danger:C.mint}}>₹{balance.toLocaleString("en-IN")}</b></div>
          <div>🛒 Pantry gaps: <b style={{color:C.danger}}>{missing.length}</b></div>
          <div>💊 Meds: <b style={{color:C.text}}>{medsDone}/{d.meds.length}</b></div>
          <div>👟 Steps: <b style={{color:C.text}}>{d.steps.toLocaleString()}</b></div>
          <div>🧠 Mood: <b style={{color:C.text}}>{d.mood||"Not set"}</b></div>
        </div>
      </div>
      <button style={{...ss.btn("ghost"),width:"100%",color:C.danger,border:`1px solid ${C.danger}40`}} onClick={()=>{if(window.confirm("Reset daily trackers? Notes, salary & plans kept.")){upd(x=>{x.steps=0;x.mood=null;x.water=0;x.igUsed=0;x.expenses=[];x.momMeds=false;x.meds=x.meds.map(m=>({...m,done:false}));x.sc={hair:false,skin:false,exercise:false,meditate:false,read:false};x.kids=x.kids.map(k=>({...k,hair:false,skin:false,screenUsed:0,tiffinToday:""}));});}}}>🔄 Reset Daily Trackers</button>
    </div>
  );

  // ══ AI CHAT ═══════════════════════════════════════════════════════
  const AIChat=()=>(
    <div style={{padding:"0 14px 14px"}}>
      <div style={ss.div}/>
      <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:8,fontWeight:"bold"}}>✨ Your Personal AI Partner</div>
      <div ref={chatRef} style={{...ss.card,minHeight:100,maxHeight:240,overflowY:"auto",marginBottom:10}}>
        {chat.length===0&&<div style={{fontSize:13,color:C.muted,lineHeight:1.8}}>Hi Asma! 👋 App updated with Zoya & Ayat's full schedules, all your supplements, school dates, Kannada class reminder, screen time trackers & more. How can I help you today? 💛</div>}
        {chat.map((m,i)=>(<div key={i} style={{marginBottom:10,padding:"9px 12px",borderRadius:12,background:m.role==="user"?C.accent+"22":C.mint+"22",border:`1px solid ${m.role==="user"?C.accent+"44":C.mint+"44"}`,fontSize:13,lineHeight:1.6}}><span style={{fontSize:10,color:C.muted,display:"block",marginBottom:3}}>{m.role==="user"?"You":"✨ Assistant"}</span>{m.content}</div>))}
        {aiLoading&&<div style={{fontSize:13,color:C.muted,fontStyle:"italic"}}>Thinking... 💭</div>}
      </div>
      <div style={{display:"flex",gap:8,marginBottom:8}}>
        <input style={{...ss.inp,flex:1}} placeholder="Ask me anything..." value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")sendAI();}}/>
        <button style={ss.btn("primary")} onClick={sendAI}>↑</button>
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
        {["Motivate me 💪","Tiffin ideas?","Budget tip","I'm overwhelmed","Quick dinner?","ADHD tip 🧠"].map(q=>(<button key={q} style={{...ss.btn("ghost"),fontSize:11,padding:"5px 10px"}} onClick={()=>setMsg(q)}>{q}</button>))}
      </div>
    </div>
  );

  const panels={home:<Home/>,wellness:<Wellness/>,meals:<Meals/>,pantry:<Pantry/>,family:<Family/>,finance:<Finance/>,care:<Care/>,weekly:<Weekly/>};

  return(
    <div style={ss.app}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;0,700;1,400&display=swap');*{box-sizing:border-box;}::-webkit-scrollbar{display:none;}button{transition:opacity .15s;}button:active{opacity:.7;}select{appearance:none;}`}</style>
      <div style={{background:"linear-gradient(135deg,#1a1828,#0f0e17)",padding:"20px 16px 14px",borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,zIndex:100}}>
        <div style={ss.row}>
          <div>
            <div style={{fontSize:20,fontWeight:"bold",color:C.accent}}>{greet()}, Asma 💛</div>
            <div style={{fontSize:11,color:C.muted,marginTop:2,fontStyle:"italic"}}>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:10,color:C.muted}}>Steps</div>
            <div style={{fontSize:20,fontWeight:"bold",color:pct(d.steps,d.stepGoal)>=100?C.success:C.accent}}>{d.steps.toLocaleString()}</div>
            {salary>0&&<div style={{fontSize:10,color:balance<0?C.danger:C.mint}}>₹{balance.toLocaleString("en-IN")} left</div>}
          </div>
        </div>
      </div>
      <div style={{display:"flex",overflowX:"auto",gap:5,padding:"8px 14px",background:C.card,borderBottom:`1px solid ${C.border}`,position:"sticky",top:68,zIndex:99,scrollbarWidth:"none"}}>
        {TABS.map(t=>(<button key={t.id} style={{flexShrink:0,padding:"5px 12px",borderRadius:20,border:`1px solid ${tab===t.id?C.accent:C.border}`,background:tab===t.id?C.accent:"transparent",color:tab===t.id?"#fff":C.muted,fontSize:11,cursor:"pointer",fontFamily:"'Lora',serif",fontWeight:tab===t.id?"bold":"normal",transition:"all .2s"}} onClick={()=>setTab(t.id)}>{t.e} {t.l}</button>))}
      </div>
      {panels[tab]}
      <AIChat/>
    </div>
  );
}
