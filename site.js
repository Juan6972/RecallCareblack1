const videoFile = "";
const checkout = {1:"",3:"",6:""};
const legal = {};
const $ = selector => document.querySelector(selector);
const video = $("video");
const overlay = $("#abandonOverlay");
function popup(show) {
  overlay.classList.toggle("abp-open",show);
  overlay.setAttribute("aria-hidden",String(!show));
  if(show) {
    video.pause();
    $("#abandonContinue").focus();
  }
}
function resume(){
  popup(false);
  video.scrollIntoView({block:"center"});
  if(videoFile) video.play().catch(()=>video.controls=true);
  else { $("#notice p").textContent="Video unavailable in this preview."; $("#notice").showModal(); }
}
if(videoFile) {
  video.src=videoFile;
  video.controls=true;
  $("#cover").hidden=true;
  video.onpause=()=>{if(!video.ended) popup(true)};
}
$("#cover").onclick=resume;
$("#abandonContinue").onclick=$("#abandonMini").onclick=resume;
$("#abandonClose").onclick=()=>popup(false);
document.addEventListener("keydown",event=>{if(event.key==="Escape")popup(false)});
document.addEventListener("mouseleave",event=>{
  if(event.clientY<=0 && !$("#notice").open) popup(true);
},{once:true});
if(location.hash==="#exit") popup(true);
for(const button of document.querySelectorAll(".ui-accordion-header")){
  button.onclick=()=>{
    const panel=document.getElementById(button.getAttribute("aria-controls"));
    panel.hidden=!panel.hidden;
    button.classList.toggle("active",!panel.hidden);
    button.setAttribute("aria-expanded",String(!panel.hidden));
  };
  button.onkeydown=e=>{
    if(["Enter"," "].includes(e.key)){e.preventDefault();button.click()}
  };
}
for(const link of document.querySelectorAll("[data-pack],[data-legal]")){
  const url=checkout[link.dataset.pack] || legal[link.dataset.legal];
  if(url) link.href=url;
  else link.onclick=e=>{
    e.preventDefault();
    $("#notice p").textContent=link.dataset.pack?"Checkout is unavailable in this preview.":"This document is unavailable in this preview.";
    $("#notice").showModal();
  };
}
