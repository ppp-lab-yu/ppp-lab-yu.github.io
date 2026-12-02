(function () {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const allPhotos = () => window.LAB_ASSETS.gallery || [];
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.getGalleryAlbums = () => [
    ['2026.11.19','토론토대·우성케미칼 방문'],
    ['2026.11.12','예린 생일'],
    ['2026.09.21','서연 생일'],
    ['2026.07.29–30','부경대학교·경상국립대학교 출장'],
    ['2026.07.14–16','한국생산기술연구원 송도 출장'],
    ['2026.07.08','은서 생일'],
    ['2026 Summer','Lab Setup']
  ].map(([date,title]) => ({date,title,description:(window.LAB_DATA.gallery||[]).find(album=>album.date===date)?.description,items:allPhotos().filter(item => item.date === date)})).filter(album => album.items.length);


  window.renderGalleryCarousel = function (items, label, options = {}) {
    if (!items.length) return '';
    const multiple = items.length > 1;
    const slides = items.map((item, index) => {
      const dimensions = window.LAB_ASSETS.dimensions[item.src] || [];
      const photo = `<img src="/assets/${escape(item.src)}" alt="${escape(item.title)}" ${dimensions.length ? `width="${dimensions[0]}" height="${dimensions[1]}"` : ''} loading="lazy" decoding="async" draggable="false">`;
      const content = options.lightbox ? `<div class="photo-open">${photo}</div>` : `<button class="photo-open" type="button" data-lightbox="/assets/${escape(item.src)}" data-gallery-date="${escape(item.date)}" data-gallery-src="${escape(item.src)}" data-caption="${escape(item.title)}" aria-label="Enlarge: ${escape(item.title)}">${photo}<span class="zoom-label">View full image</span></button>`;
      return `<div class="photo-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} / ${items.length}" data-photo-caption="${escape(item.title)}">${content}</div>`;
    }).join('');
    const controls = multiple ? `<div class="photo-controls"><div class="photo-dots" role="group" aria-label="Choose a photo">${items.map((_, i) => `<button type="button" data-photo-index="${i}" aria-label="Photo ${i + 1} of ${items.length}" aria-current="${i === 0 ? 'true' : 'false'}"><span></span></button>`).join('')}</div></div>` : (options.compact ? '<div class="photo-controls photo-controls-placeholder" aria-hidden="true"></div>' : '');
    const meta = options.compact ? '' : `<div class="photo-meta"><p class="photo-caption">${escape(items[0].title)}</p>${multiple ? `<span class="photo-count" aria-live="polite" aria-atomic="true">1 / ${items.length}</span>` : ''}</div>`;
    return `<div class="photo-carousel${options.compact ? ' photo-carousel-compact' : ''}" data-photo-carousel data-start-index="${options.startIndex || 0}" role="region" aria-roledescription="carousel" aria-label="${escape(label)}"><div class="photo-track" ${multiple ? 'tabindex="0" aria-label="Photos — swipe or use the left and right arrow keys"' : ''}>${slides}</div>${meta}${controls}</div>`;
  };

  window.initGalleryCarousels = function (root = document) {
    root.querySelectorAll('[data-photo-carousel]').forEach(carousel => {
      if (carousel.dataset.ready) return;
      carousel.dataset.ready = 'true';
      const track = carousel.querySelector('.photo-track');
      const slides = [...carousel.querySelectorAll('.photo-slide')];
      const dots = [...carousel.querySelectorAll('[data-photo-index]')];
      let current = 0, queued = false, drag = null, suppressClick = false;
      const update = () => {
        current = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
        const caption = carousel.querySelector('.photo-caption');
        if (caption) caption.textContent = slides[current].dataset.photoCaption;
        const count = carousel.querySelector('.photo-count');
        if (count) count.textContent = `${current + 1} / ${slides.length}`;
        dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === current)));
        slides.forEach((slide, index) => {
          const button = slide.querySelector('button');
          if (button) button.tabIndex = index === current ? 0 : -1;
        });
      };
      const goTo = (index, instant = false) => {
        const target = Math.max(0, Math.min(slides.length - 1, index));
        track.scrollTo({left: target * track.clientWidth, behavior: instant || reducedMotion() ? 'instant' : 'smooth'});
        if (instant) update();
      };
      dots.forEach(dot => dot.addEventListener('click', () => goTo(Number(dot.dataset.photoIndex))));
      track.addEventListener('scroll', () => {
        if (!queued) {
          queued = true;
          requestAnimationFrame(() => { queued = false; update(); });
        }
      }, {passive: true});
      track.addEventListener('keydown', event => {
        if (slides.length < 2) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        track.focus({preventScroll:true});
        goTo(current + (event.key === 'ArrowRight' ? 1 : -1));
      });
      if (slides.length > 1) {
        track.addEventListener('pointerdown', event => {
          if (event.pointerType !== 'mouse' || event.button !== 0) return;
          suppressClick = false;
          drag = {id:event.pointerId, x:event.clientX, left:track.scrollLeft, moved:false};
        });
        track.addEventListener('pointermove', event => {
          if (!drag || event.pointerId !== drag.id) return;
          const delta = event.clientX - drag.x;
          if (!drag.moved && Math.abs(delta) < 6) return;
          if (!drag.moved) {
            drag.moved = true;
            track.setPointerCapture(event.pointerId);
            track.classList.add('is-dragging');
          }
          event.preventDefault();
          track.scrollLeft = drag.left - delta;
        });
        const endDrag = event => {
          if (!drag || drag.id !== event.pointerId) return;
          const moved = drag.moved;
          drag = null;
          track.classList.remove('is-dragging');
          if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
          if (moved) {
            suppressClick = true;
            goTo(Math.round(track.scrollLeft / track.clientWidth));
            setTimeout(() => { suppressClick = false; }, 0);
          }
        };
        track.addEventListener('pointerup', endDrag);
        track.addEventListener('pointercancel', endDrag);
        track.addEventListener('click', event => {
          if (suppressClick) { event.preventDefault(); event.stopPropagation(); }
        }, true);
      }
      update();
      if (Number(carousel.dataset.startIndex)) goTo(Number(carousel.dataset.startIndex), true);
    });
  };

  window.openGalleryLightbox = function (button) {
    const items = allPhotos().filter(item => item.date === button.dataset.galleryDate);
    if (!items.length) return false;
    const dialog = document.getElementById('lightbox');
    const album = dialog.querySelector('.lightbox-gallery');
    dialog.querySelector(':scope > img').hidden = true;
    dialog.querySelector(':scope > p').hidden = true;
    dialog.classList.add('gallery-lightbox');
    album.hidden = false;
    album.innerHTML = window.renderGalleryCarousel(items, button.dataset.galleryDate, {lightbox:true, startIndex:Math.max(0,items.findIndex(item => item.src === button.dataset.gallerySrc))});
    dialog.showModal();
    window.initGalleryCarousels(album);
    return true;
  };
})();
