/**
 * Admin Panel Client Scripts
 *
 * Upload flow (Vercel-compatible):
 *   1. Fetch a signed upload token from GET /admin/upload-signature
 *   2. POST each file directly to Cloudinary's upload API (no bytes through the server)
 *   3. For each successful Cloudinary upload, POST metadata to /admin/save-photo
 *
 * Also handles:
 *   - Drag-and-drop file selection & previews
 *   - Per-file progress display ("Uploading 2 / 5")
 *   - Bulk photo selection (checkbox + card tap + Select All) and bulk delete
 */

document.addEventListener('DOMContentLoaded', () => {

  // ─── Upload Section ─────────────────────────────────────────────────────────

  const fileInput        = document.getElementById('photos-input');
  const previewContainer = document.getElementById('upload-preview-container');
  const uploadDropzone   = document.getElementById('upload-dropzone');
  const uploadBtn        = document.getElementById('admin-upload-btn');
  const selectedCountEl  = document.getElementById('selected-photos-count');
  const progressList     = document.getElementById('upload-progress-list');

  if (fileInput && previewContainer) {
    fileInput.addEventListener('change', (e) => renderPreviews(e.target.files));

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

    if (uploadBtn) {
      uploadBtn.addEventListener('click', handleDirectUpload);
    }
  }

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

    uploadBtn.disabled = true;
    uploadBtn.innerHTML = `<span class="spinner"></span> Preparing upload…`;

    if (progressList) progressList.innerHTML = '';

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

    let savedCount = 0;
    const errors = [];

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];
      uploadBtn.innerHTML = `<span class="spinner"></span> Uploading ${i + 1} / ${totalFiles}…`;

      const progressRow = createProgressRow(file.name, i);
      if (progressList) progressList.appendChild(progressRow);

      try {
        const cloudResult = await uploadToCloudinary(
          file, cloudinaryUrl, { timestamp, signature, apiKey, folder },
          (pct) => updateProgressBar(progressRow, pct)
        );

        markProgressDone(progressRow, '✓ Uploaded');

        const saveRes = await fetch('/admin/save-photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            imageUrl:           cloudResult.secure_url,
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

    if (errors.length === 0) {
      window.location.href = `/admin?category=${encodeURIComponent(category)}&uploaded=${savedCount}`;
    } else {
      alert(
        `${savedCount} of ${totalFiles} photo(s) uploaded successfully.\n\nFailed:\n${errors.join('\n')}`
      );
      resetUploadButton();
    }
  }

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

  function createProgressRow(fileName, index) {
    const row = document.createElement('div');
    row.className = 'upload-progress-item';
    const label = document.createElement('span');
    label.className = 'upload-progress-label';
    label.title = fileName;
    label.textContent = fileName;

    const wrap = document.createElement('div');
    wrap.className = 'upload-progress-bar-wrap';
    const bar = document.createElement('div');
    bar.className = 'upload-progress-bar';
    bar.id = `pbar-${index}`;
    wrap.appendChild(bar);

    const status = document.createElement('span');
    status.className = 'upload-progress-status';
    status.id = `pstatus-${index}`;
    status.textContent = '0%';

    row.appendChild(label);
    row.appendChild(wrap);
    row.appendChild(status);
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
      countBadge.textContent = `${count} selected`;
    }

    bulkDeleteBtn.disabled = count === 0;
    resetBulkBtnLabel(count);

    if (count === 0) {
      selectAllCb.checked = false;
      selectAllCb.indeterminate = false;
    } else if (count === total) {
      selectAllCb.checked = true;
      selectAllCb.indeterminate = false;
    } else {
      selectAllCb.checked = false;
      selectAllCb.indeterminate = true;
    }
  }

  function syncCardHighlight(cb) {
    const card = cb.closest('.admin-photo-card');
    if (card) card.classList.toggle('is-selected', cb.checked);
  }

  // Select All toggle
  selectAllCb.addEventListener('change', () => {
    allCardCheckboxes().forEach(cb => {
      cb.checked = selectAllCb.checked;
      syncCardHighlight(cb);
    });
    syncBulkUI();
  });

  // Checkbox change
  photoGrid.addEventListener('change', (e) => {
    if (!e.target.matches('.photo-select-cb')) return;
    syncCardHighlight(e.target);
    syncBulkUI();
  });

  // Tap anywhere on card to toggle selection (mobile-friendly)
  photoGrid.addEventListener('click', (e) => {
    if (e.target.closest('.photo-checkbox-label')) return;
    const card = e.target.closest('.admin-photo-card');
    if (!card) return;
    const cb = card.querySelector('.photo-select-cb');
    if (!cb) return;
    cb.checked = !cb.checked;
    syncCardHighlight(cb);
    syncBulkUI();
  });

  // Bulk Delete click
  bulkDeleteBtn.addEventListener('click', async () => {
    const checkedBoxes = allCardCheckboxes().filter(cb => cb.checked);
    const deleteCount = checkedBoxes.length;
    if (deleteCount === 0) return;

    const category = bulkDeleteBtn.dataset.category || '';

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${deleteCount} selected photo${deleteCount === 1 ? '' : 's'}?\n\nThis will delete them from Cloudinary and MongoDB. This cannot be undone.`
    );
    if (!confirmed) return;

    bulkDeleteBtn.disabled = true;
    bulkDeleteBtn.innerHTML = `<span class="spinner"></span> Deleting ${deleteCount}…`;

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

        selectAllCb.checked = false;
        selectAllCb.indeterminate = false;
        if (countBadge) countBadge.textContent = '0 selected';
        bulkDeleteBtn.disabled = true;
        resetBulkBtnLabel(0);

        showInlineNotice(
          `✅ Successfully deleted ${data.deletedCount} photo${data.deletedCount === 1 ? '' : 's'} from Cloudinary and MongoDB.`,
          'success'
        );

        if (allCardCheckboxes().length === 0) {
          photoGrid.insertAdjacentHTML('afterend', `
            <div style="text-align:center;padding:3rem 1rem;color:var(--text-muted);background:#f8fafc;border-radius:12px;border:1px dashed var(--border-subtle);font-size:1rem;">
              <p>No photos in this category yet. Use the upload box above to add photos!</p>
            </div>`);
          photoGrid.remove();
        }

        setTimeout(() => {
          window.location.href = `/admin?category=${encodeURIComponent(category)}&deleted=${data.deletedCount}`;
        }, 1200);
      } else {
        showInlineNotice(`⚠️ ${data.message || 'Deletion failed. Please try again.'}`, 'error');
        syncBulkUI();
      }
    } catch (err) {
      showInlineNotice('⚠️ Network error. Please check your connection and try again.', 'error');
      syncBulkUI();
    }
  });

  function resetBulkBtnLabel(count) {
    const label = count > 0 ? `Delete Selected (${count})` : 'Delete Selected';
    bulkDeleteBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
      <span>${label}</span>`;
  }

  function showInlineNotice(message, type) {
    const existing = document.getElementById('bulk-notice');
    if (existing) existing.remove();

    const notice = document.createElement('div');
    notice.id = 'bulk-notice';
    const ok = type === 'success';
    notice.style.cssText = `
      padding:0.9rem 1.1rem; border-radius:10px; margin-bottom:1rem;
      display:flex; align-items:center; gap:0.6rem; font-size:0.95rem; font-weight:500;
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
