const checkout = {1:"",3:"",6:""};
const legal = {};
const $ = selector => document.querySelector(selector);
const video = $("vturb-smartplayer");
const overlay = $("#abandonOverlay");
function popup(show) {
  overlay.classList.toggle("abp-open",show);
  overlay.setAttribute("aria-hidden",String(!show));
  if(show) {
    video.pause?.();
    $("#abandonContinue").focus();
  }
}
function resume(){
  popup(false);
  video.scrollIntoView({block:"center"});
  video.play?.()?.catch?.(()=>video.focus());
}
video.addEventListener("video:pause",()=>{
  if(!overlay.classList.contains("abp-open")) popup(true);
});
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
