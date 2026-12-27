const legal = {};
const $ = selector => document.querySelector(selector);
const video = $("vturb-smartplayer");
const overlay = $("#abandonOverlay");
let ready = false;
let pending = null;
let resumeAt = 0;
let resuming = false;
let releaseGuard;

function popup(show) {
  overlay.classList.toggle("abp-open",show);
  overlay.setAttribute("aria-hidden",String(!show));
  if (!show) return;
  pending = null;
  if (ready && !video.inSmartAutoPlay && !video.inResume) {
    resumeAt = video.currentTime || 0;
    if (!video.paused) video.pause();
  }
  $("#abandonContinue").focus();
}

function resume(restart = false) {
  popup(false);
  video.scrollIntoView({block:"center",behavior:"instant"});
  video.setAttribute("tabindex","-1");
  video.focus({preventScroll:true});
  if (!ready) {
    pending = restart;
    return;
  }
  // VTurb can emit a delayed pause while switching out of its muted preview.
  resuming = true;
  clearTimeout(releaseGuard);
  releaseGuard = setTimeout(()=>{ resuming = false; },2000);
  const preview = video.inSmartAutoPlay;
  const target = restart ? 0 : resumeAt;
  if (preview || video.inResume) video.unmute();
  if (restart || preview || (target > 0 && video.currentTime < target - 0.5)) {
    video.seek(target);
  }
  if (restart) resumeAt = 0;
  Promise.resolve(video.play()).catch(()=>{
    resuming = false;
    video.focus({preventScroll:true});
  });
}
video.addEventListener("player:ready",()=>{
  ready = true;
  if (pending !== null) {
    const restart = pending;
    pending = null;
    resume(restart);
  }
});
video.addEventListener("video:play",()=>{
  if (!video.inSmartAutoPlay) resuming = false;
});
video.addEventListener("video:pause",()=>{
  if (!ready || resuming || !video.paused || video.inSmartAutoPlay ||
      video.inResume || overlay.classList.contains("abp-open")) return;
  popup(true);
});
$("#abandonContinue").onclick=$("#abandonMini").onclick=()=>resume();
$("#restartVideo").onclick=()=>resume(true);
$("#abandonClose").onclick=()=>popup(false);
document.addEventListener("keydown",event=>{if(event.key==="Escape")popup(false)});
document.addEventListener("mouseleave",event=>{
  if(event.clientY<=0 && !resuming && !$("#notice").open && !overlay.classList.contains("abp-open")) popup(true);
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
for(const link of document.querySelectorAll("[data-legal]")){
  const url=legal[link.dataset.legal];
  if(url) link.href=url;
  else link.onclick=e=>{
    e.preventDefault();
    $("#notice p").textContent="This document is unavailable in this preview.";
    $("#notice").showModal();
  };
}
