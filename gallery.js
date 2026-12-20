(() => {
  const gallery = document.querySelector(".gallery-grid");
  const lightbox = document.querySelector(".gallery-lightbox");
  const lightboxImage = document.querySelector(".gallery-lightbox-image");
  const lightboxCategory = document.querySelector(".gallery-lightbox-category");
  const lightboxTitle = document.querySelector(".gallery-lightbox-title");
  const closeButton = document.querySelector(".gallery-lightbox-close");
  const previousButton = document.querySelector(".gallery-lightbox-previous");
  const nextButton = document.querySelector(".gallery-lightbox-next");

  if (!gallery || !lightbox || !lightboxImage || !lightboxCategory || !lightboxTitle || !closeButton || !previousButton || !nextButton) return;

  const photos = Array.from(gallery.querySelectorAll(".gallery-photo-button img"));
  let activePhotoIndex = 0;

  function showPhoto(index) {
    activePhotoIndex = (index + photos.length) % photos.length;
    const photo = photos[activePhotoIndex];
    lightboxImage.src = photo.currentSrc || photo.src;
    lightboxImage.alt = photo.alt;
    const caption = photo.closest(".gallery-card").querySelector(".gallery-caption");
    lightboxCategory.textContent = caption.querySelector("span").textContent;
    lightboxTitle.textContent = caption.querySelector("h2").textContent;
  }

  gallery.addEventListener("click", (event) => {
    const photoButton = event.target.closest(".gallery-photo-button");
    if (!photoButton) return;

    const photo = photoButton.querySelector("img");
    if (!photo) return;

    showPhoto(photos.indexOf(photo));
    lightbox.showModal();
  });

  previousButton.addEventListener("click", () => showPhoto(activePhotoIndex - 1));
  nextButton.addEventListener("click", () => showPhoto(activePhotoIndex + 1));
  closeButton.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!lightbox.open) return;

    if (event.key === "Escape") lightbox.close();
    if (event.key === "ArrowLeft") showPhoto(activePhotoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(activePhotoIndex + 1);
  });
})();
