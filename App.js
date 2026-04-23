import { useState, useMemo } from "react";

const C = {
  solar:"#f59e0b", solarDk:"#d97706", sky:"#0ea5e9", skyDk:"#0284c7",
  leaf:"#10b981", leafDk:"#059669", night:"#0f172a", slate:"#1e293b",
  mid:"#334155", muted:"#64748b", soft:"#94a3b8", border:"#e2e8f0",
  bg:"#f0f9ff", white:"#ffffff", red:"#ef4444", orange:"#f97316", purple:"#8b5cf6",
};

const USERS = [
  { id:"admin",  name:"管理者（日本支社長）", password:"admin",  role:"admin",  avatar:"👔" },
  { id:"sales1", name:"営業部 — 山田 花子",   password:"sales",  role:"sales",  avatar:"💼" },
  { id:"logi1",  name:"物流部 — 田中 健一",   password:"logi",   role:"logi",   avatar:"🚚" },
  { id:"after1", name:"AS部門 — 鈴木 翔太",   password:"after",  role:"after",  avatar:"🔧" },
];

const ROLE_LABELS = { admin:"管理者", sales:"営業", logi:"物流", after:"アフターサービス" };
const ROLE_COLORS = { admin:C.purple, sales:C.sky, logi:C.solar, after:C.leaf };

const initCustomers = [
  { id:1, name:"東日本ソーラー施工株式会社",    contact:"佐藤 大輔",  phone:"03-1111-2222", email:"sato@higashi-solar.co.jp",  region:"関東",  rank:"S", status:"顧客",    totalOrder:48500000 },
  { id:2, name:"関西グリーンエネルギー工業",    contact:"田村 美咲",  phone:"06-3333-4444", email:"tamura@kg-energy.co.jp",    region:"関西",  rank:"A", status:"顧客",    totalOrder:22100000 },
  { id:3, name:"中部再生可能エネルギー株式会社",contact:"中村 隆",    phone:"052-5555-6666",email:"nakamura@chubu-re.co.jp",   region:"中部",  rank:"A", status:"顧客",    totalOrder:18700000 },
  { id:4, name:"九州ソーラーパートナーズ",      contact:"山口 祐樹",  phone:"092-7777-8888", email:"yamaguchi@kyushu-sp.co.jp",region:"九州",  rank:"B", status:"見込み客", totalOrder:0 },
  { id:5, name:"北海道クリーンパワー株式会社",  contact:"高橋 愛",   phone:"011-9999-0000", email:"takahashi@hk-cleanpower.jp",region:"北海道",rank:"B", status:"見込み客", totalOrder:0 },
];

const initOrders = [
  { id:"ORD-001", customerId:1, title:"川崎工業団地 メガソーラー案件", date:"2026-03-15", deliveryDate:"2026-05-20", status:"納品完了",    items:[{name:"SolarMax 550W ハーフセル",qty:500,unitPrice:36000},{name:"架台セット",qty:50,unitPrice:42000}], note:"分割納品2回完了。", paymentStatus:"入金済み" },
  { id:"ORD-002", customerId:2, title:"堺市工場屋根 太陽光発電",       date:"2026-04-01", deliveryDate:"2026-06-10", status:"国内輸送中",  items:[{name:"SolarMax 700W 両面発電",qty:200,unitPrice:52000},{name:"パワコン 10kW 三相",qty:10,unitPrice:148000}], note:"", paymentStatus:"請求済み" },
  { id:"ORD-003", customerId:3, title:"名古屋住宅団地 一括案件",       date:"2026-04-10", deliveryDate:"2026-07-01", status:"通関中",      items:[{name:"SolarMax 400W モノクリスタル",qty:300,unitPrice:28000},{name:"パワコン 5kW 単相",qty:30,unitPrice:85000}], note:"通関書類確認中。", paymentStatus:"未請求" },
  { id:"ORD-004", customerId:1, title:"茨城メガソーラー第2期",         date:"2026-04-18", deliveryDate:"2026-08-15", status:"生産中",      items:[{name:"SolarMax 700W 両面発電",qty:800,unitPrice:52000},{name:"パワコン 10kW 三相",qty:40,unitPrice:148000},{name:"架台セット",qty:80,unitPrice:42000}], note:"中国工場生産着手済み。", paymentStatus:"未請求" },
];

const initInventory = [
  { modelId:"M-400", name:"SolarMax 400W モノクリスタル", stock:340, reserved:120, incoming:500, location:"千葉倉庫" },
  { modelId:"M-550", name:"SolarMax 550W ハーフセル",     stock:210, reserved:80,  incoming:300, location:"千葉倉庫" },
  { modelId:"M-700", name:"SolarMax 700W 両面発電",        stock:88,  reserved:60,  incoming:200, location:"大阪倉庫" },
  { modelId:"INV-5", name:"パワコン 5kW 単相",             stock:45,  reserved:20,  incoming:50,  location:"千葉倉庫" },
  { modelId:"INV-10",name:"パワコン 10kW 三相",            stock:22,  reserved:10,  incoming:30,  location:"大阪倉庫" },
  { modelId:"ACC-01",name:"架台セット（10枚用）",          stock:180, reserved:60,  incoming:100, location:"千葉倉庫" },
];

const initShipments = [
  { id:"SHP-001", orderId:"ORD-002", title:"堺市案件 — 広州→大阪",
    origin:"中国 広州港", destination:"大阪 堺市現場", etd:"2026-04-20", eta:"2026-05-28",
    status:"国内輸送中", carrier:"日本通運", vessel:"COSCO STAR", container:"CSQU3054383",
    tasks:[
      {id:"t1",name:"中国工場 出荷",      start:"2026-04-15",end:"2026-04-18",status:"完了"},
      {id:"t2",name:"広州港 積込み",       start:"2026-04-19",end:"2026-04-20",status:"完了"},
      {id:"t3",name:"海上輸送",            start:"2026-04-21",end:"2026-05-05",status:"完了"},
      {id:"t4",name:"大阪港 輸入通関",    start:"2026-05-06",end:"2026-05-10",status:"完了"},
      {id:"t5",name:"国内倉庫→現場配送",  start:"2026-05-20",end:"2026-05-28",status:"進行中"},
      {id:"t6",name:"現場納品・検収",      start:"2026-05-28",end:"2026-06-10",status:"未着手"},
    ],
    costs:[
      {id:"c1",name:"海上フレート（日本通運）",cost:1850000,selected:true},
      {id:"c2",name:"大阪港 通関費用",cost:320000,selected:true},
      {id:"c3",name:"国内陸送（ヤマトロジスティクス）",cost:480000,selected:true},
      {id:"c4",name:"比較見積（近鉄物流）",cost:2100000,selected:false},
    ]},
  { id:"SHP-002", orderId:"ORD-003", title:"名古屋案件 — 上海→名古屋",
    origin:"中国 上海港", destination:"名古屋 現場", etd:"2026-05-01", eta:"2026-06-25",
    status:"通関中", carrier:"商船三井", vessel:"MOL TRIUMPH", container:"MOLU7820441",
    tasks:[
      {id:"t7",name:"中国工場 出荷",      start:"2026-04-25",end:"2026-04-28",status:"完了"},
      {id:"t8",name:"上海港 積込み",       start:"2026-04-29",end:"2026-05-01",status:"完了"},
      {id:"t9",name:"海上輸送",            start:"2026-05-02",end:"2026-05-18",status:"完了"},
      {id:"t10",name:"名古屋港 輸入通関", start:"2026-05-19",end:"2026-05-30",status:"進行中"},
      {id:"t11",name:"国内配送",           start:"2026-06-01",end:"2026-06-20",status:"未着手"},
      {id:"t12",name:"現場納品・検収",     start:"2026-06-21",end:"2026-06-25",status:"未着手"},
    ],
    costs:[
      {id:"c5",name:"海上フレート（商船三井）",cost:1420000,selected:true},
      {id:"c6",name:"名古屋港 通関費用",cost:295000,selected:true},
      {id:"c7",name:"国内陸送（日本通運）",cost:380000,selected:true},
    ]},
];

const initTickets = [
  { id:"AS-001", customerId:1, orderId:"ORD-001", type:"故障", priority:"高", title:"川崎現場 パネル3枚 出力低下", status:"対応中", reported:"2026-04-20", scheduled:"2026-04-25", engineer:"鈴木 翔太", site:"神奈川県川崎市 工業団地A区", description:"設置後6ヶ月でパネル3枚の出力が定格比20%低下。パネル交換対応予定。", warranty:true },
  { id:"AS-002", customerId:2, orderId:"ORD-002", type:"定期点検", priority:"中", title:"堺市工場 半期定期点検", status:"予定", reported:"2026-04-15", scheduled:"2026-07-01", engineer:"未割当", site:"大阪府堺市 工場屋根", description:"6ヶ月定期点検。接続確認・清掃・発電量確認。", warranty:false },
  { id:"AS-003", customerId:3, orderId:"ORD-001", type:"問い合わせ", priority:"低", title:"モニタリングアプリ 表示エラー", status:"解決済み", reported:"2026-04-10", scheduled:"2026-04-12", engineer:"鈴木 翔太", site:"リモート対応", description:"ファームウェア更新で解決済み。", warranty:false },
];

const fmt = v=>`¥${Number(v).toLocaleString("ja-JP")}`;
const fmtN = v=>Number(v).toLocaleString("ja-JP");
const orderTotal = o=>o.items.reduce((s,i)=>s+i.qty*i.unitPrice,0);
const today = new Date().toISOString().split("T")[0];
const addDays = (d,n)=>{const r=new Date(d);r.setDate(r.getDate()+n);return r.toISOString().split("T")[0];};
const daysBetween=(a,b)=>Math.max(1,Math.round((new Date(b)-new Date(a))/86400000)+1);

const ORD_COLORS={生産中:C.solar,通関中:C.sky,国内輸送中:C.purple,現場納品待ち:C.orange,納品完了:C.leaf,キャンセル:C.red};
const TKT_P_C={高:C.red,中:C.solar,低:C.soft};
const TKT_S_C={予定:C.soft,対応中:C.sky,解決済み:C.leaf,クローズ:C.mid};
const TASK_C={未着手:C.soft,進行中:C.solar,完了:C.leaf,遅延:C.red};
const RANK_C={S:C.solar,A:C.sky,B:C.leaf,C:C.soft};

const iS={padding:"9px 11px",borderRadius:8,border:`1.5px solid ${C.border}`,fontSize:13,fontFamily:"inherit",outline:"none",background:C.white,boxSizing:"border-box"};
const lS={fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:4};

const Badge=({label,color,sz=12})=>(
  <span style={{background:color+"22",color,border:`1px solid ${color}44`,borderRadius:6,padding:`2px ${sz>12?"14px":"10px"}`,fontSize:sz,fontWeight:700,whiteSpace:"nowrap"}}>{label}</span>
);

// ── LOGIN ──
function Login({onLogin}){
  const [id,setId]=useState(""),[ pw,setPw]=useState(""),[ err,setErr]=useState("");
  const go=()=>{const u=USERS.find(u=>u.id===id&&u.password===pw);u?onLogin(u):setErr("IDまたはパスワードが違います");};
  return(
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${C.night} 0%,#0c2340 55%,${C.night} 100%)`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Noto Sans JP',sans-serif",position:"relative",overflow:"hidden"}}>
      {[320,500,680].map(s=><div key={s} style={{position:"absolute",top:"50%",left:"50%",width:s,height:s,border:`1px solid ${C.solar}15`,borderRadius:"50%",transform:"translate(-50%,-50%)"}}/>)}
      <div style={{position:"absolute",top:"28%",left:"56%",width:260,height:260,background:`radial-gradient(circle,${C.solar}18 0%,transparent 70%)`,borderRadius:"50%"}}/>
      <div style={{width:430,background:"rgba(15,23,42,0.94)",backdropFilter:"blur(20px)",borderRadius:24,padding:52,boxShadow:"0 32px 80px #000a",border:`1px solid ${C.solar}28`,position:"relative",zIndex:1}}>
        <div style={{textAlign:"center",marginBottom:38}}>
          <div style={{fontSize:52,marginBottom:10}}>☀️</div>
          <div style={{fontSize:26,fontWeight:900,color:C.white,letterSpacing:"-0.5px"}}>SolarFlow CRM</div>
          <div style={{fontSize:13,color:C.solar,marginTop:5,fontWeight:600}}>太陽光パネル 統合管理システム</div>
          <div style={{fontSize:11,color:C.soft,marginTop:3}}>中国本社 → 日本支社 → 工事現場</div>
        </div>
        {[["ユーザーID",id,setId,"text"],["パスワード",pw,setPw,"password"]].map(([l,v,s,t])=>(
          <div key={l} style={{marginBottom:16}}>
            <label style={{...lS,color:C.soft}}>{l}</label>
            <input value={v} onChange={e=>s(e.target.value)} type={t} onKeyDown={e=>e.key==="Enter"&&go()} style={{...iS,width:"100%",background:"rgba(255,255,255,0.07)",border:"1.5px solid rgba(255,255,255,0.13)",color:C.white,fontSize:14}}/>
          </div>
        ))}
        {err&&<div style={{color:C.red,fontSize:13,marginBottom:8,textAlign:"center"}}>{err}</div>}
        <button onClick={go} style={{width:"100%",padding:14,background:`linear-gradient(90deg,${C.solarDk},${C.solar})`,color:C.night,border:"none",borderRadius:12,fontSize:15,fontWeight:900,cursor:"pointer",marginTop:8,fontFamily:"inherit"}}>ログイン</button>
        <div style={{marginTop:24,background:"rgba(255,255,255,0.05)",borderRadius:10,padding:16,fontSize:12,color:C.soft,lineHeight:2.1}}>
          <div style={{fontWeight:700,color:C.solar,marginBottom:4}}>デモ用アカウント</div>
          <div>管理者：<b style={{color:C.white}}>admin</b> / admin &nbsp;|&nbsp; 営業：<b style={{color:C.white}}>sales1</b> / sales</div>
          <div>物流：<b style={{color:C.white}}>logi1</b> / logi &nbsp;|&nbsp; AS：<b style={{color:C.white}}>after1</b> / after</div>
        </div>
      </div>
    </div>
  );
}

// ── DASHBOARD ──
function Dashboard({customers,orders,inventory,shipments,tickets}){
  const rev=orders.filter(o=>o.status==="納品完了").reduce((s,o)=>s+orderTotal(o),0);
  const pipe=orders.filter(o=>o.status!=="納品完了"&&o.status!=="キャンセル").reduce((s,o)=>s+orderTotal(o),0);
  const stock=inventory.reduce((s,i)=>s+i.stock,0);
  const openT=tickets.filter(t=>t.status!=="解決済み"&&t.status!=="クローズ").length;
  const flowSteps=[
    {icon:"🏭",label:"中国工場",sub:"生産・出荷",color:C.solar,cnt:orders.filter(o=>o.status==="生産中").length},
    {icon:"🚢",label:"海上輸送",sub:"輸出・船積み",color:C.sky,cnt:shipments.filter(s=>["海上輸送中"].includes(s.status)).length},
    {icon:"🛃",label:"輸入通関",sub:"日本港・通関",color:C.orange,cnt:orders.filter(o=>o.status==="通関中").length},
    {icon:"🏪",label:"国内倉庫",sub:`在庫 ${fmtN(stock)}枚`,color:C.purple,cnt:null},
    {icon:"🚚",label:"国内配送",sub:"現場へ配送",color:C.leaf,cnt:orders.filter(o=>o.status==="国内輸送中").length},
    {icon:"👷",label:"工事現場",sub:"施工・納品",color:"#059669",cnt:orders.filter(o=>o.status==="納品完了").length},
  ];
  return(
    <div>
      <h2 style={{fontSize:22,fontWeight:900,color:C.night,marginBottom:4}}>ダッシュボード</h2>
      <div style={{fontSize:13,color:C.muted,marginBottom:22}}>中国本社 → 日本支社 → 工事現場 — リアルタイム管理</div>

      {/* Supply chain */}
      <div style={{background:`linear-gradient(135deg,${C.night} 0%,${C.slate} 100%)`,borderRadius:20,padding:"22px 28px",marginBottom:22,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-50,right:-50,width:200,height:200,background:`radial-gradient(circle,${C.solar}15 0%,transparent 70%)`,borderRadius:"50%"}}/>
        <div style={{fontSize:12,fontWeight:700,color:C.solar,marginBottom:16,letterSpacing:"0.1em"}}>☀️  サプライチェーン フロー</div>
        <div style={{display:"flex",alignItems:"center",overflowX:"auto",paddingBottom:4}}>
          {flowSteps.map((step,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",flexShrink:0}}>
              <div style={{textAlign:"center",padding:"0 18px"}}>
                <div style={{fontSize:28,marginBottom:5}}>{step.icon}</div>
                <div style={{fontSize:13,fontWeight:800,color:C.white}}>{step.label}</div>
                <div style={{fontSize:10,color:C.soft,marginTop:2}}>{step.sub}</div>
                {step.cnt!==null&&<div style={{marginTop:6,background:step.color+"30",color:step.color,border:`1px solid ${step.color}55`,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:700,display:"inline-block"}}>{step.cnt}件</div>}
              </div>
              {i<flowSteps.length-1&&<div style={{width:32,height:2,background:`linear-gradient(90deg,${flowSteps[i].color},${flowSteps[i+1].color})`,flexShrink:0,position:"relative"}}>
                <span style={{position:"absolute",right:-8,top:"50%",transform:"translateY(-50%)",color:flowSteps[i+1].color,fontSize:13}}>▶</span>
              </div>}
            </div>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:13,marginBottom:22}}>
        {[
          {icon:"💰",label:"成約済み売上",value:fmt(rev),color:C.leaf},
          {icon:"📋",label:"パイプライン",value:fmt(pipe),color:C.sky},
          {icon:"🏗️",label:"取引施工業者",value:`${customers.length}社`,color:C.night},
          {icon:"📦",label:"国内在庫",value:`${fmtN(stock)}枚`,color:C.solar},
          {icon:"🚢",label:"輸送中",value:`${shipments.filter(s=>s.status!=="納品完了").length}件`,color:C.purple},
          {icon:"🔧",label:"未解決AS",value:`${openT}件`,color:openT>0?C.red:C.leaf},
        ].map(k=>(
          <div key={k.label} style={{background:C.white,borderRadius:14,padding:"18px 20px",border:`1px solid ${C.border}`,boxShadow:"0 1px 3px #0001"}}>
            <div style={{fontSize:24,marginBottom:5}}>{k.icon}</div>
            <div style={{fontSize:11,color:C.soft,fontWeight:600,marginBottom:3}}>{k.label}</div>
            <div style={{fontSize:18,fontWeight:900,color:k.color}}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div style={{background:C.white,borderRadius:16,padding:22,border:`1px solid ${C.border}`}}>
          <div style={{fontSize:14,fontWeight:800,color:C.night,marginBottom:14}}>🗂️ 受注案件 状況</div>
          {orders.map(o=>{const cust=customers.find(c=>c.id===o.customerId);const col=ORD_COLORS[o.status]||C.soft;return(
            <div key={o.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${C.bg}`}}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:C.night}}>{o.title.slice(0,20)}{o.title.length>20?"…":""}</div>
                <div style={{fontSize:11,color:C.soft}}>{cust?.name.slice(0,14)} · {o.deliveryDate}</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                <Badge label={o.status} color={col}/>
                <span style={{fontSize:13,fontWeight:800,color:C.night}}>{fmt(orderTotal(o))}</span>
              </div>
            </div>
          );})}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{background:C.white,borderRadius:16,padding:22,border:`1px solid ${C.border}`}}>
            <div style={{fontSize:14,fontWeight:800,color:C.night,marginBottom:12}}>🔧 未解決 アフターサービス</div>
            {tickets.filter(t=>t.status!=="解決済み"&&t.status!=="クローズ").map(t=>{
              const cust=customers.find(c=>c.id===t.customerId);
              return(
                <div key={t.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.bg}`}}>
                  <div><div style={{fontSize:13,fontWeight:700,color:C.night}}>{t.title.slice(0,18)}…</div><div style={{fontSize:11,color:C.soft}}>{cust?.name.slice(0,14)}</div></div>
                  <div style={{display:"flex",gap:5}}><Badge label={t.priority} color={TKT_P_C[t.priority]}/><Badge label={t.status} color={TKT_S_C[t.status]}/></div>
                </div>
              );
            })}
            {tickets.filter(t=>t.status!=="解決済み"&&t.status!=="クローズ").length===0&&<div style={{color:C.soft,fontSize:13}}>未解決なし ✅</div>}
          </div>
          <div style={{background:C.white,borderRadius:16,padding:22,border:`1px solid ${C.border}`}}>
            <div style={{fontSize:14,fontWeight:800,color:C.night,marginBottom:12}}>📦 在庫アラート</div>
            {inventory.filter(i=>(i.stock-i.reserved)<50).map(i=>(
              <div key={i.modelId} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:`1px solid ${C.bg}`}}>
                <div style={{fontSize:13,fontWeight:600,color:C.night}}>{i.name.slice(0,18)}…</div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}><span style={{fontSize:13,fontWeight:700,color:C.red}}>残{i.stock-i.reserved}枚</span><Badge label="要発注" color={C.red}/></div>
              </div>
            ))}
            {inventory.filter(i=>(i.stock-i.reserved)<50).length===0&&<div style={{color:C.soft,fontSize:13}}>在庫は十分です ✅</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CUSTOMERS ──
function CustomersView({customers,setCustomers,orders}){
  const [modal,setModal]=useState(null);const [form,setForm]=useState({});
  const regions=["関東","関西","中部","九州","北海道","東北","中国・四国","沖縄"];
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
        <div><h2 style={{fontSize:22,fontWeight:900,color:C.night}}>施工業者 管理</h2><div style={{fontSize:13,color:C.muted,marginTop:2}}>顧客（工事会社・施工業者）の情報管理</div></div>
        <button onClick={()=>{setForm({name:"",contact:"",phone:"",email:"",region:"関東",rank:"B",status:"見込み客",totalOrder:0});setModal("new");}} style={{padding:"10px 20px",background:C.night,color:C.white,border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:14,fontFamily:"inherit"}}>＋ 施工業者を追加</button>
      </div>
      {customers.map(c=>{
        const cOrders=orders.filter(o=>o.customerId===c.id);
        const active=cOrders.filter(o=>o.status!=="納品完了"&&o.status!=="キャンセル").length;
        return(
          <div key={c.id} style={{background:C.white,borderRadius:16,padding:"16px 22px",border:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:18,marginBottom:10,boxShadow:"0 1px 3px #0001"}}>
            <div style={{width:48,height:48,borderRadius:14,background:RANK_C[c.rank]+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:RANK_C[c.rank],flexShrink:0}}>{c.rank}</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                <span style={{fontSize:15,fontWeight:800,color:C.night}}>{c.name}</span>
                <Badge label={c.status} color={c.status==="顧客"?C.leaf:C.sky}/>
                <Badge label={c.region} color={C.muted}/>
              </div>
              <div style={{fontSize:13,color:C.muted}}>担当：{c.contact} · {c.phone} · {c.email}</div>
            </div>
            <div style={{display:"flex",gap:22,alignItems:"center"}}>
              <div style={{textAlign:"right"}}><div style={{fontSize:18,fontWeight:900,color:C.night}}>{fmt(c.totalOrder)}</div><div style={{fontSize:11,color:C.soft}}>累計発注額</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:18,fontWeight:900,color:C.sky}}>{active}件</div><div style={{fontSize:11,color:C.soft}}>進行中案件</div></div>
              <button onClick={()=>{setForm({...c});setModal(c);}} style={{padding:"8px 14px",background:"#f1f5f9",border:"none",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600}}>編集</button>
            </div>
          </div>
        );
      })}
      {modal&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit"}}>
          <div style={{background:C.white,borderRadius:20,padding:32,width:500,boxShadow:"0 8px 40px #0003"}}>
            <h3 style={{fontSize:17,fontWeight:800,marginBottom:20,color:C.night}}>{modal==="new"?"施工業者を追加":"施工業者を編集"}</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>会社名</label><input style={{...iS,width:"100%"}} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
              <div><label style={lS}>担当者</label><input style={{...iS,width:"100%"}} value={form.contact} onChange={e=>setForm(f=>({...f,contact:e.target.value}))}/></div>
              <div><label style={lS}>ランク</label><select style={{...iS,width:"100%"}} value={form.rank} onChange={e=>setForm(f=>({...f,rank:e.target.value}))}>{["S","A","B","C"].map(r=><option key={r}>{r}</option>)}</select></div>
              <div><label style={lS}>メール</label><input style={{...iS,width:"100%"}} value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></div>
              <div><label style={lS}>電話</label><input style={{...iS,width:"100%"}} value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></div>
              <div><label style={lS}>地域</label><select style={{...iS,width:"100%"}} value={form.region} onChange={e=>setForm(f=>({...f,region:e.target.value}))}>{regions.map(r=><option key={r}>{r}</option>)}</select></div>
              <div><label style={lS}>ステータス</label><select style={{...iS,width:"100%"}} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{["顧客","見込み客","休眠"].map(s=><option key={s}>{s}</option>)}</select></div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:20,justifyContent:"flex-end"}}>
              <button onClick={()=>setModal(null)} style={{padding:"10px 22px",border:`1.5px solid ${C.border}`,borderRadius:8,background:C.white,cursor:"pointer",fontWeight:600,fontFamily:"inherit"}}>キャンセル</button>
              <button onClick={()=>{if(modal==="new")setCustomers(p=>[...p,{...form,id:Date.now()}]);else setCustomers(p=>p.map(x=>x.id===modal.id?{...modal,...form}:x));setModal(null);}} style={{padding:"10px 22px",background:C.night,color:C.white,border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── ORDERS ──
function OrdersView({orders,setOrders,customers,user}){
  const [modal,setModal]=useState(null);const [form,setForm]=useState({});
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><h2 style={{fontSize:22,fontWeight:900,color:C.night}}>受注・見積管理</h2><div style={{fontSize:13,color:C.muted,marginTop:2}}>案件別 パネル受注・見積の管理</div></div>
        {(user.role==="admin"||user.role==="sales")&&<button onClick={()=>{setForm({title:"",customerId:customers[0]?.id,date:today,deliveryDate:addDays(today,60),status:"生産中",items:[],note:"",paymentStatus:"未請求"});setModal("new");}} style={{padding:"10px 20px",background:C.night,color:C.white,border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:14,fontFamily:"inherit"}}>＋ 新規受注</button>}
      </div>
      <div style={{display:"flex",gap:10,marginBottom:20,overflowX:"auto",paddingBottom:4}}>
        {Object.entries(ORD_COLORS).map(([status,color])=>{const cnt=orders.filter(o=>o.status===status).length;const val=orders.filter(o=>o.status===status).reduce((s,o)=>s+orderTotal(o),0);return(
          <div key={status} style={{background:C.white,border:`2px solid ${color}40`,borderRadius:14,padding:"12px 18px",textAlign:"center",minWidth:125,flexShrink:0}}>
            <div style={{fontSize:11,color,fontWeight:700,marginBottom:3}}>{status}</div>
            <div style={{fontSize:22,fontWeight:900,color}}>{cnt}<span style={{fontSize:12}}> 件</span></div>
            <div style={{fontSize:11,color:C.soft,marginTop:2}}>{fmt(val)}</div>
          </div>
        );})}
      </div>
      {orders.map(o=>{
        const cust=customers.find(c=>c.id===o.customerId);const total=orderTotal(o);const col=ORD_COLORS[o.status]||C.soft;
        return(
          <div key={o.id} style={{background:C.white,borderRadius:16,border:`1px solid ${C.border}`,overflow:"hidden",boxShadow:"0 1px 3px #0001",marginBottom:10}}>
            <div style={{borderLeft:`5px solid ${col}`,padding:"15px 20px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:5,flexWrap:"wrap"}}>
                  <Badge label={o.id} color={C.muted}/><span style={{fontSize:15,fontWeight:800,color:C.night}}>{o.title}</span>
                  <Badge label={o.status} color={col}/>
                  <Badge label={o.paymentStatus} color={o.paymentStatus==="入金済み"?C.leaf:o.paymentStatus==="請求済み"?C.sky:C.soft}/>
                </div>
                <div style={{fontSize:13,color:C.muted}}>{cust?.name} · 納品予定：{o.deliveryDate}</div>
                <div style={{fontSize:12,color:C.soft,marginTop:3}}>{o.items.map(i=>`${i.name} ×${fmtN(i.qty)}`).join(" / ")}</div>
              </div>
              <div style={{display:"flex",gap:16,alignItems:"center",marginLeft:16}}>
                <div style={{textAlign:"right"}}><div style={{fontSize:22,fontWeight:900,color:C.night}}>{fmt(total)}</div><div style={{fontSize:11,color:C.soft}}>受注金額</div></div>
                {(user.role==="admin"||user.role==="sales")&&<button onClick={()=>{setForm({...o});setModal(o);}} style={{padding:"8px 14px",background:"#f1f5f9",border:"none",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600}}>編集</button>}
              </div>
            </div>
            {o.note&&<div style={{background:C.bg,padding:"7px 20px",fontSize:12,color:C.muted}}>📝 {o.note}</div>}
          </div>
        );
      })}
      {modal&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit",overflowY:"auto",padding:"24px 16px"}}>
          <div style={{background:C.white,borderRadius:20,padding:32,width:560,boxShadow:"0 8px 40px #0003",marginBottom:24}}>
            <h3 style={{fontSize:17,fontWeight:800,marginBottom:20,color:C.night}}>{modal==="new"?"新規受注登録":"受注を編集"}</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>案件名</label><input style={{...iS,width:"100%"}} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
              <div><label style={lS}>顧客（施工業者）</label><select style={{...iS,width:"100%"}} value={form.customerId} onChange={e=>setForm(f=>({...f,customerId:Number(e.target.value)}))}>{ customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label style={lS}>ステータス</label><select style={{...iS,width:"100%"}} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{Object.keys(ORD_COLORS).map(s=><option key={s}>{s}</option>)}</select></div>
              <div><label style={lS}>受注日</label><input type="date" style={{...iS,width:"100%"}} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
              <div><label style={lS}>納品予定日</label><input type="date" style={{...iS,width:"100%"}} value={form.deliveryDate} onChange={e=>setForm(f=>({...f,deliveryDate:e.target.value}))}/></div>
              <div><label style={lS}>支払ステータス</label><select style={{...iS,width:"100%"}} value={form.paymentStatus} onChange={e=>setForm(f=>({...f,paymentStatus:e.target.value}))}>{["未請求","請求済み","入金済み"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>備考</label><textarea style={{...iS,width:"100%",resize:"vertical"}} rows={2} value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))}/></div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:20,justifyContent:"flex-end"}}>
              <button onClick={()=>setModal(null)} style={{padding:"10px 22px",border:`1.5px solid ${C.border}`,borderRadius:8,background:C.white,cursor:"pointer",fontWeight:600,fontFamily:"inherit"}}>キャンセル</button>
              <button onClick={()=>{if(modal==="new")setOrders(p=>[...p,{...form,items:[],id:`ORD-${String(Date.now()).slice(-3)}`}]);else setOrders(p=>p.map(o=>o.id===modal.id?{...modal,...form}:o));setModal(null);}} style={{padding:"10px 22px",background:C.night,color:C.white,border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── INVENTORY ──
function InventoryView({inventory,setInventory}){
  const [modal,setModal]=useState(null);const [form,setForm]=useState({});
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><h2 style={{fontSize:22,fontWeight:900,color:C.night}}>在庫管理</h2><div style={{fontSize:13,color:C.muted,marginTop:2}}>日本国内倉庫 — リアルタイム在庫状況</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:13,marginBottom:20}}>
        {[
          {l:"総在庫",v:fmtN(inventory.reduce((s,i)=>s+i.stock,0))+"枚",c:C.night,icon:"📦"},
          {l:"引当済み",v:fmtN(inventory.reduce((s,i)=>s+i.reserved,0))+"枚",c:C.orange,icon:"🔒"},
          {l:"入荷予定",v:fmtN(inventory.reduce((s,i)=>s+i.incoming,0))+"枚",c:C.sky,icon:"🚢"},
        ].map(k=>(
          <div key={k.l} style={{background:C.white,borderRadius:14,padding:"18px 22px",border:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:14}}>
            <div style={{fontSize:30}}>{k.icon}</div>
            <div><div style={{fontSize:12,color:C.soft,fontWeight:600}}>{k.l}</div><div style={{fontSize:22,fontWeight:900,color:k.c}}>{k.v}</div></div>
          </div>
        ))}
      </div>
      <div style={{background:C.white,borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}`}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:C.night}}>{["商品モデル","倉庫","在庫数","引当済み","有効在庫","入荷予定","状況","操作"].map(h=><th key={h} style={{padding:"12px 15px",fontSize:12,fontWeight:700,color:C.white,textAlign:h==="商品モデル"?"left":"center",whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
          <tbody>{inventory.map((item,i)=>{
            const avail=item.stock-item.reserved;const alert=avail<50;const pct=Math.min(100,Math.round((avail/(item.stock||1))*100));
            return(
              <tr key={item.modelId} style={{borderTop:`1px solid ${C.bg}`,background:i%2===0?C.white:"#fafbfc"}}>
                <td style={{padding:"13px 15px",fontWeight:700,color:C.night}}>{item.name}</td>
                <td style={{padding:"13px 15px",textAlign:"center",color:C.muted,fontSize:13}}>{item.location}</td>
                <td style={{padding:"13px 15px",textAlign:"center",fontWeight:700,fontSize:15}}>{fmtN(item.stock)}</td>
                <td style={{padding:"13px 15px",textAlign:"center",color:C.orange,fontWeight:600}}>{fmtN(item.reserved)}</td>
                <td style={{padding:"13px 15px",textAlign:"center",fontWeight:900,color:alert?C.red:C.leaf,fontSize:16}}>{fmtN(avail)}</td>
                <td style={{padding:"13px 15px",textAlign:"center",color:C.sky,fontWeight:600}}>{fmtN(item.incoming)}</td>
                <td style={{padding:"13px 15px",textAlign:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
                    <div style={{width:56,height:5,background:C.border,borderRadius:3}}><div style={{width:`${pct}%`,height:5,background:alert?C.red:C.leaf,borderRadius:3}}/></div>
                    {alert&&<Badge label="要発注" color={C.red}/>}
                  </div>
                </td>
                <td style={{padding:"13px 15px",textAlign:"center"}}>
                  <button onClick={()=>{setForm({...item});setModal(item);}} style={{padding:"6px 12px",background:"#f1f5f9",border:"none",borderRadius:7,cursor:"pointer",fontSize:12,fontWeight:600}}>更新</button>
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      {modal&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit"}}>
          <div style={{background:C.white,borderRadius:20,padding:32,width:420,boxShadow:"0 8px 40px #0003"}}>
            <h3 style={{fontSize:16,fontWeight:800,marginBottom:18,color:C.night}}>在庫更新：{modal.name}</h3>
            <div style={{display:"grid",gap:13}}>
              {[["在庫数","stock"],["引当済み","reserved"],["入荷予定","incoming"]].map(([l,k])=>(
                <div key={k}><label style={lS}>{l}</label><input type="number" style={{...iS,width:"100%"}} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:Number(e.target.value)}))}/></div>
              ))}
              <div><label style={lS}>倉庫</label><select style={{...iS,width:"100%"}} value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))}>{["千葉倉庫","大阪倉庫","名古屋倉庫"].map(l=><option key={l}>{l}</option>)}</select></div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:20,justifyContent:"flex-end"}}>
              <button onClick={()=>setModal(null)} style={{padding:"10px 22px",border:`1.5px solid ${C.border}`,borderRadius:8,background:C.white,cursor:"pointer",fontWeight:600,fontFamily:"inherit"}}>キャンセル</button>
              <button onClick={()=>{setInventory(p=>p.map(x=>x.modelId===modal.modelId?{...modal,...form}:x));setModal(null);}} style={{padding:"10px 22px",background:C.night,color:C.white,border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── LOGISTICS ──
function GanttBar({tasks,etd,eta}){
  const pStart=new Date(etd);const total=daysBetween(etd,eta);
  const tOff=Math.round((new Date(today)-pStart)/86400000);
  const tL=tOff>=0&&tOff<=total?`${(tOff/total)*100}%`:null;
  const lbls=[];for(let d=0;d<total;d+=7){const dt=new Date(pStart);dt.setDate(dt.getDate()+d);lbls.push({left:`${(d/total)*100}%`,lbl:`${dt.getMonth()+1}/${dt.getDate()}`});}
  return(
    <div style={{overflowX:"auto"}}>
      <div style={{minWidth:580}}>
        <div style={{display:"flex",marginBottom:4,paddingLeft:176}}>
          <div style={{flex:1,position:"relative",height:20}}>
            {lbls.map((dl,i)=><div key={i} style={{position:"absolute",left:dl.left,transform:"translateX(-50%)",fontSize:10,color:C.soft,fontWeight:600}}>{dl.lbl}</div>)}
          </div><div style={{width:76}}/>
        </div>
        {tasks.map(t=>{
          const col=TASK_C[t.status]||C.soft;
          const left=Math.max(0,Math.round((new Date(t.start)-pStart)/86400000));
          const dur=daysBetween(t.start,t.end);
          return(
            <div key={t.id} style={{display:"flex",alignItems:"center",marginBottom:7}}>
              <div style={{width:176,flexShrink:0,paddingRight:10,fontSize:12,fontWeight:700,color:C.night,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.name}</div>
              <div style={{flex:1,position:"relative",height:28,background:C.bg,borderRadius:6}}>
                {tL&&<div style={{position:"absolute",left:tL,top:0,bottom:0,width:2,background:C.red,zIndex:10,borderRadius:1}}/>}
                <div style={{position:"absolute",left:`${(left/total)*100}%`,width:`${Math.max(1.5,(dur/total)*100)}%`,top:3,height:22,background:col,borderRadius:5,boxShadow:`0 2px 6px ${col}50`,display:"flex",alignItems:"center",paddingLeft:6,minWidth:20}}>
                  <span style={{fontSize:10,color:C.white,fontWeight:700,whiteSpace:"nowrap"}}>{t.start.slice(5)}→{t.end.slice(5)}</span>
                </div>
              </div>
              <div style={{width:76,flexShrink:0,paddingLeft:8}}><Badge label={t.status} color={col} sz={10}/></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LogisticsView({shipments,orders,customers}){
  const [sel,setSel]=useState(shipments[0]?.id||null);
  const proj=shipments.find(s=>s.id===sel);
  const selCost=proj?proj.costs.filter(c=>c.selected).reduce((s,c)=>s+c.cost,0):0;
  return(
    <div>
      <div style={{marginBottom:20}}>
        <h2 style={{fontSize:22,fontWeight:900,color:C.night}}>物流・輸送管理</h2>
        <div style={{fontSize:13,color:C.muted,marginTop:2}}>中国工場 → 日本港 → 倉庫 → 工事現場</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"330px 1fr",gap:20,alignItems:"start"}}>
        <div>
          {shipments.map(s=>{
            const ord=orders.find(o=>o.id===s.orderId);const cust=customers.find(c=>c.id===ord?.customerId);
            const done=s.tasks.filter(t=>t.status==="完了").length;const pct=Math.round((done/s.tasks.length)*100);
            const isA=s.id===sel;
            return(
              <div key={s.id} onClick={()=>setSel(s.id)} style={{background:isA?C.night:C.white,borderRadius:14,padding:"15px 18px",marginBottom:10,border:`2px solid ${isA?C.solar:C.border}`,cursor:"pointer",transition:"all 0.15s"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <div style={{fontSize:14,fontWeight:800,color:isA?C.white:C.night}}>{s.title}</div>
                  <Badge label={s.status} color={ORD_COLORS[s.status]||C.soft}/>
                </div>
                <div style={{fontSize:12,color:isA?C.soft:C.muted,marginBottom:6}}>{cust?.name}</div>
                <div style={{fontSize:11,color:isA?C.solar:C.sky,marginBottom:8}}>🚢 {s.vessel} · ETA {s.eta}</div>
                <div style={{height:4,background:isA?"rgba(255,255,255,0.12)":C.bg,borderRadius:2}}>
                  <div style={{height:4,width:`${pct}%`,background:isA?C.solar:C.leaf,borderRadius:2}}/>
                </div>
                <div style={{fontSize:11,color:isA?C.soft:C.muted,marginTop:4}}>{done}/{s.tasks.length}工程完了 ({pct}%)</div>
              </div>
            );
          })}
        </div>
        {proj&&(
          <div>
            <div style={{background:`linear-gradient(135deg,${C.night},${C.slate})`,borderRadius:16,padding:"20px 24px",marginBottom:16,color:C.white}}>
              <div style={{fontSize:17,fontWeight:900,marginBottom:10}}>{proj.title}</div>
              <div style={{display:"flex",gap:22,flexWrap:"wrap"}}>
                {[["出発地",proj.origin],["目的地",proj.destination],["ETD",proj.etd],["ETA",proj.eta],["船社",proj.carrier],["コンテナ",proj.container]].map(([k,v])=>(
                  <div key={k}><div style={{fontSize:10,color:C.solar,fontWeight:700}}>{k}</div><div style={{fontSize:12,fontWeight:700,color:C.white}}>{v}</div></div>
                ))}
              </div>
            </div>
            <div style={{background:C.white,borderRadius:14,padding:20,marginBottom:16,border:`1px solid ${C.border}`}}>
              <div style={{fontSize:14,fontWeight:800,color:C.night,marginBottom:14}}>📅 輸送スケジュール — ガントチャート</div>
              <div style={{fontSize:11,color:C.soft,marginBottom:10}}>🔴 赤線 = 本日</div>
              <GanttBar tasks={proj.tasks} etd={proj.etd} eta={proj.eta}/>
            </div>
            <div style={{background:C.white,borderRadius:14,padding:20,border:`1px solid ${C.border}`}}>
              <div style={{fontSize:14,fontWeight:800,color:C.night,marginBottom:14}}>🚚 物流コスト比較</div>
              {proj.costs.map((cost,i)=>{
                const maxC=Math.max(...proj.costs.map(c=>c.cost));const pct=(cost.cost/maxC)*100;
                const col=["#3b82f6","#10b981","#f59e0b","#8b5cf6","#ef4444"][i%5];
                return(
                  <div key={cost.id} style={{marginBottom:10,padding:"11px 13px",borderRadius:9,border:`2px solid ${cost.selected?col:C.border}`,background:cost.selected?col+"08":"#fafafa"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
                      <div><span style={{fontSize:13,fontWeight:700,color:cost.selected?col:C.mid}}>{cost.name}</span>{cost.selected&&<span style={{marginLeft:8,fontSize:11,background:col+"25",color:col,borderRadius:4,padding:"1px 7px",fontWeight:700}}>採用</span>}</div>
                      <span style={{fontSize:17,fontWeight:900,color:cost.selected?col:C.mid}}>{fmt(cost.cost)}</span>
                    </div>
                    <div style={{height:4,background:C.border,borderRadius:2}}><div style={{height:4,width:`${pct}%`,background:col,borderRadius:2}}/></div>
                  </div>
                );
              })}
              <div style={{background:C.night,borderRadius:9,padding:"13px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:4}}>
                <span style={{color:C.soft,fontSize:13}}>採用コスト合計</span>
                <span style={{color:C.solar,fontSize:20,fontWeight:900}}>{fmt(selCost)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── AFTER SERVICE ──
function AfterServiceView({tickets,setTickets,customers}){
  const [modal,setModal]=useState(null);const [form,setForm]=useState({});const [filt,setFilt]=useState("全て");
  const shown=filt==="全て"?tickets:tickets.filter(t=>t.status===filt);
  const handleSave=()=>{if(modal==="new")setTickets(p=>[...p,{...form,id:`AS-${String(Date.now()).slice(-3)}`}]);else setTickets(p=>p.map(t=>t.id===modal.id?{...modal,...form}:t));setModal(null);};
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><h2 style={{fontSize:22,fontWeight:900,color:C.night}}>アフターサービス管理</h2><div style={{fontSize:13,color:C.muted,marginTop:2}}>故障対応・定期点検・問い合わせ管理</div></div>
        <button onClick={()=>{setForm({title:"",customerId:customers[0]?.id,type:"故障",priority:"中",status:"予定",reported:today,scheduled:addDays(today,7),engineer:"",site:"",description:"",warranty:false});setModal("new");}} style={{padding:"10px 20px",background:C.night,color:C.white,border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:14,fontFamily:"inherit"}}>＋ チケット起票</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:18}}>
        {[["全件",tickets.length,C.night],["対応中",tickets.filter(t=>t.status==="対応中").length,C.sky],["予定",tickets.filter(t=>t.status==="予定").length,C.solar],["解決済み",tickets.filter(t=>t.status==="解決済み").length,C.leaf]].map(([l,n,c])=>(
          <div key={l} style={{background:C.white,borderRadius:12,padding:"14px 18px",border:`1px solid ${C.border}`,textAlign:"center"}}>
            <div style={{fontSize:22,fontWeight:900,color:c}}>{n}</div><div style={{fontSize:11,color:C.soft,fontWeight:600,marginTop:2}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {["全て","予定","対応中","解決済み","クローズ"].map(s=>(
          <button key={s} onClick={()=>setFilt(s)} style={{padding:"7px 15px",borderRadius:8,border:`1.5px solid ${filt===s?C.night:C.border}`,background:filt===s?C.night:C.white,color:filt===s?C.white:C.muted,cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit"}}>{s}</button>
        ))}
      </div>
      {shown.map(t=>{
        const cust=customers.find(c=>c.id===t.customerId);
        return(
          <div key={t.id} style={{background:C.white,borderRadius:16,border:`1px solid ${C.border}`,overflow:"hidden",marginBottom:10,boxShadow:"0 1px 3px #0001"}}>
            <div style={{borderLeft:`5px solid ${TKT_P_C[t.priority]}`,padding:"15px 20px",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",gap:7,alignItems:"center",marginBottom:6,flexWrap:"wrap"}}>
                  <Badge label={t.id} color={C.soft}/>
                  <Badge label={t.type} color={t.type==="故障"?C.red:t.type==="定期点検"?C.leaf:C.sky}/>
                  <Badge label={t.priority+"優先"} color={TKT_P_C[t.priority]}/>
                  <Badge label={t.status} color={TKT_S_C[t.status]}/>
                  {t.warranty&&<Badge label="保証対応" color={C.purple}/>}
                </div>
                <div style={{fontSize:15,fontWeight:800,color:C.night,marginBottom:4}}>{t.title}</div>
                <div style={{fontSize:13,color:C.muted}}>📍 {t.site}</div>
                <div style={{fontSize:12,color:C.soft,marginTop:2}}>🏗️ {cust?.name} · 担当：{t.engineer||"未割当"} · 予定：{t.scheduled}</div>
                {t.description&&<div style={{fontSize:12,color:C.muted,marginTop:7,background:C.bg,padding:"8px 12px",borderRadius:6}}>{t.description}</div>}
              </div>
              <button onClick={()=>{setForm({...t});setModal(t);}} style={{padding:"8px 13px",background:"#f1f5f9",border:"none",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600,marginLeft:14,flexShrink:0}}>編集</button>
            </div>
          </div>
        );
      })}
      {shown.length===0&&<div style={{padding:"40px 0",textAlign:"center",color:C.soft,background:C.white,borderRadius:16,border:`1px solid ${C.border}`}}>チケットがありません</div>}
      {modal&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:200,display:"flex",alignItems:"flex-start",justifyContent:"center",overflowY:"auto",padding:"24px 16px",fontFamily:"inherit"}}>
          <div style={{background:C.white,borderRadius:20,padding:32,width:540,boxShadow:"0 8px 40px #0003",marginBottom:24}}>
            <h3 style={{fontSize:17,fontWeight:800,marginBottom:20,color:C.night}}>{modal==="new"?"チケット起票":"チケットを編集"}</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>件名</label><input style={{...iS,width:"100%"}} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
              <div><label style={lS}>顧客</label><select style={{...iS,width:"100%"}} value={form.customerId} onChange={e=>setForm(f=>({...f,customerId:Number(e.target.value)}))}>{ customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label style={lS}>種別</label><select style={{...iS,width:"100%"}} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{["故障","定期点検","問い合わせ","交換対応"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div><label style={lS}>優先度</label><select style={{...iS,width:"100%"}} value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>{["高","中","低"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div><label style={lS}>ステータス</label><select style={{...iS,width:"100%"}} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{["予定","対応中","解決済み","クローズ"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div><label style={lS}>対応予定日</label><input type="date" style={{...iS,width:"100%"}} value={form.scheduled} onChange={e=>setForm(f=>({...f,scheduled:e.target.value}))}/></div>
              <div><label style={lS}>担当エンジニア</label><input style={{...iS,width:"100%"}} value={form.engineer} onChange={e=>setForm(f=>({...f,engineer:e.target.value}))}/></div>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>現場住所</label><input style={{...iS,width:"100%"}} value={form.site} onChange={e=>setForm(f=>({...f,site:e.target.value}))}/></div>
              <div style={{gridColumn:"1/-1"}}><label style={lS}>内容・対応メモ</label><textarea style={{...iS,width:"100%",resize:"vertical"}} rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <input type="checkbox" id="w" checked={form.warranty} onChange={e=>setForm(f=>({...f,warranty:e.target.checked}))} style={{width:16,height:16}}/>
                <label htmlFor="w" style={{fontSize:13,fontWeight:600,color:C.mid,cursor:"pointer"}}>保証対応</label>
              </div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:20,justifyContent:"flex-end"}}>
              <button onClick={()=>setModal(null)} style={{padding:"10px 22px",border:`1.5px solid ${C.border}`,borderRadius:8,background:C.white,cursor:"pointer",fontWeight:600,fontFamily:"inherit"}}>キャンセル</button>
              <button onClick={handleSave} style={{padding:"10px 22px",background:C.night,color:C.white,border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN APP ──
const NAV=[
  {id:"dashboard",    icon:"☀️", label:"ダッシュボード",    roles:["admin","sales","logi","after"]},
  {id:"customers",    icon:"🏗️", label:"施工業者管理",      roles:["admin","sales"]},
  {id:"orders",       icon:"📋", label:"受注・見積",        roles:["admin","sales","logi"]},
  {id:"inventory",    icon:"📦", label:"在庫管理",          roles:["admin","logi"]},
  {id:"logistics",    icon:"🚢", label:"物流・輸送",        roles:["admin","logi","sales"]},
  {id:"afterservice", icon:"🔧", label:"アフターサービス",  roles:["admin","after","sales"]},
];

export default function App(){
  const [user,setUser]=useState(null);const [view,setView]=useState("dashboard");
  const [customers,setCustomers]=useState(initCustomers);
  const [orders,setOrders]=useState(initOrders);
  const [inventory,setInventory]=useState(initInventory);
  const [shipments]=useState(initShipments);
  const [tickets,setTickets]=useState(initTickets);

  if(!user)return<Login onLogin={u=>{setUser(u);setView("dashboard");}}/>;

  const myNav=NAV.filter(n=>n.roles.includes(user.role));
  const rCol=ROLE_COLORS[user.role]||C.muted;

  return(
    <div style={{display:"flex",minHeight:"100vh",fontFamily:"'Noto Sans JP','Hiragino Sans',sans-serif",background:C.bg}}>
      {/* Sidebar */}
      <div style={{width:228,background:C.night,display:"flex",flexDirection:"column",flexShrink:0}}>
        <div style={{padding:"22px 18px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{fontSize:28}}>☀️</div>
            <div><div style={{fontSize:15,fontWeight:900,color:C.white}}>SolarFlow</div><div style={{fontSize:10,color:C.solar,fontWeight:600}}>統合管理 CRM</div></div>
          </div>
        </div>
        <div style={{padding:"10px 12px",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
          <div style={{background:rCol+"20",border:`1px solid ${rCol}40`,borderRadius:10,padding:"9px 12px",display:"flex",alignItems:"center",gap:9}}>
            <div style={{fontSize:20}}>{user.avatar}</div>
            <div><div style={{fontSize:10,color:rCol,fontWeight:700}}>{ROLE_LABELS[user.role]}</div><div style={{fontSize:12,color:C.white,fontWeight:600,marginTop:1}}>{user.name.includes("—")?user.name.split("—")[1].trim():user.name}</div></div>
          </div>
        </div>
        <nav style={{padding:"10px 8px",flex:1}}>
          {myNav.map(item=>(
            <button key={item.id} onClick={()=>setView(item.id)} style={{display:"flex",alignItems:"center",gap:9,width:"100%",padding:"10px 12px",borderRadius:9,border:"none",cursor:"pointer",background:view===item.id?"rgba(245,158,11,0.12)":"transparent",color:view===item.id?C.solar:C.soft,fontSize:13,fontWeight:view===item.id?700:500,marginBottom:2,textAlign:"left",fontFamily:"inherit",borderLeft:view===item.id?`3px solid ${C.solar}`:"3px solid transparent"}}>
              <span style={{fontSize:15}}>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div style={{padding:"10px 8px",borderTop:"1px solid rgba(255,255,255,0.06)"}}>
          <div style={{fontSize:10,color:C.soft,textAlign:"center",marginBottom:6}}>© SolarFlow CRM — Japan Branch</div>
          <button onClick={()=>{setUser(null);setView("dashboard");}} style={{width:"100%",padding:"9px 12px",background:"rgba(255,255,255,0.05)",border:"none",borderRadius:9,color:C.soft,cursor:"pointer",fontSize:13,fontWeight:600,textAlign:"left",fontFamily:"inherit"}}>🚪 ログアウト</button>
        </div>
      </div>
      {/* Main */}
      <div style={{flex:1,padding:30,overflow:"auto"}}>
        {view==="dashboard"    &&<Dashboard    customers={customers} orders={orders} inventory={inventory} shipments={shipments} tickets={tickets}/>}
        {view==="customers"    &&<CustomersView customers={customers} setCustomers={setCustomers} orders={orders}/>}
        {view==="orders"       &&<OrdersView    orders={orders} setOrders={setOrders} customers={customers} user={user}/>}
        {view==="inventory"    &&<InventoryView inventory={inventory} setInventory={setInventory}/>}
        {view==="logistics"    &&<LogisticsView shipments={shipments} orders={orders} customers={customers}/>}
        {view==="afterservice" &&<AfterServiceView tickets={tickets} setTickets={setTickets} customers={customers}/>}
      </div>
    </div>
  );
}
