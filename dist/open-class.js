(() => {
  const dialog = document.querySelector('[data-event-video-dialog]');
  const openButton = document.querySelector('[data-event-video-open]');
  const closeButton = document.querySelector('[data-event-video-close]');
  const video = document.querySelector('[data-event-video]');

  if (!dialog || !openButton || !closeButton || !video) return;

  const closeVideo = () => {
    video.pause();
    if (dialog.open) dialog.close();
  };

  openButton.addEventListener('click', () => {
    dialog.showModal();
    video.play().catch(() => {});
  });

  closeButton.addEventListener('click', closeVideo);
  dialog.addEventListener('cancel', () => video.pause());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeVideo();
  });
})();
