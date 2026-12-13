const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const heartHost=$(".heart-rain");
const heartChars=["♥","♡","❤"];
for(let i=0;i<26;i++){
  const h=document.createElement("span");
  h.className="rain-heart";
  h.textContent=heartChars[i%heartChars.length];
  h.style.left=(Math.random()*100)+"%";
  h.style.fontSize=(8+Math.random()*13)+"px";
  h.style.color=["#e8d6c8","#c89e65","#9d4149","#f5e9df"][i%4];
  h.style.animationDuration=(12+Math.random()*17)+"s";
  h.style.animationDelay=(-Math.random()*28)+"s";
  h.style.setProperty("--drift",(-45+Math.random()*90)+"px");
  heartHost.appendChild(h);
}

const cover=$("#cover"), invitation=$("#invitation"), controls=$("#controls");
let autoOn=false, autoTimer=null, manualPause=0, sectionIndex=0;
const scrollSections=()=>$$(".invitation > section, .invitation > header");
function setAutoIcon(paused){
  $("#autoBtn").innerHTML=paused
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
}
function startAuto(){
  autoOn=true;setAutoIcon(false);$("#autoBtn").setAttribute("aria-label","Pause automatic scrolling");
  scheduleAuto();
}
function stopAuto(){
  autoOn=false;clearTimeout(autoTimer);setAutoIcon(true);$("#autoBtn").setAttribute("aria-label","Resume automatic scrolling");
}
function scheduleAuto(){
  clearTimeout(autoTimer);
  if(!autoOn)return;
  autoTimer=setTimeout(()=>{
    if(!autoOn)return;
    if(Date.now()<manualPause){scheduleAuto();return}
    const sections=scrollSections();
    if(!sections.length)return;
    sectionIndex=(sectionIndex+1)%sections.length;
    if(sectionIndex===0)window.scrollTo({top:0,behavior:"smooth"});
    else sections[sectionIndex].scrollIntoView({behavior:"smooth",block:"center"});
    scheduleAuto();
  },6200);
}
$("#openBtn").addEventListener("click",()=>{
  cover.classList.add("dismiss");
  invitation.classList.add("opened");
  invitation.setAttribute("aria-hidden","false");
  controls.classList.add("show");sectionIndex=0;
  setTimeout(()=>{startAuto();scrollSections()[0]?.scrollIntoView({behavior:"smooth",block:"start"})},1600);
});
$("#autoBtn").addEventListener("click",()=>autoOn?stopAuto():startAuto());
$("#topBtn").addEventListener("click",()=>{stopAuto();window.scrollTo({top:0,behavior:"smooth"})});
["wheel","touchstart","pointerdown","keydown"].forEach(evt=>window.addEventListener(evt,e=>{
  if(!autoOn)return;
  if(evt==="keydown"&&!["ArrowDown","ArrowUp","PageDown","PageUp"," "].includes(e.key))return;
  stopAuto();manualPause=Date.now()+10000;
},{passive:true}));

// Scroll reveals: sections rise into view as the guest travels down the page.
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}
}),{threshold:.12});
$$(".reveal").forEach(el=>observer.observe(el));

// Countdown to Friday, 29 January 2027, 20:00 in Casablanca (UTC+1).
const target=new Date("2027-01-29T20:00:00+01:00").getTime();
function updateCountdown(){
  let left=Math.max(0,target-Date.now());
  const d=Math.floor(left/86400000);left%=86400000;
  const h=Math.floor(left/3600000);left%=3600000;
  const m=Math.floor(left/60000);left%=60000;
  const s=Math.floor(left/1000);
  $("#days").textContent=d;$("#hours").textContent=String(h).padStart(2,"0");
  $("#minutes").textContent=String(m).padStart(2,"0");$("#seconds").textContent=String(s).padStart(2,"0");
}
updateCountdown();setInterval(updateCountdown,1000);

// Mobile-first gallery: native horizontal swipe/scroll-snap, with dots and gentle autoplay.
const galleryWindow=$(".gallery-window"), track=$("#galleryTrack"), slides=$$("img",track), dots=$$("#galleryDots button");
let galleryIndex=0, galleryTouched=false;
function showGallery(i, smooth=true){
  galleryIndex=(i+slides.length)%slides.length;
  slides[galleryIndex].scrollIntoView({behavior:smooth?"smooth":"auto",block:"nearest",inline:"center"});
  dots.forEach((d,n)=>d.classList.toggle("active",n===galleryIndex));
}
dots.forEach((d,i)=>d.addEventListener("click",()=>{galleryTouched=true;showGallery(i)}));
galleryWindow.addEventListener("scroll",()=>{
  const center=galleryWindow.getBoundingClientRect().left+galleryWindow.clientWidth/2;
  let best=0,dist=Infinity;
  slides.forEach((slide,i)=>{const r=slide.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);if(d<dist){dist=d;best=i}});
  galleryIndex=best;dots.forEach((d,n)=>d.classList.toggle("active",n===best));
},{passive:true});
galleryWindow.addEventListener("touchstart",()=>{galleryTouched=true},{passive:true});
setInterval(()=>{if(!galleryTouched && invitation.classList.contains("opened"))showGallery(galleryIndex+1)},5200);
// Add-to-calendar .ics download.
$("#calendarBtn").addEventListener("click",()=>{
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Wedding Invitation//Mouhcine and Hafsa//FR","BEGIN:VEVENT","UID:mouhcine-hafsa-20270129@wedding.local","DTSTAMP:20261212T120000Z","DTSTART;TZID=Africa/Casablanca:20270129T200000","DTEND;TZID=Africa/Casablanca:20270130T020000","SUMMARY:Mariage de Mouhcine Sabri et Hafsa Majoug","LOCATION:Salle de Fêtes Préfecture\\, Sidi Othmane\\, Casablanca","DESCRIPTION:Nous serions heureux de célébrer avec vous.","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const blob=new Blob([ics],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="mariage-mouhcine-hafsa.ics";a.click();URL.revokeObjectURL(url);
});
$$(".rsvp-jump").forEach(b=>b.addEventListener("click",()=>$("#guestbook").scrollIntoView({behavior:"smooth"})));

// Guestbook is browser-local in this standalone version.
const saved=JSON.parse(localStorage.getItem("mh_guestbook")||"[]");
function renderGuest(msg){
  const article=document.createElement("article");article.className="guest-message";
  const head=document.createElement("div"),name=document.createElement("b"),time=document.createElement("time"),p=document.createElement("p");
  name.textContent=msg.name;time.textContent=msg.date;p.textContent=msg.wish;
  head.append(name,time);article.append(head,p);$("#guestMessages").prepend(article);
}
saved.forEach(renderGuest);
$("#guestForm").addEventListener("submit",e=>{
  e.preventDefault();
  const msg={name:$("#guestName").value.trim(),wish:$("#guestWish").value.trim(),date:new Date().toLocaleDateString("fr-FR")};
  if(!msg.name||!msg.wish)return;
  saved.unshift(msg);localStorage.setItem("mh_guestbook",JSON.stringify(saved.slice(0,40)));
  renderGuest(msg);e.target.reset();
});
