function escapeContentText(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

const flowCardsEl = document.getElementById("flowCards");
if (flowCardsEl && window.INSIDE_FLOW_RECORDINGS) {
  flowCardsEl.innerHTML = window.INSIDE_FLOW_RECORDINGS.map((flow, index) => `
    <button class="flow-card" type="button" data-flow-url="${flow.url}" data-flow-title="${escapeContentText(flow.title)}" aria-label="Смотреть флоу: ${escapeContentText(flow.title)}">
      <span class="flow-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="flow-cover">
        <img src="${flow.thumbnail}" alt="" loading="lazy" />
        <span class="play-mark" aria-hidden="true"><i></i></span>
        <span class="class-duration">${flow.duration}</span>
      </span>
      <span class="flow-copy">
        <small>Флоу в VK</small>
        <strong>${escapeContentText(flow.title)}</strong>
        <span>Смотреть флоу</span>
      </span>
    </button>
  `).join("");

  const flowModal = document.createElement("div");
  flowModal.className = "vk-flow-modal";
  flowModal.setAttribute("role", "dialog");
  flowModal.setAttribute("aria-modal", "true");
  flowModal.setAttribute("aria-label", "Видео Inside Flow");
  flowModal.innerHTML = `
    <div class="vk-flow-dialog">
      <button class="vk-flow-close" type="button" aria-label="Закрыть видео">×</button>
      <div class="vk-flow-frame"><iframe title="Видео Inside Flow" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>
      <p class="vk-flow-title"></p>
    </div>
  `;
  document.body.append(flowModal);

  const flowFrame = flowModal.querySelector("iframe");
  const flowTitle = flowModal.querySelector(".vk-flow-title");
  const flowClose = flowModal.querySelector(".vk-flow-close");

  const pausePageMedia = () => {
    document.querySelectorAll("video, audio").forEach((media) => media.pause());
  };

  const getVkEmbedUrl = (url) => {
    const match = String(url).match(/clip(-?\d+)_(\d+)/);
    if (!match) return "";
    return `https://vkvideo.ru/video_ext.php?oid=${encodeURIComponent(match[1])}&id=${encodeURIComponent(match[2])}&hd=2&autoplay=1`;
  };

  const closeFlowModal = () => {
    flowModal.classList.remove("open");
    document.body.classList.remove("video-modal-open");
    flowFrame.src = "about:blank";
  };

  flowCardsEl.addEventListener("click", (event) => {
    const card = event.target.closest("[data-flow-url]");
    if (!card) return;
    const embedUrl = getVkEmbedUrl(card.dataset.flowUrl);
    if (!embedUrl) return;
    pausePageMedia();
    flowTitle.textContent = card.dataset.flowTitle || "Inside Flow";
    flowFrame.src = embedUrl;
    flowModal.classList.add("open");
    document.body.classList.add("video-modal-open");
    flowClose.focus();
  });

  flowClose.addEventListener("click", closeFlowModal);
  flowModal.addEventListener("click", (event) => {
    if (event.target === flowModal) closeFlowModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && flowModal.classList.contains("open")) closeFlowModal();
  });
}

const classCardsEl = document.getElementById("classCards");
const classFiltersEl = document.getElementById("classFilters");
const recordingLabels = { all: "Все записи", yoga: "Хатха-йога", hammock: "Йога в гамаках · архив" };
let activeRecordingStyle = "all";

function renderClassFilters() {
  if (!classFiltersEl) return;
  classFiltersEl.innerHTML = Object.entries(recordingLabels).map(([key, label]) => {
    const count = key === "all" ? window.CLASS_RECORDINGS.length : window.CLASS_RECORDINGS.filter((item) => item.style === key).length;
    return `<button class="class-filter${activeRecordingStyle === key ? " active" : ""}" type="button" data-class-filter="${key}">${label} <span>${count}</span></button>`;
  }).join("");
}

function renderClassCards() {
  if (!classCardsEl) return;
  const fixedStyle = classCardsEl.dataset.style;
  const limit = Number(classCardsEl.dataset.limit || 0);
  const selectedStyle = fixedStyle || activeRecordingStyle;
  const filteredRecordings = selectedStyle === "all"
    ? window.CLASS_RECORDINGS
    : window.CLASS_RECORDINGS.filter((item) => item.style === selectedStyle);
  const recordings = limit > 0 ? filteredRecordings.slice(0, limit) : filteredRecordings;
  classCardsEl.innerHTML = recordings.map((recording) => `
    <a class="class-card" href="${recording.url}" target="_blank" rel="noopener noreferrer" aria-label="Открыть занятие: ${escapeContentText(recording.title)}">
      <span class="class-cover">
        <img src="${recording.thumbnail}" alt="" loading="lazy" />
        <span class="play-mark" aria-hidden="true"><i></i></span>
        <span class="class-duration">${recording.duration}</span>
      </span>
      <span class="class-copy">
        <small>${recordingLabels[recording.style]}</small>
        <strong>${escapeContentText(recording.title)}</strong>
        <span>Смотреть запись <b aria-hidden="true">↗</b></span>
      </span>
    </a>
  `).join("");
}

if (classCardsEl && window.CLASS_RECORDINGS) {
  if (classFiltersEl) {
    classFiltersEl.addEventListener("click", (event) => {
      const button = event.target.closest("[data-class-filter]");
      if (!button) return;
      activeRecordingStyle = button.dataset.classFilter;
      renderClassFilters();
      renderClassCards();
    });
    renderClassFilters();
  }
  renderClassCards();
}
