/**
 * Fullscreen Photo Viewer & Lightbox
 * Features:
 * - Smooth click zoom-expand from thumbnail position (FLIP animation)
 * - Transitions: Fade, Slide, Zoom, Random
 * - Controls: Next/Prev buttons, mobile swipe, keyboard arrows, close button
 * - Pinch-to-zoom & double-click zoom with pan
 * - Photo counter & Blurred dynamic backdrop
 * - Optional auto-play slideshow with progress bar
 * - Next / Previous photo preloading for instant navigation
 */

class FullscreenViewer {
  constructor() {
    this.viewer = document.getElementById('fullscreen-viewer');
    if (!this.viewer) return;

    // Elements
    this.blurredBg = document.getElementById('viewer-blurred-bg');
    this.mainImage = document.getElementById('viewer-main-image');
    this.imgContainer = document.getElementById('viewer-img-container');
    this.counter = document.getElementById('viewer-counter');
    this.titleEl = document.getElementById('viewer-title');
    this.descEl = document.getElementById('viewer-desc');
    this.waBtn = document.getElementById('viewer-wa-btn');
    this.effectSelect = document.getElementById('viewer-effect-switcher');
    this.slideshowBtn = document.getElementById('viewer-slideshow-btn');
    this.progressBar = document.getElementById('viewer-progress-bar');
    this.prevBtn = document.getElementById('viewer-prev-btn');
    this.nextBtn = document.getElementById('viewer-next-btn');
    this.closeBtn = document.getElementById('viewer-close-btn');

    // State
    this.photos = [];
    this.currentIndex = 0;
    this.isOpen = false;
    this.currentEffect = 'random'; // 'random', 'slide', 'fade', 'zoom'
    this.isSlideshowActive = false;
    this.slideshowInterval = null;
    this.slideshowDuration = 3800; // 3.8s per slide
    this.isAnimating = false;

    // Zoom & Pan state
    this.zoomLevel = 1;
    this.isZoomed = false;
    this.panX = 0;
    this.panY = 0;
    this.startX = 0;
    this.startY = 0;
    this.isPanning = false;

    // Touch swipe state
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchEndX = 0;
    this.touchEndY = 0;
    this.initialPinchDistance = 0;

    // Image preloader cache
    this.imageCache = new Set();

    this.initEvents();
  }

  /**
   * Set or update photo dataset for current gallery
   */
  setPhotos(photos) {
    this.photos = photos;
  }

  /**
   * Append photos (e.g. after AJAX 'Load More')
   */
  appendPhotos(newPhotos) {
    this.photos = this.photos.concat(newPhotos);
  }

  initEvents() {
    // Navigation buttons
    this.prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.prev();
    });

    this.nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.next();
    });

    this.closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    // Effect selector
    this.effectSelect?.addEventListener('change', (e) => {
      this.currentEffect = e.target.value;
    });

    // Slideshow toggle
    this.slideshowBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleSlideshow();
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'ArrowRight') {
        this.next();
      } else if (e.key === 'ArrowLeft') {
        this.prev();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        this.toggleSlideshow();
      }
    });

    // Click outside to close (if not zoomed)
    this.viewer.addEventListener('click', (e) => {
      if (
        !this.isZoomed &&
        (e.target === this.viewer ||
          e.target.classList.contains('viewer-stage') ||
          e.target.classList.contains('viewer-vignette'))
      ) {
        this.close();
      }
    });

    // Double click / Double tap to zoom
    let lastTap = 0;
    this.imgContainer?.addEventListener('click', (e) => {
      const now = Date.now();
      if (now - lastTap < 300) {
        // Double tap / double click
        this.toggleDoubleZoom(e);
      }
      lastTap = now;
    });

    // Touch & Swipe gestures
    this.initTouchGestures();

    // Mouse Pan when zoomed
    this.initMousePan();
  }

  initTouchGestures() {
    this.imgContainer?.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        // Pinch start
        this.initialPinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      } else if (e.touches.length === 1) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        if (this.isZoomed) {
          this.startX = e.touches[0].clientX - this.panX;
          this.startY = e.touches[0].clientY - this.panY;
          this.isPanning = true;
        }
      }
    }, { passive: true });

    this.imgContainer?.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        // Pinch zoom
        const currentDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (this.initialPinchDistance > 0) {
          const factor = currentDistance / this.initialPinchDistance;
          this.setZoom(Math.max(1, Math.min(3.5, this.zoomLevel * factor)));
          this.initialPinchDistance = currentDistance;
        }
      } else if (e.touches.length === 1 && this.isZoomed && this.isPanning) {
        // Panning while zoomed
        this.panX = e.touches[0].clientX - this.startX;
        this.panY = e.touches[0].clientY - this.startY;
        this.applyTransform();
      }
    }, { passive: true });

    this.imgContainer?.addEventListener('touchend', (e) => {
      if (e.touches.length === 0) {
        this.isPanning = false;

        // Swipe navigation when not zoomed
        if (!this.isZoomed && e.changedTouches.length === 1) {
          this.touchEndX = e.changedTouches[0].clientX;
          this.touchEndY = e.changedTouches[0].clientY;
          const diffX = this.touchEndX - this.touchStartX;
          const diffY = this.touchEndY - this.touchStartY;

          // Threshold for horizontal swipe vs vertical scroll
          if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
            if (diffX < 0) {
              this.next('slide');
            } else {
              this.prev('slide');
            }
          }
        }
      }
    });
  }

  initMousePan() {
    this.imgContainer?.addEventListener('mousedown', (e) => {
      if (!this.isZoomed) return;
      e.preventDefault();
      this.isPanning = true;
      this.startX = e.clientX - this.panX;
      this.startY = e.clientY - this.panY;
      this.imgContainer.classList.add('panning');
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isPanning || !this.isZoomed) return;
      this.panX = e.clientX - this.startX;
      this.panY = e.clientY - this.startY;
      this.applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        this.imgContainer?.classList.remove('panning');
      }
    });
  }

  /**
   * Click effect: smooth expand from clicked thumbnail into fullscreen
   */
  open(index, sourceThumbnailElement = null) {
    if (!this.photos || this.photos.length === 0) return;

    this.currentIndex = index;
    const photo = this.photos[this.currentIndex];
    this.resetZoom();

    // Show modal container
    this.viewer.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.isOpen = true;

    // FLIP animation if thumbnail element is available
    if (sourceThumbnailElement && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const thumbRect = sourceThumbnailElement.getBoundingClientRect();
      const targetWidth = Math.min(window.innerWidth * 0.9, 900);
      const targetHeight = Math.min(window.innerHeight * 0.8, 700);

      // Start image exactly matching thumbnail position
      this.mainImage.src = photo.thumbnailUrl || photo.imageUrl;
      this.mainImage.style.transformOrigin = 'center center';

      const scaleX = thumbRect.width / targetWidth;
      const scaleY = thumbRect.height / targetHeight;
      const moveX = (thumbRect.left + thumbRect.width / 2) - (window.innerWidth / 2);
      const moveY = (thumbRect.top + thumbRect.height / 2) - (window.innerHeight / 2);

      this.mainImage.style.transform = `translate(${moveX}px, ${moveY}px) scale(${scaleX}, ${scaleY})`;
      this.mainImage.style.opacity = '0.7';

      // Force layout reflow
      this.mainImage.getBoundingClientRect();

      // Animate to full size
      this.mainImage.classList.add('flip-expanding');
      this.mainImage.style.transform = 'translate(0px, 0px) scale(1, 1)';
      this.mainImage.style.opacity = '1';

      setTimeout(() => {
        this.mainImage.classList.remove('flip-expanding');
        // Switch to full high-res
        this.mainImage.src = photo.fullsizeUrl || photo.imageUrl;
      }, 420);
    } else {
      this.mainImage.style.transform = 'none';
      this.mainImage.style.opacity = '1';
      this.mainImage.src = photo.fullsizeUrl || photo.imageUrl;
    }

    this.updateContent(photo);
    this.preloadAdjacentPhotos();
  }

  close() {
    this.stopSlideshow();
    this.resetZoom();
    this.viewer.classList.remove('active');
    document.body.style.overflow = '';
    this.isOpen = false;
  }

  updateContent(photo) {
    if (!photo) return;

    // Update Counter
    if (this.counter) {
      this.counter.textContent = `${this.currentIndex + 1} / ${this.photos.length}`;
    }

    // Update Title & Description
    if (this.titleEl) {
      this.titleEl.textContent = photo.title || 'Floral Design';
    }
    if (this.descEl) {
      this.descEl.textContent = photo.description || 'Guntur Flowers and Events Handcrafted Design';
    }

    // Update WhatsApp Inquiry Button
    if (this.waBtn) {
      const shopPhone = this.waBtn.dataset.phone || '919848022334';
      const msg = encodeURIComponent(
        `Hello Guntur Flowers & Events, I am interested in this design: "${photo.title || 'Floral Work'}" (${photo.category || ''}). Could you please share more details and pricing?`
      );
      this.waBtn.href = `https://wa.me/${shopPhone}?text=${msg}`;
    }

    // Update Blurred Backdrop
    if (this.blurredBg) {
      const bgUrl = photo.thumbnailUrl || photo.imageUrl;
      this.blurredBg.style.backgroundImage = `url('${bgUrl}')`;
    }
  }

  /**
   * Preload next and previous high-resolution images in viewer
   */
  preloadAdjacentPhotos() {
    const nextIdx = (this.currentIndex + 1) % this.photos.length;
    const prevIdx = (this.currentIndex - 1 + this.photos.length) % this.photos.length;

    const urls = [
      this.photos[nextIdx]?.fullsizeUrl || this.photos[nextIdx]?.imageUrl,
      this.photos[prevIdx]?.fullsizeUrl || this.photos[prevIdx]?.imageUrl
    ];

    urls.forEach((url) => {
      if (url && !this.imageCache.has(url)) {
        const img = new Image();
        img.src = url;
        this.imageCache.add(url);
      }
    });
  }

  /**
   * Navigate with transition animation
   */
  next(forcedEffect = null) {
    if (this.isAnimating || this.photos.length <= 1) return;
    const nextIdx = (this.currentIndex + 1) % this.photos.length;
    this.changePhoto(nextIdx, 'next', forcedEffect);
  }

  prev(forcedEffect = null) {
    if (this.isAnimating || this.photos.length <= 1) return;
    const prevIdx = (this.currentIndex - 1 + this.photos.length) % this.photos.length;
    this.changePhoto(prevIdx, 'prev', forcedEffect);
  }

  resolveEffect(direction) {
    if (this.currentEffect === 'random') {
      const effects = ['slide', 'fade', 'zoom'];
      return effects[Math.floor(Math.random() * effects.length)];
    }
    return this.currentEffect;
  }

  changePhoto(targetIndex, direction = 'next', forcedEffect = null) {
    this.resetZoom();
    this.isAnimating = true;

    const effect = forcedEffect || this.resolveEffect(direction);
    const newPhoto = this.photos[targetIndex];

    // Outgoing animation
    if (effect === 'fade') {
      this.mainImage.classList.add('trans-fade-out');
    } else if (effect === 'slide') {
      this.mainImage.classList.add(direction === 'next' ? 'trans-slide-next-out' : 'trans-slide-prev-out');
    } else if (effect === 'zoom') {
      this.mainImage.classList.add('trans-zoom-out');
    }

    setTimeout(() => {
      // Switch image source and metadata
      this.currentIndex = targetIndex;
      this.mainImage.src = newPhoto.fullsizeUrl || newPhoto.imageUrl;
      this.updateContent(newPhoto);

      // Clean outgoing classes
      this.mainImage.classList.remove(
        'trans-fade-out',
        'trans-slide-next-out',
        'trans-slide-prev-out',
        'trans-zoom-out'
      );

      // Incoming animation
      if (effect === 'fade') {
        this.mainImage.classList.add('trans-fade-in');
        setTimeout(() => this.mainImage.classList.remove('trans-fade-in'), 350);
      } else if (effect === 'slide') {
        const inClass = direction === 'next' ? 'trans-slide-next-in' : 'trans-slide-prev-in';
        this.mainImage.classList.add(inClass);
        setTimeout(() => this.mainImage.classList.remove(inClass), 350);
      } else if (effect === 'zoom') {
        this.mainImage.classList.add('trans-zoom-in');
        setTimeout(() => this.mainImage.classList.remove('trans-zoom-in'), 350);
      }

      this.preloadAdjacentPhotos();
      this.isAnimating = false;

      // Reset slideshow progress if active
      if (this.isSlideshowActive) {
        this.restartSlideshowTimer();
      }
    }, 280);
  }

  /* Zoom & Pan Handling */
  toggleDoubleZoom(e) {
    if (this.isZoomed) {
      this.resetZoom();
    } else {
      this.setZoom(2.5);
    }
  }

  setZoom(level) {
    this.zoomLevel = level;
    this.isZoomed = level > 1;
    if (!this.isZoomed) {
      this.panX = 0;
      this.panY = 0;
    }
    this.imgContainer?.classList.toggle('zoomed', this.isZoomed);
    this.applyTransform();
  }

  resetZoom() {
    this.zoomLevel = 1;
    this.isZoomed = false;
    this.panX = 0;
    this.panY = 0;
    this.imgContainer?.classList.remove('zoomed', 'panning');
    this.applyTransform();
  }

  applyTransform() {
    if (!this.imgContainer) return;
    this.imgContainer.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoomLevel})`;
  }

  /* Slideshow Handling */
  toggleSlideshow() {
    if (this.isSlideshowActive) {
      this.stopSlideshow();
    } else {
      this.startSlideshow();
    }
  }

  startSlideshow() {
    this.isSlideshowActive = true;
    if (this.slideshowBtn) {
      this.slideshowBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg>
      `;
      this.slideshowBtn.setAttribute('title', 'Pause Slideshow');
    }
    this.restartSlideshowTimer();
  }

  stopSlideshow() {
    this.isSlideshowActive = false;
    if (this.slideshowInterval) {
      clearInterval(this.slideshowInterval);
      this.slideshowInterval = null;
    }
    if (this.progressBar) {
      this.progressBar.style.width = '0%';
    }
    if (this.slideshowBtn) {
      this.slideshowBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      `;
      this.slideshowBtn.setAttribute('title', 'Auto Play Slideshow');
    }
  }

  restartSlideshowTimer() {
    if (!this.isSlideshowActive) return;
    if (this.slideshowInterval) clearInterval(this.slideshowInterval);

    let startTime = Date.now();
    if (this.progressBar) this.progressBar.style.width = '0%';

    const updateInterval = 50;
    this.slideshowInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / this.slideshowDuration) * 100);

      if (this.progressBar) {
        this.progressBar.style.width = `${progress}%`;
      }

      if (elapsed >= this.slideshowDuration) {
        clearInterval(this.slideshowInterval);
        this.next();
      }
    }, updateInterval);
  }
}

// Global viewer instance
window.fullscreenViewer = new FullscreenViewer();
