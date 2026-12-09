/**
 * Fullscreen Photo Viewer (Plain Gallery App Style)
 * - Pure black 100vw x 100dvh viewport, object-fit: contain
 * - Swipe left/right on phones, arrow keys & laptop arrows, Escape to close
 * - Pinch-to-zoom, double-tap zoom, one-finger drag to pan when zoomed
 * - Browser Fullscreen API where supported + automatic refit & landscape fullscreen on rotation
 */

class FullscreenViewer {
  constructor() {
    this.viewer = document.getElementById('fullscreen-viewer');
    if (!this.viewer) return;

    this.stage = document.getElementById('viewer-stage');
    this.imgContainer = document.getElementById('viewer-img-container');
    this.mainImage = document.getElementById('viewer-main-image');
    this.prevBtn = document.getElementById('viewer-prev-btn');
    this.nextBtn = document.getElementById('viewer-next-btn');
    this.closeBtn = document.getElementById('viewer-close-btn');

    this.photos = [];
    this.currentIndex = 0;
    this.isOpen = false;
    this.isAnimating = false;
    this.didEnterFullscreen = false;

    // Zoom & pan state
    this.zoomLevel = 1;
    this.isZoomed = false;
    this.panX = 0;
    this.panY = 0;
    this.startX = 0;
    this.startY = 0;
    this.isPanning = false;

    // Touch gesture state
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.initialPinchDistance = 0;
    this.wasPinching = false;

    this.imageCache = new Set();

    this.initEvents();
  }

  setPhotos(photos) {
    this.photos = Array.isArray(photos) ? photos : [];
  }

  appendPhotos(newPhotos) {
    if (Array.isArray(newPhotos)) {
      this.photos = this.photos.concat(newPhotos);
    }
  }

  initEvents() {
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

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'ArrowRight') {
        this.next();
      } else if (e.key === 'ArrowLeft') {
        this.prev();
      }
    });

    // Sync Escape exiting native fullscreen on desktop
    const handleFullscreenChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        this.didEnterFullscreen = true;
      } else if (
        this.isOpen &&
        this.didEnterFullscreen &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches
      ) {
        this.didEnterFullscreen = false;
        this.close();
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    // Orientation / resize refit + landscape fullscreen
    const handleOrientationOrResize = () => {
      if (!this.isOpen) return;
      this.refitToViewport();
      if (this.isLandscape()) {
        this.enterBrowserFullscreen();
      }
    };
    window.addEventListener('orientationchange', handleOrientationOrResize);
    window.addEventListener('resize', () => {
      if (this.isOpen) this.refitToViewport();
    });
    if (screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', handleOrientationOrResize);
    }

    // Double-tap / double-click zoom
    let lastTap = 0;
    this.stage?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const now = Date.now();
      if (now - lastTap < 300) {
        this.toggleDoubleZoom(e);
        lastTap = 0;
      } else {
        lastTap = now;
      }
    });

    this.initTouchGestures();
    this.initMousePan();
  }

  isLandscape() {
    return window.matchMedia('(orientation: landscape)').matches || window.innerWidth > window.innerHeight;
  }

  enterBrowserFullscreen() {
    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) return;

      const req = this.viewer.requestFullscreen || this.viewer.webkitRequestFullscreen;
      if (typeof req === 'function') {
        const res = req.call(this.viewer);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            this.didEnterFullscreen = true;
          }).catch(() => {});
        }
      }
    } catch (_) {
      // Fallback fixed overlay remains active
    }
  }

  exitBrowserFullscreen() {
    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fsEl) return;

      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof exit === 'function') {
        const res = exit.call(document);
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch (_) {
      // Ignore
    }
    this.didEnterFullscreen = false;
  }

  refitToViewport() {
    this.resetZoom();
    if (this.mainImage) {
      this.mainImage.style.width = '100vw';
      this.mainImage.style.height = '100dvh';
    }
  }

  initTouchGestures() {
    if (!this.stage) return;

    this.stage.addEventListener('touchstart', (e) => {
      if (!this.isOpen) return;

      if (e.touches.length === 2) {
        this.wasPinching = true;
        this.isPanning = false;
        this.initialPinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        this.imgContainer?.classList.add('no-transition');
      } else if (e.touches.length === 1) {
        this.wasPinching = false;
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;

        if (this.isZoomed) {
          this.startX = e.touches[0].clientX - this.panX;
          this.startY = e.touches[0].clientY - this.panY;
          this.isPanning = true;
          this.imgContainer?.classList.add('panning');
        }
      }
    }, { passive: true });

    this.stage.addEventListener('touchmove', (e) => {
      if (!this.isOpen) return;

      if (e.touches.length === 2) {
        e.preventDefault();
        const currentDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (this.initialPinchDistance > 0) {
          const factor = currentDistance / this.initialPinchDistance;
          this.setZoom(Math.max(1, Math.min(4, this.zoomLevel * factor)));
          this.initialPinchDistance = currentDistance;
        }
      } else if (e.touches.length === 1 && this.isZoomed && this.isPanning) {
        e.preventDefault();
        this.panX = e.touches[0].clientX - this.startX;
        this.panY = e.touches[0].clientY - this.startY;
        this.clampPan();
        this.applyTransform();
      }
    }, { passive: false });

    this.stage.addEventListener('touchend', (e) => {
      if (!this.isOpen) return;

      if (e.touches.length === 0) {
        this.isPanning = false;
        this.initialPinchDistance = 0;
        this.imgContainer?.classList.remove('panning', 'no-transition');

        if (!this.wasPinching && !this.isZoomed && e.changedTouches.length === 1) {
          const diffX = e.changedTouches[0].clientX - this.touchStartX;
          const diffY = e.changedTouches[0].clientY - this.touchStartY;

          if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
            if (diffX < 0) {
              this.next();
            } else {
              this.prev();
            }
          }
        }
        this.wasPinching = false;
      }
    }, { passive: true });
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
      this.clampPan();
      this.applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        this.imgContainer?.classList.remove('panning');
      }
    });
  }

  open(index) {
    if (!this.photos || this.photos.length === 0) return;

    this.currentIndex = Math.max(0, Math.min(index, this.photos.length - 1));
    const photo = this.photos[this.currentIndex];

    this.resetZoom();
    this.viewer.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.isOpen = true;

    this.mainImage.classList.remove(
      'is-switching-out',
      'is-switching-slide-next',
      'is-switching-slide-prev'
    );
    this.mainImage.src = photo.fullsizeUrl || photo.imageUrl;
    this.refitToViewport();
    this.preloadAdjacentPhotos();

    // Request browser fullscreen where supported; fixed overlay handles fallback
    this.enterBrowserFullscreen();
  }

  close() {
    this.resetZoom();
    this.viewer.classList.remove('active');
    document.body.style.overflow = '';
    this.isOpen = false;
    this.exitBrowserFullscreen();
  }

  preloadAdjacentPhotos() {
    if (this.photos.length <= 1) return;
    const nextIdx = (this.currentIndex + 1) % this.photos.length;
    const prevIdx = (this.currentIndex - 1 + this.photos.length) % this.photos.length;

    [this.photos[nextIdx], this.photos[prevIdx]].forEach((p) => {
      const url = p?.fullsizeUrl || p?.imageUrl;
      if (url && !this.imageCache.has(url)) {
        const img = new Image();
        img.src = url;
        this.imageCache.add(url);
      }
    });
  }

  next() {
    if (this.isAnimating || this.photos.length <= 1) return;
    const nextIdx = (this.currentIndex + 1) % this.photos.length;
    this.changePhoto(nextIdx, 'next');
  }

  prev() {
    if (this.isAnimating || this.photos.length <= 1) return;
    const prevIdx = (this.currentIndex - 1 + this.photos.length) % this.photos.length;
    this.changePhoto(prevIdx, 'prev');
  }

  changePhoto(targetIndex, direction) {
    this.resetZoom();
    this.isAnimating = true;

    const outClass = direction === 'next' ? 'is-switching-slide-next' : 'is-switching-slide-prev';
    this.mainImage.classList.add(outClass);

    setTimeout(() => {
      this.currentIndex = targetIndex;
      const newPhoto = this.photos[targetIndex];
      this.mainImage.src = newPhoto.fullsizeUrl || newPhoto.imageUrl;
      this.mainImage.classList.remove(outClass);
      this.preloadAdjacentPhotos();
      this.isAnimating = false;
    }, 160);
  }

  toggleDoubleZoom(e) {
    if (this.isZoomed) {
      this.resetZoom();
    } else {
      // Zoom centered cleanly, or slightly biased toward tap point
      this.setZoom(2.5);
      if (e && typeof e.clientX === 'number') {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        this.panX = (cx - e.clientX) * 0.65;
        this.panY = (cy - e.clientY) * 0.65;
        this.clampPan();
        this.applyTransform();
      }
    }
  }

  setZoom(level) {
    this.zoomLevel = level;
    this.isZoomed = level > 1.02;
    if (!this.isZoomed) {
      this.zoomLevel = 1;
      this.panX = 0;
      this.panY = 0;
    } else {
      this.clampPan();
    }
    this.imgContainer?.classList.toggle('zoomed', this.isZoomed);
    this.applyTransform();
  }

  clampPan() {
    const maxPanX = ((this.zoomLevel - 1) * window.innerWidth) / 2;
    const maxPanY = ((this.zoomLevel - 1) * window.innerHeight) / 2;
    this.panX = Math.max(-maxPanX, Math.min(maxPanX, this.panX));
    this.panY = Math.max(-maxPanY, Math.min(maxPanY, this.panY));
  }

  resetZoom() {
    this.zoomLevel = 1;
    this.isZoomed = false;
    this.panX = 0;
    this.panY = 0;
    this.imgContainer?.classList.remove('zoomed', 'panning', 'no-transition');
    this.applyTransform();
  }

  applyTransform() {
    if (!this.imgContainer) return;
    this.imgContainer.style.transform = `translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.zoomLevel})`;
  }
}

window.fullscreenViewer = new FullscreenViewer();
