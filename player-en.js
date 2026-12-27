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
