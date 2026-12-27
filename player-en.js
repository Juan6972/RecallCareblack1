// VTurb v4 queues the embed settings on the element until the player upgrades.
(() => {
  const player = document.querySelector("vturb-smartplayer");
  if (!player || player.setup) return;
  Object.defineProperty(player, "_setup", {
    configurable: true,
    set(config) {
      Object.defineProperty(player, "_setup", {value:config, writable:true, configurable:true});
      const settings = config?.config ?? config;
      if (settings?.resume) Object.assign(settings.resume, {
        title:"You’ve already started this video.",
        play:"Continue watching",
        replay:"Start over"
      });
      for (const item of settings?.smartAutoPlay?.items || []) {
        for (const {properties} of item.elements || []) {
          if (properties?.alt === "Seu vídeo já começou") properties.alt = "Your video has started";
          if (properties?.value === "Seu vídeo já começou") properties.value = "Your video has started";
          if (properties?.value === "Clique para ouvir") properties.value = "Turn on sound";
        }
      }
    }
  });
})();

// Restyle only the VTurb v4 resume screen. Leave the native click handlers,
// saved position, first-visit autoplay and pause dialog in place.
customElements.whenDefined("vturb-resume").then(Resume => {
  if (!Array.isArray(Resume.elementStyles)) return;
  const icon = new URL("assets/play-sound.webp", document.baseURI).href;
  const cssText = `
    .resume:has(.resume__play) {
      background:linear-gradient(transparent 77%,#000a);
      backdrop-filter:none;
      -webkit-backdrop-filter:none;
    }
    .resume:has(.resume__play) .resume__content {inset:0;transform:none}
    .resume:has(.resume__play) .resume__title,
    .resume:has(.resume__play) .resume__icon {display:none}
    .resume:has(.resume__play) .resume__actions > div {
      position:absolute;display:flex;align-items:center;justify-content:center;
      left:50%;transform:translate(-50%,-50%);margin:0;min-width:0;
    }
    .resume .resume__actions .resume__play {
      top:54%;width:43%;aspect-ratio:1;border-radius:50%;
      background:transparent url("${icon}") center/contain no-repeat;
      filter:drop-shadow(0 5px 8px #0006);
    }
    .resume__play .resume__text {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    .resume:has(.resume__play) .resume__actions .resume__rewind {
      top:auto;bottom:0;transform:translateX(-50%);min-height:44px;width:100%;
    }
    .resume:has(.resume__play) .resume__rewind .resume__text {
      color:white;font:600 16px Arial;text-decoration:underline;
      text-shadow:0 1px 5px black;padding:0;
    }
    .resume:has(.resume__play) .resume__rewind .resume__text::before {content:"↻ "}
  `;
  if (!CSS.supports("selector(:has(*))")) return;
  const roots = new WeakSet();
  Resume.addInitializer(instance => {
    instance.addController({
      hostConnected() {
        const root = instance.getRootNode();
        if (roots.has(root)) return;
        const style = document.createElement("style");
        style.textContent = cssText.replace(/^( +)\.resume/gm, "$1vturb-resume .resume");
        (root.head || root).appendChild(style);
        roots.add(root);
      }
    });
  });
});
