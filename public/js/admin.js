/**
 * Admin Panel Client Scripts
 * Handles multiple photo selection previews, drag-and-drop file upload,
 * upload progress indicator, safe single-delete confirmation,
 * and bulk photo selection + bulk deletion.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ─── Upload Section ────────────────────────────────────────────────────────

  const uploadForm       = document.getElementById('admin-upload-form');
  const fileInput        = document.getElementById('photos-input');
  const previewContainer = document.getElementById('upload-preview-container');
  const uploadDropzone   = document.getElementById('upload-dropzone');
  const uploadBtn        = document.getElementById('admin-upload-btn');
  const selectedCountEl  = document.getElementById('selected-photos-count');

  // Multi-File Preview
  if (fileInput && previewContainer) {
    fileInput.addEventListener('change', (e) => {
      renderPreviews(e.target.files);
    });
  }

  // Drag and drop support
  if (uploadDropzone && fileInput) {
    ['dragenter', 'dragover'].forEach(eventName => {
      uploadDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadDropzone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      uploadDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadDropzone.classList.remove('drag-over');
      });
    });

    uploadDropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files && files.length > 0) {
        fileInput.files = files;
        renderPreviews(files);
      }
    });
  }

  function renderPreviews(files) {
    previewContainer.innerHTML = '';
    if (!files || files.length === 0) {
      if (selectedCountEl) selectedCountEl.textContent = '0 photos selected';
      return;
    }

    if (selectedCountEl) {
      selectedCountEl.textContent = `${files.length} photo(s) selected ready to upload`;
    }

    const fragment = document.createDocumentFragment();
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;

      const item = document.createElement('div');
      item.className = 'admin-preview-item';

      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);
      img.onload = () => URL.revokeObjectURL(img.src);

      const label = document.createElement('span');
      label.className = 'preview-file-name';
      label.textContent = file.name;

      item.appendChild(img);
      item.appendChild(label);
      fragment.appendChild(item);
    });

    previewContainer.appendChild(fragment);
  }

  // Form submit state (upload)
  if (uploadForm && uploadBtn) {
    uploadForm.addEventListener('submit', () => {
      const fileCount = fileInput?.files?.length || 0;
      uploadBtn.disabled = true;
      uploadBtn.innerHTML = `
        <span class="spinner"></span> 
        Uploading ${fileCount} photo(s)... Please wait
      `;
    });
  }

  // ─── Single-Delete Confirmation ────────────────────────────────────────────

  document.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.delete-photo-btn');
    if (!deleteBtn) return;

    const photoTitle = deleteBtn.dataset.photoTitle || 'this floral photo';
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${photoTitle}"?\nThis will remove it from the catalog and cloud storage.`
    );

    if (!confirmed) {
      e.preventDefault();
    }
  });

  // ─── Bulk Selection & Bulk Delete ─────────────────────────────────────────

  const selectAllCb     = document.getElementById('select-all-photos');
  const countBadge      = document.getElementById('selected-count-badge');
  const bulkDeleteBtn   = document.getElementById('bulk-delete-btn');
  const photoGrid       = document.getElementById('admin-photo-grid');

  // Nothing to wire up if the grid or toolbar isn't on this page
  if (!photoGrid || !selectAllCb || !bulkDeleteBtn) return;

  const allCardCheckboxes = () =>
    Array.from(photoGrid.querySelectorAll('.photo-select-cb'));

  /** Refresh the count badge and bulk-delete button state */
  function syncBulkUI() {
    const checked = allCardCheckboxes().filter(cb => cb.checked);
    const count   = checked.length;

    countBadge.textContent = count === 0
      ? '0 photos selected'
      : `${count} photo${count === 1 ? '' : 's'} selected`;

    bulkDeleteBtn.disabled = count === 0;
    bulkDeleteBtn.style.opacity = count === 0 ? '0.5' : '1';
    bulkDeleteBtn.style.cursor  = count === 0 ? 'not-allowed' : 'pointer';

    // Keep "Select All" checkbox in sync (indeterminate if some but not all)
    const total = allCardCheckboxes().length;
    if (count === 0) {
      selectAllCb.checked       = false;
      selectAllCb.indeterminate = false;
    } else if (count === total) {
      selectAllCb.checked       = true;
      selectAllCb.indeterminate = false;
    } else {
      selectAllCb.checked       = false;
      selectAllCb.indeterminate = true;
    }
  }

  /** Toggle card highlight when a per-card checkbox changes */
  function syncCardHighlight(cb) {
    const card = cb.closest('.admin-photo-card');
    if (card) {
      card.classList.toggle('is-selected', cb.checked);
    }
  }

  // Select-All checkbox
  selectAllCb.addEventListener('change', () => {
    allCardCheckboxes().forEach(cb => {
      cb.checked = selectAllCb.checked;
      syncCardHighlight(cb);
    });
    syncBulkUI();
  });

  // Per-card checkboxes (event delegation on the grid)
  photoGrid.addEventListener('change', (e) => {
    if (!e.target.matches('.photo-select-cb')) return;
    syncCardHighlight(e.target);
    syncBulkUI();
  });

  // Bulk Delete button
  bulkDeleteBtn.addEventListener('click', async () => {
    const checkedBoxes = allCardCheckboxes().filter(cb => cb.checked);
    if (checkedBoxes.length === 0) return;

    const category = bulkDeleteBtn.dataset.category || '';

    // Collect titles for the confirmation message (show up to 5)
    const titles = checkedBoxes.map(cb => cb.dataset.photoTitle || 'Untitled');
    const preview = titles.slice(0, 5).map(t => `• ${t}`).join('\n');
    const more    = titles.length > 5 ? `\n…and ${titles.length - 5} more` : '';

    const confirmed = window.confirm(
      `Permanently delete ${checkedBoxes.length} photo${checkedBoxes.length === 1 ? '' : 's'}?\n\n${preview}${more}\n\nThis cannot be undone.`
    );
    if (!confirmed) return;

    // Disable the button while working
    bulkDeleteBtn.disabled   = true;
    bulkDeleteBtn.innerHTML  = '<span class="spinner"></span> Deleting…';
    bulkDeleteBtn.style.opacity = '0.65';

    const ids = checkedBoxes.map(cb => cb.dataset.photoId);

    try {
      const response = await fetch('/admin/delete-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ ids, returnCategory: category })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Remove deleted cards from the DOM immediately (no full page reload needed)
        checkedBoxes.forEach(cb => {
          const card = cb.closest('.admin-photo-card');
          if (card) card.remove();
        });

        // Reset Select-All state
        selectAllCb.checked       = false;
        selectAllCb.indeterminate = false;

        // Update count badge
        const remaining = allCardCheckboxes().length;
        countBadge.textContent = '0 photos selected';

        bulkDeleteBtn.disabled  = true;
        bulkDeleteBtn.style.opacity = '0.5';
        bulkDeleteBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
          Delete Selected`;

        // Show inline success notice then reload the category to get fresh counts
        showInlineNotice(
          `✅ ${data.deletedCount} photo${data.deletedCount === 1 ? '' : 's'} deleted successfully.`,
          'success'
        );

        // If the grid is now empty, show the empty-state message
        if (remaining === 0) {
          photoGrid.innerHTML = '';
          photoGrid.insertAdjacentHTML('afterend', `
            <div style="text-align:center;padding:3.5rem 1rem;color:var(--text-muted);background:#f8fafc;border-radius:12px;border:1px dashed var(--border-subtle);">
              <p>No photos in this category yet. Use the upload box above to add photos!</p>
            </div>`);
          photoGrid.remove();
        }

        // Reload after a short delay so category pill counts refresh
        setTimeout(() => {
          window.location.href = `/admin?category=${encodeURIComponent(category)}&deleted=${data.deletedCount}`;
        }, 1200);

      } else {
        showInlineNotice(
          `⚠️ ${data.message || 'Deletion failed. Please try again.'}`,
          'error'
        );
        resetBulkDeleteButton();
      }
    } catch (err) {
      console.error('Bulk delete request failed:', err);
      showInlineNotice('⚠️ Network error. Please check your connection and try again.', 'error');
      resetBulkDeleteButton();
    }
  });

  function resetBulkDeleteButton() {
    const count = allCardCheckboxes().filter(cb => cb.checked).length;
    bulkDeleteBtn.disabled      = count === 0;
    bulkDeleteBtn.style.opacity = count === 0 ? '0.5' : '1';
    bulkDeleteBtn.innerHTML     = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
      Delete Selected`;
  }

  /** Show a temporary inline notice above the photo grid */
  function showInlineNotice(message, type) {
    const existing = document.getElementById('bulk-notice');
    if (existing) existing.remove();

    const notice = document.createElement('div');
    notice.id = 'bulk-notice';
    const isSuccess = type === 'success';
    notice.style.cssText = `
      padding: 0.85rem 1.1rem;
      border-radius: 10px;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.9rem;
      font-weight: 500;
      ${isSuccess
        ? 'background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;'
        : 'background:#fef2f2;border:1px solid #fecaca;color:#991b1b;'}
    `;
    notice.textContent = message;

    const toolbar = document.getElementById('bulk-toolbar');
    if (toolbar) {
      toolbar.insertAdjacentElement('afterend', notice);
    } else if (photoGrid) {
      photoGrid.insertAdjacentElement('beforebegin', notice);
    }

    // Auto-dismiss after 4 seconds
    setTimeout(() => notice.remove(), 4000);
  }
});
