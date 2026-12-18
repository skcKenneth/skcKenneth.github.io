(async () => {
  const zh=location.pathname.startsWith("/zh/"), lang=zh?"zh/":"", list=document.getElementById("list");
  const q=new URLSearchParams(location.search), key=document.getElementById("keyword"), alt=document.getElementById("alternate");
  alt.href+=location.search+location.hash;
  const tr=(a,b)=>zh?b:a;
  const sites={"junior-math":tr("Junior mathematics","初中數學"),"senior-math":tr("Senior mathematics","高中數學"),"jae-math":tr("Joint Admission Examination","四校聯考")};
  function link(dest,label,parent=list){
    const a=document.createElement("a");a.href=dest;a.textContent=label;parent.append(a);
  }
  function title(text){document.querySelector("h1").textContent=text;key.hidden=true;list.replaceChildren();}
  if (q.get("view")==="learning"){
    title(tr("Where did you practise?","你想查看邊一站嘅學習紀錄？"));
    for(const [s,label] of Object.entries(sites)) link("/"+s+"/"+lang+"records/",label);
    return;
  }
  const response=await fetch("map.json");
  if(!response.ok)return;
  const rows=await response.json(), lookup=new Map(rows.map(r=>[r[0],r]));
  function address(dest){
    const u=new URL(dest,location.origin);
    if(u.origin!==location.origin)throw Error("Invalid activity");
    for (const k of "mode route step class grade tab topic q print teacher preset seed case show h k p n paths rx ry included model level".split(" ").concat(q.has("activity") && q.get("view")!=="classroom"?["a"]:[])) {
      if(!u.searchParams.has(k))for (const v of q.getAll(k))u.searchParams.append(k,v);
    }
    if(location.hash&&!u.hash)u.hash=location.hash;
    return u.href;
  }
  function show(row){
    const item=document.createElement("p");
    list.append(item);
    if(!row){item.textContent=tr("Activity not recognised.","未能識別此活動。");return;}
    const [,label,targets]=row;
    if(targets.length===1){link(address(targets[0]),label,item);return;}
    item.append(label,document.createElement("br"));
    for (const dest of targets)link(address(dest),sites[dest.split("/")[1]],item);
  }
  if(q.get("view")==="classroom" || q.has("a") && !q.has("activity")){
    title((q.get("title")||"").slice(0,120) || tr("Classroom activities","課堂活動"));
    for (const id of q.getAll("a")) show(lookup.get(id));
    if(list.children.length)return;
  }
  const row=lookup.get(q.get("activity"));
  if(row){
    title(tr("Choose your level","選擇學段"));show(row);
    if(row[2].length===1)location.replace(address(row[2][0]));
    return;
  }
  key.hidden=false;
  key.value=q.get("q")||"";
  let grade=q.get("grade")||"all", group=q.get("group")||"all";
  if (!rows.some(r=>r[4].includes(grade)))grade="all";
  if (!rows.some(r=>r[3]===group))group="all";
  const reset=document.createElement("button");
  reset.style.cssText="color:#7a1e3a;background:transparent;padding:8px 0;border:0;display:block;text-decoration:underline;cursor:pointer;font:inherit";
  reset.textContent=tr("Show all activities","顯示全部活動");
  reset.onclick=()=>{grade=group="all";key.value="";history.replaceState(null,"",location.pathname);alt.search="";render()};
  key.after(reset);
  function render(){
    list.replaceChildren();
    const term=key.value.trim().toLowerCase();
    for (const r of rows)if((grade==="all"||r[4].includes(grade))&&(group==="all"||r[3]===group)&&[r[0],r[1],...r[5]].join(" ").toLowerCase().includes(term))show(r);
    if(!list.children.length)list.textContent=tr("No matching activities","未找到符合條件的活動。");
  }
  key.addEventListener("input",render);render();
})();
