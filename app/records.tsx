"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";

type Kind = "milk" | "omutsu" | "growth";
type Screen = "history" | Kind;
type Kid = { id: number; name: string };
type Care = { id: number; type: "milk" | "omutsu"; amount_milk: number | null; recorded_at: string };
type Growth = { id: number; weight: string; height: string; recorded_at: string };
type Data = { kids: Kid[]; selected: number | null; care: Care[]; growth: Growth[]; lastMilk: Care|null; lastDiaper: Care|null };
const icons = {
  sprout:["059efb22c705ad82",20], exit:["1c213cb0b919ef00",16], milk:["1794196a15b734ac",18], diaper:["74cf3a11ebc61ad3",18],
  plus:["9b68793c483b329f",18], plusGreen:["a06880f3a719fed0",18], milkSmall:["73544eab14d6b421",16], diaperSmall:["3ba2a414c77fdf8f",16],
  check:["1658f5acf3d5bd02",16], back:["26bab21cfe1dbdcf",19], milkLarge:["21db2bcaa6ddb38c",24], diaperLarge:["7bc8697bef35c3dd",24],
  calendar:["0a3db1221aa8b63d",18], time:["b923b5981f5248f5",18], alert:["6ac5dd52d16eb10a",15], alertBanner:["9ce4344f01614d72",17],
} as const;
function Icon({name}:{name:keyof typeof icons}){const [file,size]=icons[name];return <Image alt="" src={"/figma/"+file+".svg"} width={size} height={size} unoptimized loading="eager" className="icon" />;}
function nowJst(){return new Date(Date.now()+9*3600000).toISOString().slice(0,16);}
function dayLabel(value:string){const date=new Date(value.slice(0,10)+"T00:00:00+09:00"); return new Intl.DateTimeFormat("ja-JP",{month:"long",day:"numeric",weekday:"short",timeZone:"Asia/Tokyo"}).format(date);}
function relativeDay(value:string){const d=value.slice(0,10),today=nowJst().slice(0,10),yesterday=new Date(Date.now()+9*3600000-86400000).toISOString().slice(0,10);return d===today?"今日":d===yesterday?"昨日":"";}
function timeOf(value:string){return value.slice(11,16);}
class ApiError extends Error {constructor(message:string,public status:number){super(message);}}
async function api<T>(url:string,body?:unknown):Promise<T>{
 const res=await fetch(url,{cache:"no-store",...(body===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})});
 const json=await res.json().catch(()=>({error:"応答を取得できません。"}));
 if(!res.ok)throw new ApiError(json.error||"通信に失敗しました。",res.status);
 return json;
}
export default function Records(){
 const [data,setData]=useState<Data|null>(null),[status,setStatus]=useState<"loading"|"login"|"ready"|"unavailable">("loading");
 const [screen,setScreen]=useState<Screen>("history"),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 const [authForm,setAuthForm]=useState<"login"|"register">("login"),[name,setName]=useState(""),[confirmPassword,setConfirmPassword]=useState("");
 const [childName,setChildName]=useState(""),[birthdate,setBirthdate]=useState("");
 const [datetime,setDatetime]=useState(""),[amount,setAmount]=useState(""),[weight,setWeight]=useState(""),[height,setHeight]=useState("");
 const [error,setError]=useState(""),[milkError,setMilkError]=useState(false),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const lock=useRef(false);
 function handle(e:unknown){setError(e instanceof Error?e.message:"通信に失敗しました。"); if(e instanceof ApiError&&e.status===401){setData(null);setStatus("login");setAuthForm("login");}}
 async function refresh(id?:number){const d=await api<Data>("/api/records"+(id?("?kidId="+id):""));setData(d);setStatus("ready");}
 useEffect(()=>{let active=true;api<Data>("/api/records").then(d=>{if(active){setData(d);setStatus("ready");}}).catch(e=>{if(!active)return; if(e instanceof ApiError&&e.status===401)setStatus("login");else{setStatus("unavailable");setError(e instanceof Error?e.message:"通信に失敗しました。");}});return()=>{active=false;};},[]);
 async function login(e:FormEvent){e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError("");try{await api("/api/session",{email,password});setPassword("");await refresh();}catch(e){handle(e);}finally{lock.current=false;setBusy(false);}}
 function changeAuth(form:"login"|"register"){setAuthForm(form);setPassword("");setConfirmPassword("");setError("");}
 async function register(e:FormEvent){
   e.preventDefault();if(lock.current)return;setError("");
   if(password!==confirmPassword){setError("パスワードが一致していません。");return;}
   if(password.length<8||new TextEncoder().encode(password).length>72){setError("パスワードは8文字以上・UTF-8で72バイト以下にしてください。");return;}
   lock.current=true;setBusy(true);
   try{await api("/api/register",{name,email,password,confirmPassword});setPassword("");setConfirmPassword("");setAuthForm("login");await refresh();}
   catch(e){handle(e);}finally{lock.current=false;setBusy(false);}
 }
 async function addFirstChild(e:FormEvent){
   e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError("");
   try{const result=await api<{kidId:number}>("/api/kids",{name:childName,birthdate});setChildName("");setBirthdate("");setScreen("history");await refresh(result.kidId);setNotice("子どもを登録しました。最初のお世話を記録しましょう。");}
   catch(e){if(e instanceof ApiError&&e.status===409){try{await refresh();}catch(err){handle(err);}}else handle(e);}finally{lock.current=false;setBusy(false);}
 }
 async function logout(){if(lock.current)return;lock.current=true;setBusy(true);try{await api("/api/session",{action:"logout"});setData(null);setStatus("login");setAuthForm("login");setChildName("");setBirthdate("");setScreen("history");setNotice("");setError("");}catch(e){handle(e);}finally{lock.current=false;setBusy(false);}}
 function open(kind:Kind){setDatetime(nowJst());setAmount("");setWeight("");setHeight("");setError("");setMilkError(false);setNotice("");setScreen(kind);}
 function back(){setScreen("history");setError("");setMilkError(false);setNotice("");}
 async function changeKid(id:number){if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await refresh(id);}catch(e){handle(e);}finally{lock.current=false;setBusy(false);}}
 async function save(e:FormEvent){
   e.preventDefault();if(screen==="history"||!data?.selected||lock.current)return;
   setError("");setNotice("");setMilkError(false);
   if(screen==="milk"&&(!/^\d+$/.test(amount)||Number(amount)<1||Number(amount)>9999)){setMilkError(true);setError("保存できませんでした。入力内容を確認してください。");return;}
   if(screen==="growth"&&(!/^\d+(\.\d{1,2})?$/.test(weight)||!/^\d+(\.\d{1,2})?$/.test(height)||Number(weight)<=0||Number(height)<=0||Number(weight)>999.99||Number(height)>999.99)){setError("体重・身長は正の数（小数第2位まで）を入力してください。");return;}
   if(!datetime){setError("記録日時を入力してください。");return;}
   lock.current=true;setBusy(true);
   const kind=screen;
   try{
     await api("/api/records",{kidId:data.selected,type:kind,recordedAt:datetime,amount:kind==="milk"?Number(amount):null,weight:Number(weight),height:Number(height)});
     setNotice(kind==="growth"?"成長記録を保存しました":kind==="milk"?"ミルクの記録を保存しました":"おむつ交換を保存しました");
     setAmount("");setWeight("");setHeight("");
     if(kind!=="growth")setScreen("history");else setDatetime(nowJst());
     try{await refresh(data.selected);}catch{setError("保存しましたが、履歴の再取得に失敗しました。ページを再読み込みしてください。");}
   }catch(e){handle(e);}finally{lock.current=false;setBusy(false);}
 }
 const kid=data?.kids.find(k=>k.id===data.selected);
 const chip=<span className="chip">日本時間</span>;
 const header=(isBack=false)=><header>{isBack?<><button className="link back" onClick={back} disabled={busy}><Icon name="back"/>履歴に戻る</button><b className="brand-small">すくすくログ</b></>:<><div className="brand"><span className="brand-icon"><Icon name="sprout"/></span>すくすくログ</div>{status==="ready"&&<button className="link logout" disabled={busy} onClick={logout}><Icon name="exit"/>ログアウト</button>}</>}</header>;
 const banner=(message:string,success=false)=><div role={success?"status":"alert"} className={success?"success":"error-banner"}><Icon name={success?"check":"alertBanner"}/><span>{message}</span></div>;
 if(status==="loading")return <main className="phone">{header()}<div className="section">読み込み中...</div></main>;
 if(status==="unavailable")return <main className="phone">{header()}<div className="section">{banner(error)}<button className="primary" onClick={()=>window.location.reload()}>再読み込み</button></div></main>;
 if(status==="login"){
   const registering=authForm==="register";
   return <main className="phone">{header()}<section className="section form-start auth-section"><div className="hero milk"><small className="green">すくすくログ</small><h1>{registering?"新規登録":"ログイン"}</h1><p>{registering?"毎日のお世話を、かんたんに記録しましょう。":"いつもの記録を続けましょう。"}</p></div>
   <form className="card login-card" onSubmit={registering?register:login}>
     {registering&&<label>お名前<input className="input" value={name} onChange={e=>setName(e.target.value)} required maxLength={100} autoComplete="name" placeholder="例：さくら"/></label>}
     <label>メールアドレス<input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} autoComplete="username" placeholder="parent@example.com"/></label>
     <label>パスワード<input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={registering?8:undefined} maxLength={72} autoComplete={registering?"new-password":"current-password"}/></label>
     {registering&&<><p className="hint">8文字以上・UTF-8で72バイト以下</p><label>パスワード（確認）<input className="input" type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required autoComplete="new-password" maxLength={72}/></label></>}
     {error&&banner(error)}<button className="primary" disabled={busy}>{busy?"確認中…":registering?"会員登録する":"ログイン"}</button>
   </form><div className="auth-switch"><p>{registering?"すでにアカウントをお持ちの方":"はじめてご利用の方"}</p><button className="secondary" disabled={busy} onClick={()=>changeAuth(registering?"login":"register")}>{registering?"ログインに戻る":"新規登録"}</button></div></section></main>;
 }
 if(!data)return null;
 if(!kid)return <main className="phone">{header()}<section className="section form-start auth-section"><div className="hero milk"><small className="green">はじめての設定</small><h1>子どもの登録</h1><p>記録する子どもの名前と生年月日を設定しましょう。</p></div><form className="card login-card" onSubmit={addFirstChild}><label>子どもの名前（ニックネーム可）<input className="input" required maxLength={100} value={childName} onChange={e=>setChildName(e.target.value)} placeholder="例：ひなた"/></label><label>生年月日<input className="input" type="date" required min="1900-01-01" max={nowJst().slice(0,10)} value={birthdate} onChange={e=>setBirthdate(e.target.value)}/></label>{error&&banner(error)}<button className="primary" disabled={busy}>{busy?"登録中…":"登録して記録をはじめる"}</button></form><p className="hint">ログイン中のアカウントに紐づけて保存します。</p></section></main>;
 if(screen==="history"){
   const groups:Record<string,Care[]>={};for(const r of data.care){(groups[r.recorded_at.slice(0,10)]??=[]).push(r);}
   const lastCard=(r:Care|null,kind:"milk"|"omutsu")=><div className={"latest "+(kind==="milk"?"milk":"diaper")}><div className="kind"><Icon name={kind==="milk"?"milk":"diaper"}/>{kind==="milk"?"ミルク":"おむつ交換"}</div><strong>{r?timeOf(r.recorded_at):"—"}</strong><small>{r?(relativeDay(r.recorded_at)||dayLabel(r.recorded_at))+(kind==="milk"?" · "+r.amount_milk+" mL":""):"まだ記録がありません"}</small></div>;
   return <main className="phone">{header()}<section className="section history-head"><div className="between"><h1>お世話の履歴</h1>{chip}</div><label className="child-select"><span>表示する子ども</span><select aria-label="表示する子ども" disabled={busy} value={kid.id} onChange={e=>changeKid(Number(e.target.value))}>{data.kids.map(k=><option key={k.id} value={k.id}>{k.name}</option>)}</select><small>切り替え</small></label></section>
   <section className="section latest-section"><h3>前回のお世話</h3><div className="two">{lastCard(data.lastMilk,"milk")}{lastCard(data.lastDiaper,"omutsu")}</div><div className="two quick"><button className="primary" onClick={()=>open("milk")} disabled={busy}><Icon name="plus"/>ミルクを記録</button><button className="secondary" onClick={()=>open("omutsu")} disabled={busy}><Icon name="plusGreen"/>おむつ交換</button></div><div className="two nav-grid"><button className="nav" disabled>家族共有 <span>›</span></button><button className="nav" disabled>ミルク量の目安 <span>›</span></button><button className="nav" disabled>子どもの管理 <span>›</span></button><button className="nav" onClick={()=>open("growth")} disabled={busy}>成長記録 <span>›</span></button></div></section>
   <section className="section history-list"><div className="between"><h2>記録一覧</h2><small>最新100件まで</small></div>{error&&banner(error)}<div className="record-list">{Object.entries(groups).map(([day,records])=><div key={day}><div className="day">{dayLabel(day)} <small>{relativeDay(day)}</small></div>{records.map(r=><div className="record" key={r.id}><span className={"record-icon "+(r.type==="milk"?"milk":"diaper")}><Icon name={r.type==="milk"?"milkSmall":"diaperSmall"}/></span><b className="grow">{r.type==="milk"?"ミルク":"おむつ交換"}</b>{r.type==="milk"&&<span className="quantity">{r.amount_milk} mL</span>}<b>{timeOf(r.recorded_at)}</b></div>)}</div>)}{!data.care.length&&<p className="empty">まだ記録がありません。最初のお世話を記録しましょう。</p>}</div>{notice&&banner(notice,true)}</section></main>;
 }
 if(screen==="growth")return <main className="phone">{header(true)}<section className="section growth-head"><small className="green">アカウントの記録</small><h1>成長記録</h1><p>{kid.name} の体重と身長を確認できます。</p></section><section className="section growth-form"><form className="card" onSubmit={save} noValidate><h2>体重・身長を記録</h2><label>記録日時（日本時間）<input className="input" type="datetime-local" value={datetime} onChange={e=>setDatetime(e.target.value)}/></label><div className="two"><label>体重<div className="input with-unit"><input aria-label="体重（kg）" value={weight} onChange={e=>setWeight(e.target.value)} inputMode="decimal" placeholder="例：6.2"/><b>kg</b></div></label><label>身長<div className="input with-unit"><input aria-label="身長（cm）" inputMode="decimal" value={height} onChange={e=>setHeight(e.target.value)} placeholder="例：64.5"/><b>cm</b></div></label></div>{error&&banner(error)}<button className="primary" disabled={busy}>{busy?"保存中…":"成長記録を保存"}</button></form>{notice&&banner(notice,true)}</section><section className="section growth-history"><div className="card"><div className="between"><h2>これまでの記録</h2>{chip}</div>{data.growth.map(r=><div key={r.id} className="growth-row"><strong>{dayLabel(r.recorded_at)} {timeOf(r.recorded_at)}</strong><b>{Number(r.weight).toFixed(2).replace(/0$/,"")} kg</b><b>{Number(r.height).toFixed(2).replace(/0$/,"")} cm</b></div>)}{!data.growth.length&&<p className="hint">まだ成長記録がありません。</p>}</div></section></main>;
 const isMilk=screen==="milk";
 return <main className="phone">{header(true)}<section className="section form-start"><div className={"hero "+(isMilk?"milk":"diaper")}><div className="hero-line"><span className="hero-icon"><Icon name={isMilk?"milkLarge":"diaperLarge"}/></span><h2>{isMilk?"ミルクを記録":"おむつ交換を記録"}</h2></div><p>{isMilk?"飲んだ時刻とミルクの量を入力します。":"交換した時刻を入力します。"}</p></div><div className="child-target"><b>記録する子ども</b><strong>{kid.name}</strong></div>
 <form onSubmit={save} noValidate><div className="card entry-card"><div className="between"><h3>記録日時</h3>{chip}</div><div className="date-row"><label>日付<div className="input field-date"><Icon name="calendar"/><input type="date" aria-label="日付" value={datetime.slice(0,10)} onChange={e=>setDatetime(e.target.value+"T"+datetime.slice(11,16))}/></div></label><label>時刻<div className="input field-date"><Icon name="time"/><input type="time" aria-label="時刻" value={datetime.slice(11,16)} onChange={e=>setDatetime(datetime.slice(0,10)+"T"+e.target.value)}/></div></label></div><p className="hint">記録日時の初期値は現在の時刻です。</p>{isMilk&&<><hr/><label>ミルクの量<div className={"input with-unit"+(milkError?" invalid":"")}><input aria-label="ミルクの量" aria-invalid={milkError} inputMode="numeric" value={amount} placeholder="例：120" onChange={e=>{setAmount(e.target.value);setMilkError(false);setError("");}}/><b>mL</b></div></label>{milkError?<p role="alert" className="invalid-text"><Icon name="alert"/>1〜9999 mLの整数を入力してください。</p>:<p className="hint">1〜9999 mLの整数で入力</p>}</>}</div>{error&&banner(error)}<div className="footer-actions"><button className="primary" disabled={busy}>{busy?"保存中…":"記録を保存"}</button><button type="button" className="secondary" disabled={busy} onClick={back}>保存せずに戻る</button></div></form></section></main>;
}
