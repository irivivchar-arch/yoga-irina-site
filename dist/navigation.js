(() => {
  const pageKey = `${window.location.pathname}${window.location.search}`;
  const scrollKey = (key) => `yoga-scroll:${key}`;

  function saveScrollPosition() {
    try {
      sessionStorage.setItem(scrollKey(pageKey), String(window.scrollY));
    } catch (_) {
      // Navigation still works when browser storage is unavailable.
    }
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "auto";

  document.addEventListener("click", (event) => {
    const backLink = event.target.closest("[data-history-back]");
    if (backLink) {
      event.preventDefault();
      let referrer;
      try {
        referrer = document.referrer ? new URL(document.referrer) : null;
      } catch (_) {
        referrer = null;
      }

      if (referrer?.origin === window.location.origin && history.length > 1) {
        const returnKey = `${referrer.pathname}${referrer.search}`;
        try {
          sessionStorage.setItem("yoga-restore-scroll", returnKey);
        } catch (_) {
          // Native browser restoration remains available.
        }
        history.back();
      } else {
        window.location.assign(backLink.href);
      }
      return;
    }

    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    try {
      const destination = new URL(link.href, window.location.href);
      if (destination.origin === window.location.origin) saveScrollPosition();
    } catch (_) {
      // Ignore malformed or non-navigation links.
    }
  });

  window.addEventListener("pagehide", saveScrollPosition);
  window.addEventListener("pageshow", () => {
    try {
      if (sessionStorage.getItem("yoga-restore-scroll") !== pageKey) return;
      const savedY = Number(sessionStorage.getItem(scrollKey(pageKey)) || 0);
      sessionStorage.removeItem("yoga-restore-scroll");
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, savedY)));
    } catch (_) {
      // The fallback anchors still return to the correct section.
    }
  });

  // Only one media item should play at a time. The listener is delegated so it
  // also covers videos inserted later by page scripts.
  document.addEventListener("play", (event) => {
    const currentMedia = event.target;
    if (!(currentMedia instanceof HTMLMediaElement)) return;

    document.querySelectorAll("video, audio").forEach((media) => {
      if (media !== currentMedia && !media.paused) media.pause();
    });
  }, true);

  const lazyVideos = document.querySelectorAll("video[data-lazy-video]");
  if (lazyVideos.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loadVideo = (video) => {
      const source = video.querySelector("source[data-src]");
      if (!source || source.src) return;
      source.src = source.dataset.src;
      video.load();
      if (!reducedMotion) video.play().catch(() => {});
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          loadVideo(entry.target);
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "220px 0px" });
      lazyVideos.forEach((video) => observer.observe(video));
    } else {
      lazyVideos.forEach(loadVideo);
    }
  }
})();
