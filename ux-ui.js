/* Single-screen navigation, user-owned farm data, bookmarks and in-app tasks. */
(function(){
 "use strict";
 const $=id=>document.getElementById(id),t=key=>window.agriT(key)||key;
 const views=Array.from(document.querySelectorAll("[data-view]"));
 const routeNames=new Set(views.map(x=>x.dataset.view));
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)??"null")??fallback;}catch{return fallback;}};
 const put=(key,value,status)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{if(status)status.textContent=t("storageError");return false;}};
 const routeFromHash=()=>{const hash=location.hash.slice(1);return routeNames.has(hash)?hash:hash==="advisor"?"ask":hash==="about"?"profile":"home";};
 let current=null;
 function navigate(route,push=true){
  if(!routeNames.has(route))route="home";
  if(current===route)return;
  const previous=current;current=route;
  views.forEach(el=>{el.hidden=el.dataset.view!==route;});
  document.querySelectorAll("#bottomNav [data-route]").forEach(el=>{
   if(el.dataset.route===route||(route==="scan"&&el.dataset.route==="ask")||(route==="tools"&&el.dataset.route==="home"))el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");
  });
  if(push&&location.hash!=="#"+route)history.pushState(null,"","#"+route);
  if(previous!==null)window.scrollTo({top:0,behavior:"instant"});
  document.dispatchEvent(new CustomEvent("agri:view",{detail:{view:route,previous}}));
  if(route==="home"||route==="field"){renderFarm();renderTasks();}
 }
 window.agriNavigate=navigate;
 window.addEventListener("popstate",()=>navigate(routeFromHash(),false));
 window.addEventListener("hashchange",()=>navigate(routeFromHash(),false));
 document.querySelectorAll("[data-route]").forEach(link=>link.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();navigate(link.dataset.route);
 }));
 const begin=(question,submit=false,localOnly=false)=>{
  navigate("ask");if($("question").readOnly)return;
  if(typeof question==="string")$("question").value=question;
  if(submit)ask({localOnly});else $("question").focus();
 };
 $("homeVoice").onclick=()=>{navigate("ask");$("voiceBtn").click();};
 $("homeType").onclick=()=>begin();
 document.querySelectorAll("#advisor .topic-card").forEach(source=>{
  const card=source.cloneNode(true);card.classList.remove("chip");card.classList.add("home-topic");card.onclick=()=>begin(card.dataset.question,true);$("homeTopics").appendChild(card);
 });
 let farm=AgriFarm.profile(get("agriFarmProfileV1",null));
 let tasks=AgriFarm.tasks(get("agriFarmTasksV1",[]));
 let favorites=AgriFarm.favorites(get("agriFavoritesV1",[]));
 let latest=null;
 const irrigationKeys={rain:"irRain",drip:"irDrip",sprinkler:"irSprinkler",surface:"irSurface",other:"irOther"};
 const showForm=()=>{
  $("profileCrop").value=farm?.crop||"";$("profileSown").value=farm?.sown||"";$("profileSown").max=AgriFarm.today();
  $("profileArea").value=farm?.area??"";$("profilePlace").value=farm?.place||"";$("profileIrrigation").value=farm?.irrigation||"";
 };
 function renderFarm(){
  $("farmEmpty").hidden=!!farm;$("farmDetails").hidden=!farm;$("removeFarm").hidden=!farm;
  if(farm){
   $("farmCrop").textContent=farm.crop;$("farmDays").textContent=farm.sown?Math.max(0,AgriFarm.days(farm.sown,AgriFarm.today())):"—";
   $("farmArea").textContent=farm.area??"—";
   $("farmExtra").textContent=[farm.place,farm.irrigation?t(irrigationKeys[farm.irrigation]):""].filter(Boolean).join(" · ");
  }
  const {due,upcoming}=AgriFarm.counts(tasks);
  $("taskSummary").textContent=due||upcoming?t("tasksDue")+": "+due+" · "+t("tasksUpcoming")+": "+upcoming:t("noTasksHome");
 }
 $("farmForm").addEventListener("submit",e=>{
  e.preventDefault();
  const next=AgriFarm.profile({crop:$("profileCrop").value,sown:$("profileSown").value,area:$("profileArea").value,place:$("profilePlace").value,irrigation:$("profileIrrigation").value});
  if(!next){$("farmStatus").textContent=t("invalidFarm");return;}
  if(put("agriFarmProfileV1",next,$("farmStatus"))){farm=next;$("farmStatus").textContent=t("saved");renderFarm();}
 });
 $("removeFarm").onclick=()=>{
  if(!window.confirm(t("confirmRemoveFarm")))return;
  if(put("agriFarmProfileV1",null,$("farmStatus"))){farm=null;showForm();renderFarm();$("farmStatus").textContent=t("deleted");}
 };
 $("askFarm").onclick=()=>begin(farm?farm.crop+" ":"");
 $("largeText").checked=get("agriLargeTextV1",false)===true;
 document.body.classList.toggle("large-text",$("largeText").checked);
 $("largeText").onchange=()=>{document.body.classList.toggle("large-text",$("largeText").checked);put("agriLargeTextV1",$("largeText").checked);};
 function button(label,handler){
  const b=document.createElement("button");b.type="button";b.className="tool";b.textContent=label;b.onclick=handler;return b;
 }
 function itemText(li,content,tag="p"){const el=document.createElement(tag);el.textContent=content;li.appendChild(el);return el;}
 function emptyList(el,key){const li=document.createElement("li");itemText(li,t(key));el.appendChild(li);}
 function renderFavorites(){
  const el=$("favoriteList");el.replaceChildren();
  if(!favorites.length)emptyList(el,"noFavorites");
  favorites.forEach(f=>{
   const li=document.createElement("li");itemText(li,f.question);
   const actions=document.createElement("div");actions.className="item-actions";
   actions.append(button(t("openAnswer"),()=>begin(f.key,true,true)),button(t("remove"),()=>updateFavorites(favorites.filter(x=>x.key!==f.key))));li.appendChild(actions);el.appendChild(li);
  });
  const eligible=latest?.result?.kind==="local"&&typeof latest.result.matchedQuestion==="string";
  const saved=eligible&&favorites.some(x=>x.key===latest.result.matchedQuestion);
  $("favoriteBtn").hidden=!eligible;$("favoriteBtn").textContent=t(saved?"favoriteSaved":"favoriteAdd");$("favoriteBtn").setAttribute("aria-pressed",String(!!saved));
 }
 function updateFavorites(next){
  const status=current==="field"?$("favoriteListStatus"):$("favoriteStatus");
  if(put("agriFavoritesV1",next,status)){favorites=next;status.textContent=t("saved");renderFavorites();}
 }
 $("favoriteBtn").onclick=()=>{
  const key=latest?.result?.matchedQuestion;
  if(latest?.result?.kind!=="local"||typeof key!=="string")return;
  if(favorites.some(x=>x.key===key))updateFavorites(favorites.filter(x=>x.key!==key));
  else if(favorites.length>=50)$("favoriteStatus").textContent=t("favoritesFull");
  else updateFavorites([{key,question:latest.question},...favorites]);
 };
 $("taskDate").value=AgriFarm.today();
 function renderTasks(){
  const el=$("taskList");el.replaceChildren();
  if(!tasks.length)emptyList(el,"emptyTasks");
  tasks.forEach(task=>{
   const li=document.createElement("li");itemText(li,task.title);
   itemText(li,task.date+" · "+t(task.done?"taskDone":task.date<=AgriFarm.today()?"taskDue":"taskUpcoming"),"small");
   const actions=document.createElement("div");actions.className="item-actions";
   actions.append(button(t(task.done?"undoTask":"completeTask"),()=>updateTasks(tasks.map(x=>x.id===task.id?{...x,done:!x.done}:x))),button(t("remove"),()=>updateTasks(tasks.filter(x=>x.id!==task.id))));li.appendChild(actions);el.appendChild(li);
  });
 }
 function updateTasks(next){
  if(!put("agriFarmTasksV1",next,$("taskStatus")))return false;
  tasks=AgriFarm.tasks(next);$("taskStatus").textContent=t("saved");renderTasks();renderFarm();return true;
 }
 $("taskForm").addEventListener("submit",e=>{
  e.preventDefault();
  const title=$("taskTitle").value.trim(),date=$("taskDate").value;
  if(!title||!AgriFarm.isoDate(date))return;
  if(tasks.length>=100){$("taskStatus").textContent=t("tasksFull");return;}
  const id=globalThis.crypto?.randomUUID?.()??String(Date.now())+"-"+Math.random().toString(36).slice(2);
  if(updateTasks([{id,title,date,done:false},...tasks]))$("taskTitle").value="";
 });
 document.addEventListener("agri:asking",()=>{latest=null;$("favoriteStatus").textContent="";renderFavorites();});
 document.addEventListener("agri:answered",e=>{latest=e.detail;renderFavorites();});
 document.addEventListener("agri:answerLanguage",e=>{latest=e.detail;renderFavorites();});
 document.addEventListener("agri:language",()=>{renderFarm();renderTasks();renderFavorites();$("farmStatus").textContent="";$("taskStatus").textContent="";$("favoriteStatus").textContent="";$("favoriteListStatus").textContent="";});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){renderFarm();renderTasks();}});
 showForm();renderFarm();renderFavorites();renderTasks();navigate(routeFromHash(),false);
})();
