/**
 * Admin Panel Client Scripts
 *
 * Upload flow (Vercel-compatible):
 *   1. Fetch a signed upload token from GET /admin/upload-signature
 *   2. POST each file directly to Cloudinary's upload API (no bytes through the server)
 *   3. For each successful Cloudinary upload, POST metadata to /admin/save-photo
 *
 * Also handles:
 *   - Drag-and-drop file selection
 *   - Per-file progress display ("Uploading 2 / 5")
 *   - Thumbnail preview before upload
 *   - Single-photo delete confirmation
 *   - Bulk photo selection and bulk delete
 */

document.addEventListener('DOMContentLoaded', () => {

  // ─── Upload Section ─────────────────────────────────────────────────────────

  const fileInput        = document.getElementById('photos-input');
  const previewContainer = document.getElementById('upload-preview-container');
  const uploadDropzone   = document.getElementById('upload-dropzone');
  const uploadBtn        = document.getElementById('admin-upload-btn');
  const selectedCountEl  = document.getElementById('selected-photos-count');
  const progressList     = document.getElementById('upload-progress-list');

  // If upload UI is not on the page (e.g. Cloudinary not configured), skip wiring
  if (fileInput && previewContainer) {

    // File selection via input
    fileInput.addEventListener('change', (e) => renderPreviews(e.target.files));

    // Drag and drop
    if (uploadDropzone) {
      ['dragenter', 'dragover'].forEach(evt => {
        uploadDropzone.addEventListener(evt, (e) => {
          e.preventDefault(); e.stopPropagation();
          uploadDropzone.classList.add('drag-over');
        });
      });
      ['dragleave', 'drop'].forEach(evt => {
        uploadDropzone.addEventListener(evt, (e) => {
          e.preventDefault(); e.stopPropagation();
          uploadDropzone.classList.remove('drag-over');
        });
      });
      uploadDropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
          fileInput.files = files;
          renderPreviews(files);
        }
      });
    }

    // Upload button
    if (uploadBtn) {
      uploadBtn.addEventListener('click', handleDirectUpload);
    }
  }

  /** Render thumbnail previews for selected files */
  function renderPreviews(files) {
    previewContainer.innerHTML = '';
    if (progressList) progressList.innerHTML = '';

    if (!files || files.length === 0) {
      if (selectedCountEl) selectedCountEl.textContent = '';
      return;
    }

    if (selectedCountEl) {
      selectedCountEl.textContent = `${files.length} photo(s) selected — ready to upload`;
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

  /**
   * Direct-to-Cloudinary upload flow:
   * 1. Validate inputs
   * 2. Fetch signed upload params from server
   * 3. Upload each file to Cloudinary with XMLHttpRequest (for progress events)
   * 4. Save each photo's metadata to the server via /admin/save-photo
   */
  async function handleDirectUpload() {
    const categoryEl = document.getElementById('upload-category');
    const titleEl    = document.getElementById('upload-title');
    const tagsEl     = document.getElementById('upload-tags');

    const category = categoryEl?.value?.trim();
    const title    = titleEl?.value?.trim() || '';
    const tags     = tagsEl?.value?.trim()  || '';

    if (!category) {
      alert('Please choose a category before uploading.');
      categoryEl?.focus();
      return;
    }

    const files = fileInput?.files;
    if (!files || files.length === 0) {
      alert('Please select at least one photo to upload.');
      return;
    }

    const totalFiles = files.length;

    // Disable button during upload
    uploadBtn.disabled = true;
    uploadBtn.innerHTML = `<span class="spinner"></span> Preparing upload…`;

    // Clear previous progress
    if (progressList) progressList.innerHTML = '';

    // 1. Fetch upload signature from the server
    let sigData;
    try {
      const sigRes = await fetch('/admin/upload-signature', {
        headers: { 'Accept': 'application/json' }
      });
      sigData = await sigRes.json();
      if (!sigData.success) throw new Error(sigData.message || 'Could not get upload signature.');
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
      resetUploadButton();
      return;
    }

    const { timestamp, signature, apiKey, cloudName, folder } = sigData;
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    let uploadedCount = 0;
    let savedCount    = 0;
    const errors      = [];

    // 2. Upload each file individually with progress tracking
    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];

      uploadBtn.innerHTML = `<span class="spinner"></span> Uploading ${i + 1} / ${totalFiles}…`;

      // Create a progress row
      const progressRow = createProgressRow(file.name, i);
      if (progressList) progressList.appendChild(progressRow);

      try {
        const cloudResult = await uploadToCloudinary(
          file, cloudinaryUrl, { timestamp, signature, apiKey, folder },
          (pct) => updateProgressBar(progressRow, pct)
        );

        uploadedCount++;
        markProgressDone(progressRow, '✓ Uploaded');

        // 3. Save metadata to our server
        const saveRes = await fetch('/admin/save-photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            imageUrl:          cloudResult.secure_url,
            cloudinaryPublicId: cloudResult.public_id,
            category,
            title: totalFiles > 1 && title ? `${title} (${i + 1})` : title || 'Floral Design',
            tags
          })
        });

        const saveData = await saveRes.json();
        if (!saveData.success) throw new Error(saveData.message || 'Failed to save metadata.');

        savedCount++;
        markProgressDone(progressRow, '✓ Saved');

      } catch (err) {
        errors.push(`${file.name}: ${err.message}`);
        markProgressError(progressRow, '✗ Failed');
      }
    }

    // Done — show result
    if (errors.length === 0) {
      window.location.href = `/admin?category=${encodeURIComponent(category)}&uploaded=${savedCount}`;
    } else {
      alert(
        `${savedCount} of ${totalFiles} photo(s) uploaded successfully.\n\nFailed:\n${errors.join('\n')}`
      );
      resetUploadButton();
    }
  }

  /**
   * Upload a single file to Cloudinary using XMLHttpRequest for progress events.
   * Returns the parsed Cloudinary JSON response.
   */
  function uploadToCloudinary(file, url, { timestamp, signature, apiKey, folder }, onProgress) {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file',      file);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('api_key',   apiKey);
      formData.append('folder',    folder);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      });

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText)); }
          catch { reject(new Error('Invalid Cloudinary response.')); }
        } else {
          let msg = `Cloudinary error ${xhr.status}`;
          try { const r = JSON.parse(xhr.responseText); msg = r.error?.message || msg; } catch {}
          reject(new Error(msg));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during upload.'));
      xhr.send(formData);
    });
  }

  // ─── Progress row helpers ───────────────────────────────────────────────────

  function createProgressRow(fileName, index) {
    const row = document.createElement('div');
    row.className = 'upload-progress-item';
    row.innerHTML = `
      <span class="upload-progress-label" title="${fileName}">${fileName}</span>
      <div class="upload-progress-bar-wrap">
        <div class="upload-progress-bar" id="pbar-${index}"></div>
      </div>
      <span class="upload-progress-status" id="pstatus-${index}">0%</span>`;
    return row;
  }

  function updateProgressBar(row, pct) {
    const bar    = row.querySelector('.upload-progress-bar');
    const status = row.querySelector('.upload-progress-status');
    if (bar)    bar.style.width = pct + '%';
    if (status) status.textContent = pct + '%';
  }

  function markProgressDone(row, text) {
    const bar    = row.querySelector('.upload-progress-bar');
    const status = row.querySelector('.upload-progress-status');
    if (bar)    bar.style.width = '100%';
    if (status) { status.textContent = text; status.className = 'upload-progress-status upload-status-done'; }
  }

  function markProgressError(row, text) {
    const status = row.querySelector('.upload-progress-status');
    if (status) { status.textContent = text; status.className = 'upload-progress-status upload-status-error'; }
  }

  function resetUploadButton() {
    if (!uploadBtn) return;
    uploadBtn.disabled  = false;
    uploadBtn.innerHTML = `
      <span>Upload Selected Photos</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="17 8 12 3 7 8"></polyline>
        <line x1="12" y1="3" x2="12" y2="15"></line>
      </svg>`;
  }

  // ─── Single-Delete Confirmation ─────────────────────────────────────────────

  document.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.delete-photo-btn');
    if (!deleteBtn) return;

    const photoTitle = deleteBtn.dataset.photoTitle || 'this floral photo';
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${photoTitle}"?\nThis will remove it from the catalog and cloud storage.`
    );
    if (!confirmed) e.preventDefault();
  });

  // ─── Bulk Selection & Bulk Delete ───────────────────────────────────────────

  const selectAllCb   = document.getElementById('select-all-photos');
  const countBadge    = document.getElementById('selected-count-badge');
  const bulkDeleteBtn = document.getElementById('bulk-delete-btn');
  const photoGrid     = document.getElementById('admin-photo-grid');

  if (!photoGrid || !selectAllCb || !bulkDeleteBtn) return;

  const allCardCheckboxes = () =>
    Array.from(photoGrid.querySelectorAll('.photo-select-cb'));

  function syncBulkUI() {
    const checked = allCardCheckboxes().filter(cb => cb.checked);
    const count   = checked.length;
    const total   = allCardCheckboxes().length;

    if (countBadge) {
      countBadge.textContent = count === 0
        ? '0 photos selected'
        : `${count} photo${count === 1 ? '' : 's'} selected`;
    }

    bulkDeleteBtn.disabled      = count === 0;
    bulkDeleteBtn.style.opacity = count === 0 ? '0.5' : '1';
    bulkDeleteBtn.style.cursor  = count === 0 ? 'not-allowed' : 'pointer';

    if (count === 0) {
      selectAllCb.checked = false; selectAllCb.indeterminate = false;
    } else if (count === total) {
      selectAllCb.checked = true;  selectAllCb.indeterminate = false;
    } else {
      selectAllCb.checked = false; selectAllCb.indeterminate = true;
    }
  }

  function syncCardHighlight(cb) {
    const card = cb.closest('.admin-photo-card');
    if (card) card.classList.toggle('is-selected', cb.checked);
  }

  selectAllCb.addEventListener('change', () => {
    allCardCheckboxes().forEach(cb => { cb.checked = selectAllCb.checked; syncCardHighlight(cb); });
    syncBulkUI();
  });

  photoGrid.addEventListener('change', (e) => {
    if (!e.target.matches('.photo-select-cb')) return;
    syncCardHighlight(e.target);
    syncBulkUI();
  });

  bulkDeleteBtn.addEventListener('click', async () => {
    const checkedBoxes = allCardCheckboxes().filter(cb => cb.checked);
    if (checkedBoxes.length === 0) return;

    const category = bulkDeleteBtn.dataset.category || '';
    const titles   = checkedBoxes.map(cb => cb.dataset.photoTitle || 'Untitled');
    const preview  = titles.slice(0, 5).map(t => `• ${t}`).join('\n');
    const more     = titles.length > 5 ? `\n…and ${titles.length - 5} more` : '';

    if (!window.confirm(
      `Permanently delete ${checkedBoxes.length} photo${checkedBoxes.length === 1 ? '' : 's'}?\n\n${preview}${more}\n\nThis cannot be undone.`
    )) return;

    bulkDeleteBtn.disabled      = true;
    bulkDeleteBtn.innerHTML     = '<span class="spinner"></span> Deleting…';
    bulkDeleteBtn.style.opacity = '0.65';

    const ids = checkedBoxes.map(cb => cb.dataset.photoId);

    try {
      const response = await fetch('/admin/delete-bulk', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body:    JSON.stringify({ ids, returnCategory: category })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        checkedBoxes.forEach(cb => cb.closest('.admin-photo-card')?.remove());

        selectAllCb.checked = false; selectAllCb.indeterminate = false;
        if (countBadge) countBadge.textContent = '0 photos selected';
        bulkDeleteBtn.disabled      = true;
        bulkDeleteBtn.style.opacity = '0.5';
        resetBulkBtn();

        showInlineNotice(`✅ ${data.deletedCount} photo${data.deletedCount === 1 ? '' : 's'} deleted successfully.`, 'success');

        if (allCardCheckboxes().length === 0) {
          photoGrid.insertAdjacentHTML('afterend', `
            <div style="text-align:center;padding:3.5rem 1rem;color:var(--text-muted);background:#f8fafc;border-radius:12px;border:1px dashed var(--border-subtle);">
              <p>No photos in this category yet. Use the upload box above to add photos!</p>
            </div>`);
          photoGrid.remove();
        }

        setTimeout(() => {
          window.location.href = `/admin?category=${encodeURIComponent(category)}&deleted=${data.deletedCount}`;
        }, 1200);
      } else {
        showInlineNotice(`⚠️ ${data.message || 'Deletion failed. Please try again.'}`, 'error');
        resetBulkBtn();
      }
    } catch (err) {
      showInlineNotice('⚠️ Network error. Please check your connection and try again.', 'error');
      resetBulkBtn();
    }
  });

  function resetBulkBtn() {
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

  function showInlineNotice(message, type) {
    const existing = document.getElementById('bulk-notice');
    if (existing) existing.remove();

    const notice = document.createElement('div');
    notice.id = 'bulk-notice';
    const ok = type === 'success';
    notice.style.cssText = `
      padding:0.85rem 1.1rem; border-radius:10px; margin-bottom:1rem;
      display:flex; align-items:center; gap:0.6rem; font-size:0.9rem; font-weight:500;
      ${ok
        ? 'background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;'
        : 'background:#fef2f2;border:1px solid #fecaca;color:#991b1b;'}`;
    notice.textContent = message;

    const toolbar = document.getElementById('bulk-toolbar');
    if (toolbar) toolbar.insertAdjacentElement('afterend', notice);
    else if (photoGrid) photoGrid.insertAdjacentElement('beforebegin', notice);

    setTimeout(() => notice.remove(), 4000);
  }

});
