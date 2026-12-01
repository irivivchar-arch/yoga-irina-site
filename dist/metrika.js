(() => {
  const counterId = 114803999;

  if (!window.ym) {
    window.ym = function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();

    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
    const firstScript = document.getElementsByTagName("script")[0];
    firstScript.parentNode.insertBefore(tag, firstScript);
  }

  window.ym(counterId, "init", {
    ssr: true,
    webvisor: true,
    clickmap: true,
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true
  });

  const sendGoal = (name) => {
    if (typeof window.ym === "function") window.ym(counterId, "reachGoal", name);
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;

    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (_) {
      return;
    }

    const host = url.hostname.replace(/^www\./, "");
    if (host === "max.ru") sendGoal("contact_max");
    else if (host === "t.me" || host === "telegram.me") sendGoal("contact_telegram");
    else if (host === "wa.me" || host.endsWith("whatsapp.com")) sendGoal("contact_whatsapp");
    else if (host === "instagram.com") sendGoal("contact_instagram");
    else if (url.protocol === "tel:") sendGoal("contact_phone");

    if (url.origin === location.origin && url.pathname.startsWith("/contacts")) sendGoal("open_contacts");
    if (url.origin === location.origin && url.pathname.startsWith("/open-class")) sendGoal("open_class");
  }, true);
})();
