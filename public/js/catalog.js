/**
 * Catalog Page Interactions & Lightweight 3D Effects
 * Handles AJAX 'Load More', dynamic searching/filtering,
 * grid event delegation for the fullscreen viewer, QR Code modal,
 * and tasteful 3D interactive card tilt.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle is handled globally in footer.ejs

  // 2. QR Code Modal (uses .open class matching style.css)
  const qrTriggers = document.querySelectorAll('.open-qr-modal');
  const qrModal = document.getElementById('qr-share-modal');
  const qrClose = document.getElementById('qr-modal-close');

  if (qrTriggers.length > 0 && qrModal) {
    qrTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        qrModal.classList.add('open');
      });
    });

    qrClose?.addEventListener('click', () => {
      qrModal.classList.remove('open');
    });

    qrModal.addEventListener('click', (e) => {
      if (e.target === qrModal) {
        qrModal.classList.remove('open');
      }
    });
  }

  // 3. Tasteful Lightweight 3D Tilt on Category Cards (hover-capable devices only)
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsHover && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
      let isHovered = false;

      card.addEventListener('mouseenter', () => {
        isHovered = true;
      });

      card.addEventListener('mousemove', (e) => {
        if (!isHovered) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Subtle 3D tilt angles (max ~6 degrees)
        const rotateX = ((centerY - y) / centerY) * 6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) translateY(-8px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        isHovered = false;
        card.style.transform = 'perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  // 4. Category Gallery Setup
  const galleryGrid = document.getElementById('photo-gallery-grid');
  if (!galleryGrid) return;

  const categorySlug = galleryGrid.dataset.categorySlug;
  const loadMoreBtn = document.getElementById('load-more-btn');
  const searchInput = document.getElementById('gallery-search-input');
  const sortSelect = document.getElementById('gallery-sort-select');

  // Parse initial photos embedded in the page
  let photos = [];
  const photosDataEl = document.getElementById('initial-photos-data');
  if (photosDataEl) {
    try {
      photos = JSON.parse(photosDataEl.textContent);
    } catch (e) {
      console.error('Failed to parse initial photos data:', e);
    }
  }

  // Initialize viewer with photos
  if (window.fullscreenViewer) {
    window.fullscreenViewer.setPhotos(photos);
  }

  // Grid click & keyboard delegation: open fullscreen viewer
  galleryGrid.addEventListener('click', (e) => {
    const item = e.target.closest('.photo-item');
    if (!item) return;

    const photoIndex = parseInt(item.dataset.index, 10);
    if (!isNaN(photoIndex) && window.fullscreenViewer) {
      window.fullscreenViewer.open(photoIndex);
    }
  });

  galleryGrid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target.closest('.photo-item');
    if (!item) return;
    e.preventDefault();
    const photoIndex = parseInt(item.dataset.index, 10);
    if (!isNaN(photoIndex) && window.fullscreenViewer) {
      window.fullscreenViewer.open(photoIndex);
    }
  });

  // State for pagination
  let currentPage = parseInt(galleryGrid.dataset.currentPage || '1', 10);
  let totalPages = parseInt(galleryGrid.dataset.totalPages || '1', 10);
  let isLoading = false;

  // AJAX Load More
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', async () => {
      if (isLoading || currentPage >= totalPages) return;

      isLoading = true;
      const originalText = loadMoreBtn.innerHTML;
      loadMoreBtn.innerHTML = '<span class="spinner"></span> Loading photos...';
      loadMoreBtn.disabled = true;

      const nextPage = currentPage + 1;
      const search = searchInput ? encodeURIComponent(searchInput.value.trim()) : '';
      const sort = sortSelect ? encodeURIComponent(sortSelect.value) : 'newest';

      const url = `/api/category/${categorySlug}/photos?page=${nextPage}&q=${search}&sort=${sort}`;

      try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.success && data.photos.length > 0) {
          const startIndex = photos.length;

          // Append to photos array and viewer
          photos = photos.concat(data.photos);
          if (window.fullscreenViewer) {
            window.fullscreenViewer.setPhotos(photos);
          }

          // Render new photo cards
          const fragment = document.createDocumentFragment();

          data.photos.forEach((photo, idx) => {
            const globalIndex = startIndex + idx;
            const item = document.createElement('div');
            item.className = 'photo-item photo-item-fade';
            item.dataset.index = globalIndex;
            item.dataset.id = photo.id;
            item.tabIndex = 0;
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `View photo ${photo.title || 'Floral Work'}`);

            item.innerHTML = `
              <img 
                src="${photo.thumbnailUrl}" 
                alt="${photo.title || 'Floral Work'}" 
                loading="lazy"
                width="400"
                height="400"
              />
              <div class="photo-item-overlay">
                <span class="photo-item-title">${photo.title || 'Floral Work'}</span>
                <span class="photo-tap-hint">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                  Tap to expand
                </span>
              </div>
            `;

            fragment.appendChild(item);
          });

          galleryGrid.appendChild(fragment);
          currentPage = data.currentPage;
          totalPages = data.totalPages;

          // Hide button if no more pages
          if (!data.hasMore || currentPage >= totalPages) {
            loadMoreBtn.parentElement.style.display = 'none';
          }
        } else {
          loadMoreBtn.parentElement.style.display = 'none';
        }
      } catch (err) {
        console.error('Error loading more photos:', err);
        alert('Could not load more photos. Please try again.');
      } finally {
        isLoading = false;
        loadMoreBtn.innerHTML = originalText;
        loadMoreBtn.disabled = false;
      }
    });
  }

  // Instant Search with Debounce
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const query = searchInput.value.trim().toLowerCase();
        const sort = sortSelect ? sortSelect.value : 'newest';
        window.location.href = `/category/${categorySlug}?q=${encodeURIComponent(query)}&sort=${sort}`;
      }, 500);
    });
  }

  // Sort Selector Change
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const sort = sortSelect.value;
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      window.location.href = `/category/${categorySlug}?sort=${sort}&q=${encodeURIComponent(query)}`;
    });
  }
});
