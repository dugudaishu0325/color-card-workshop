// ===== Color Card Workshop - Modals Module =====
// Contains: Ref Detail Modal, Folder Picker Modal, Save Image Modal

(function() {
  'use strict';

  // ===== STATE =====
  let editingRefId = null;

  // ===== GET STATE =====
  const getState = () => window.AppData.getState();
  const { saveState } = window.AppData;

  // ===== REF DETAIL MODAL =====

  function openRefDetailModal(imgId) {
    const state = getState();
    const img = state.refImages.find(i => i.id === imgId);
    if (!img) return;
    editingRefId = imgId;

    if (!img.meta) {
      img.meta = { title: '', author: '', date: '', description: '' };
    }
    if (!img.meta.title && img.name) {
      img.meta.title = img.name;
    }
    document.getElementById('refMetaTitle').value = img.meta.title || '';
    document.getElementById('refMetaAuthor').value = img.meta.author || '';
    document.getElementById('refMetaDate').value = img.meta.date || '';
    document.getElementById('refMetaDesc').value = img.meta.description || '';

    // Render large preview. Library owns only sample/user images; ref-*
    // system images never reach this modal.
    const preview = document.getElementById('refDetailPreview');
    preview.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 320;
    preview.appendChild(canvas);

    const appliedPalette = img.appliedPalette
      ? state.palettes.find(p => p.id === img.appliedPalette)
      : null;
    const colors = appliedPalette ? appliedPalette.colors : null;

    if (window.AppLibrary.renderRefImageCanvas) {
      window.AppLibrary.renderRefImageCanvas(img, preview);
    } else if (img.data) {
      const tmpImg = new Image();
      tmpImg.onload = () => {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 320, 320);
        ctx.drawImage(tmpImg, 0, 0, 320, 320);
        if (colors) window.AppLibrary.applyPaletteToCanvas(canvas, colors);
      };
      tmpImg.src = img.data;
    }

    document.getElementById('refDetailModal').classList.add('open');

    const resetBtn = document.getElementById('ddResetRef');
    if (resetBtn) {
      const isClean = !img.appliedPalette;
      resetBtn.disabled = isClean;
      resetBtn.classList.toggle('disabled', isClean);
    }
  }

  function saveRefDetail() {
    const state = getState();
    const img = state.refImages.find(i => i.id === editingRefId);
    if (!img) return;
    if (!img.meta) img.meta = {};
    img.meta.title = document.getElementById('refMetaTitle').value.trim();
    img.meta.author = document.getElementById('refMetaAuthor').value.trim();
    img.meta.date = document.getElementById('refMetaDate').value.trim();
    img.meta.description = document.getElementById('refMetaDesc').value.trim();
    saveState();
    closeRefDetailModal();
  }

  function closeRefDetailModal() {
    document.getElementById('refDetailModal').classList.remove('open');
    editingRefId = null;
  }

  function toggleRefDetailSettingsMenu() {
    const menu = document.getElementById('refDetailSettingsMenu');
    menu.classList.toggle('hidden');
    if (!menu.classList.contains('hidden')) {
      const btn = document.getElementById('btnRefDetailSettings');
      const rect = btn.getBoundingClientRect();
      const menuWidth = menu.offsetWidth;
      const menuHeight = menu.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const spaceBelow = vh - rect.bottom;
      if (spaceBelow >= menuHeight || spaceBelow >= rect.top) {
        menu.style.top = (rect.bottom + 12) + 'px';
      } else {
        menu.style.top = (rect.top - menuHeight - 12) + 'px';
      }
      let left = rect.left;
      if (left + menuWidth > vw - 16) left = vw - menuWidth - 16;
      if (left < 16) left = 16;
      menu.style.left = left + 'px';
    }
  }

  function closeRefDetailSettingsMenu() {
    document.getElementById('refDetailSettingsMenu').classList.add('hidden');
  }

  function resetRefImage() {
    const state = getState();
    const img = state.refImages.find(i => i.id === editingRefId);
    if (!img || !img.appliedPalette) return;
    if (!confirm('reset this image to its original colors?')) return;

    img.appliedPalette = null;
    saveState();

    const preview = document.getElementById('refDetailPreview');
    preview.innerHTML = '';
    if (window.AppLibrary.renderRefImageCanvas) {
      window.AppLibrary.renderRefImageCanvas(img, preview);
    }
    window.AppLibrary.renderRefImages();

    const resetBtn = document.getElementById('ddResetRef');
    if (resetBtn) {
      resetBtn.disabled = true;
      resetBtn.classList.add('disabled');
    }
    closeRefDetailSettingsMenu();
  }

  function duplicateRefImage() {
    const state = getState();
    const img = state.refImages.find(i => i.id === editingRefId);
    if (!img) return;

    const originalFolder = state.refFolders.find(f => f.imageIds.includes(img.id));
    const targetFolderId = originalFolder ? originalFolder.id : null;

    window.AppLibrary.deepCopyRefImage(img, targetFolderId);

    saveState();
    closeRefDetailModal();
    window.AppLibrary.renderRefImages();
    window.AppLibrary.renderRefFolderTabs();
  }

  function deleteRefImage() {
    const state = getState();
    const img = state.refImages.find(i => i.id === editingRefId);
    if (!img) return;

    if (!confirm('delete "' + (img.name || 'this image') + '"?')) return;

    const currentFolder = state.refFolders.find(f => f.imageIds.includes(img.id));

    // Sample 图片：如果 data 为 null，生成 canvas 快照
    let snapshotData = img.data;
    let snapshotThumbData = img.thumbData || img.data;
    if (!snapshotData && window.AppLibrary && window.AppLibrary.SAMPLE_RENDERERS) {
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = 240;
      tmpCanvas.height = 240;
      if (window.AppLibrary.SAMPLE_RENDERERS[img.id]) {
        window.AppLibrary.SAMPLE_RENDERERS[img.id](tmpCanvas, null);
        snapshotData = tmpCanvas.toDataURL('image/png');
        snapshotThumbData = snapshotData;
      }
    }

    // System Renderer 图片：如果 data 为 null，用 drawToCanvas 生成快照
    if (!snapshotData && img.systemRenderer && window.AppSystem && window.AppSystem.drawToCanvas) {
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = 240;
      tmpCanvas.height = 240;
      window.AppSystem.drawToCanvas(img.systemRenderer, tmpCanvas, null);
      snapshotData = tmpCanvas.toDataURL('image/png');
      snapshotThumbData = snapshotData;
    }

    state.recycleBin.push({
      type: 'image',
      id: img.id,
      name: img.name,
      folderId: currentFolder ? currentFolder.id : null,
      folderName: currentFolder ? currentFolder.name : 'Unknown',
      thumbData: snapshotThumbData,
      data: snapshotData,
      baseData: snapshotData,
      // Preserve user's modifications
      appliedPalette: img.appliedPalette || null,
      meta: img.meta || { title: '', author: '', date: '', description: '' },
      deletedAt: Date.now()
    });

    state.refFolders.forEach(f => {
      f.imageIds = f.imageIds.filter(id => id !== img.id);
    });

    state.selectedRefImages = state.selectedRefImages.filter(id => id !== img.id);
    saveState();
    closeRefDetailModal();
    window.AppLibrary.renderRefFolderTabs();
    window.AppLibrary.renderRefImages();
    window.AppLibrary.updateRecycleBadge();
  }

  // ===== FOLDER PICKER =====

  function openFolderPicker() {
    renderFolderPickerList();
    document.getElementById('folderPickerModal').classList.add('open');
  }

  function closeFolderPicker() {
    document.getElementById('folderPickerModal').classList.remove('open');
  }

  function renderFolderPickerList() {
    const state = getState();
    const container = document.getElementById('folderPickerList');
    if (!container) return;
    container.innerHTML = '';

    state.refFolders.forEach(folder => {
      const item = document.createElement('div');
      item.className = 'folder-picker-item';
      item.dataset.id = folder.id;

      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('width', '16');
      icon.setAttribute('height', '16');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'none');
      icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '1.5');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z');
      icon.appendChild(path);

      item.appendChild(icon);
      item.appendChild(document.createTextNode(folder.name));
      container.appendChild(item);
    });

    container.querySelectorAll('.folder-picker-item').forEach(item => {
      item.addEventListener('click', () => {
        const targetFolderId = item.dataset.id;
        moveRefImageToFolder(editingRefId, targetFolderId);
        closeFolderPicker();
        closeRefDetailModal();
      });
    });
  }

  function moveRefImageToFolder(imgId, targetFolderId) {
    const state = getState();
    state.refFolders.forEach(f => {
      f.imageIds = f.imageIds.filter(id => id !== imgId);
    });
    const folder = state.refFolders.find(f => f.id === targetFolderId);
    if (folder) {
      folder.imageIds.push(imgId);
      state.currentRefFolder = targetFolderId;
    }
    saveState();
    window.AppLibrary.renderRefFolderTabs();
    window.AppLibrary.renderRefImages();
  }

  // ===== EXPORT REF IMAGE AS BOOKMARK =====

  async function exportRefImage() {
    // Wait for custom fonts to be fully loaded before starting
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
      // Explicitly ensure JyunsaiKaai is loaded for the body (description) text
      try {
        await document.fonts.load(`46px "JyunsaiKaai"`);
      } catch (e) { /* fallback handled by font stack */ }
    }

    const state = getState();
    const img = state.refImages.find(i => i.id === editingRefId);
    if (!img) return;

    // Get applied palette for color effect
    const appliedPalette = img.appliedPalette
      ? state.palettes.find(p => p.id === img.appliedPalette)
      : null;
    const paletteColors = appliedPalette ? appliedPalette.colors : null;

    // Auto-save any pending modal edits before exporting so that the
    // exported image always reflects the values currently in the form
    // (avoids the "I filled it in but it didn't appear" the user closes the modal without pressing the save button).
    const titleInput = document.getElementById('refMetaTitle');
    if (titleInput) {
      if (!img.meta) img.meta = { title: '', author: '', date: '', description: '' };
      img.meta.title = titleInput.value.trim();
      img.meta.author = document.getElementById('refMetaAuthor').value.trim();
      img.meta.date = document.getElementById('refMetaDate').value.trim();
      img.meta.description = document.getElementById('refMetaDesc').value.trim();
      saveState();
    }

    const W = 1181, H = 1748;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const cx = W / 2;

    const title = img.meta && img.meta.title ? img.meta.title.trim() : '';
    const author = img.meta && img.meta.author ? img.meta.author.trim() : '';
    const date = img.meta && img.meta.date ? img.meta.date.trim() : '';
    const description = img.meta && img.meta.description ? img.meta.description.trim() : '';

    const titleFontStack = '"Yu Mincho", "MS Mincho", "MS PMincho", "Hiragino Mincho ProN", "Hiragino Mincho StdN", "Noto Serif JP", "Noto Serif CJK SC", Georgia, serif';
    const bodyFontStack = '"JyunsaiKaai", "Yu Mincho", "MS Mincho", "MS PMincho", "Hiragino Mincho ProN", "Hiragino Mincho StdN", "Noto Serif JP", "Noto Serif CJK SC", Georgia, serif';

    // 1. Base background color
    ctx.fillStyle = '#FDF6E3';
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle noise texture overlay
    const noiseOpacity = 0.03;
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const gray = Math.floor(Math.random() * 80 + 160);
      ctx.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${noiseOpacity})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // 3. Radial vignette effect - edges darker
    const vignetteGradient = ctx.createRadialGradient(
      cx, H * 0.5, H * 0.3,   // inner circle (lighter center)
      cx, H * 0.5, H * 0.85   // outer circle (darker edges)
    );
    vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, W, H);

    // 2. Image area: image is laid close to the top edge for a strong presence.
    //    Text block keeps its own wider left margin so the wording doesn't drift left
    //    with the painting.
    const topMargin   = H * 0.045;                  //    79 — image top margin
    const sideMargin  = topMargin;                  //    71 — image left/right margin
    const imgAreaTop  = topMargin + 20;             //    71 + 20 — image moved down slightly
    const imgWidth    = W - 2 * sideMargin;         //  1029 — image fills more of the canvas
    const imgHeight   = Math.round(imgWidth * 8.5 / 10); //   875 — 8.5:10 landscape
    const imgBottom   = imgAreaTop + imgHeight;     //   946
    const leftMargin  = H * 0.06;                   //   105 — text block left-aligns here (independent of image)
    const cornerRadius = 0;

    // 3. Text block: starts 165px below the image bottom.
    const textBlockTopY = imgBottom + 165;          // adjusted for tighter spacing
    const bottomY = H - 80;
    const metaFontSize = 46;   // raised from 40 to match the larger painting area
    const lineHeight = metaFontSize * 1.7;  //   78 — generous, in line with the Japanese-literary brief

    const drawTextContent = () => {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#333333';

      // Main title (auto-shrink to fit width)
      const titleMaxWidth = imgWidth;
      let titleFontSize = 112;
      do {
        ctx.font = `bold ${titleFontSize}px ${titleFontStack}`;
        if (ctx.measureText(title || 'Untitled').width <= titleMaxWidth) break;
        titleFontSize -= 4;
      } while (titleFontSize >= 44);
      let cursorY = textBlockTopY;
      ctx.fillText(title || 'Untitled', leftMargin, cursorY);
      // Tighter gap between title and meta — more cohesive rhythm.
      const titleGapToMeta = 85;
      cursorY += titleGapToMeta;

      // Author | date on a single line.
      if (author || date) {
        ctx.font = `${metaFontSize}px ${titleFontStack}`;
        ctx.fillStyle = '#555555';
        const metaText = [author, date].filter(Boolean).join(' | ');
        ctx.fillText(metaText, leftMargin, cursorY);
        // Gap between meta row and description.
        cursorY += 40;
      }

      // Description: auto-wrap, capped at 80% of canvas width, truncated
      // with an ellipsis if it would overflow the remaining canvas height.
      if (description) {
        ctx.font = `${metaFontSize}px "JyunsaiKaai", ${titleFontStack}`;
        ctx.fillStyle = '#555555';
        const descMaxWidth = W * 0.80;
        const lines = wrapText(ctx, description, descMaxWidth);
        const maxLinesAvail = Math.max(1, Math.floor((bottomY - cursorY) / lineHeight));
        let renderLines = lines;
        if (lines.length > maxLinesAvail) {
          renderLines = lines.slice(0, maxLinesAvail);
          let last = renderLines[maxLinesAvail - 1];
          while (last.length > 0 && ctx.measureText(last + '…').width > descMaxWidth) {
            last = last.slice(0, -1);
          }
          renderLines[maxLinesAvail - 1] = last + '…';
        }
        renderLines.forEach((line, i) => {
          ctx.fillText(line, leftMargin, cursorY + (i + 1) * lineHeight);
        });
      }

      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeName = (title || 'Untitled').replace(/[^a-zA-Z0-9\u4e00-\u9fa5\u3040-\u309f\u30a0-\u30ff]/g, '_').substring(0, 30);
        a.download = safeName + '_card.jpg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/jpeg', 0.93);

      closeRefDetailSettingsMenu();
    };

    const drawImagePlaceholder = () => {
      // Placeholder shares the washi paper background — no plate, no border.
      // Center a muted "[ no image ]" caption vertically in the image area.
      ctx.fillStyle = '#555555';
      ctx.font = `${metaFontSize}px ${titleFontStack}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('[ no image ]', leftMargin, imgAreaTop + imgHeight / 2);

      drawTextContent();
    };

    // ── Crop-preview overlay ───────────────────────────────────────────────
    // The image will be cropped to an 8.5:10 (H:W) landscape rectangle.
    // Show a preview with a draggable crop window so the user picks the visible crop.
    let cropOffsetY = 0;   // 0–1: where in the source the crop window starts
    let dragging = false;
    let dragStartY = 0;
    let dragStartOffset = 0;

    // ── Step A: preload the image (same three branches) ────────────────────
    const loadAndDrawImage = (imageData) => {
      if (!imageData) {
        drawImagePlaceholder();
        return;
      }

      const imgEl = new Image();
      imgEl.onload = () => {
        const srcW = imgEl.naturalWidth;
        const srcH = imgEl.naturalHeight;

        // ── Cover-crop geometry — REUSED from the export step so the preview shows
        // exactly the same source region that will be exported. Same coverScale,
        // same sx, same sy formula, same cropW × cropH source rect.
        // localCropOffset=0 → sy=0 (source top); localCropOffset=1 → sy=srcH-cropH (source bottom)
        const coverScale = Math.max(imgWidth / srcW, imgHeight / srcH);
        const cropW = imgWidth / coverScale;
        const cropH = imgHeight / coverScale;
        const sx = (srcW - cropW) / 2;
        const totalVertRange = srcH - cropH;

        // ── Helper: draw the final card with a given vertical offset ───────
        const doDraw = (localCropOffset) => {
          const sy = localCropOffset * totalVertRange;
          ctx.drawImage(imgEl, sx, sy, cropW, cropH, sideMargin, imgAreaTop, imgWidth, imgHeight);
          drawTextContent();
        };

        // ── Build the crop-preview overlay ────────────────────────────────
        const previewW = 500;
        const previewH = Math.round(previewW * 8.5 / 10); // 425

        const overlay = document.createElement('div');
        overlay.id = 'crop-preview-overlay';
        overlay.style.cssText = [
          'position:fixed','top:0','left:0','right:0','bottom:0','z-index:99999',
          'display:flex','align-items:center','justify-content:center',
          'background:rgba(0,0,0,0.3)','backdrop-filter:blur(2px)',
          "font-family:'Helvetica Neue', -apple-system, sans-serif"
        ].join(';') + ';';

        const card = document.createElement('div');
        card.style.cssText = [
          'background:#ffffff','border:1px solid #e8e5e0',
          'border-radius:16px','padding:24px',
          'display:flex','flex-direction:column','align-items:center','gap:16px',
          'max-width:90vw','max-height:90vh',
          'box-shadow:0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)'
        ].join(';') + ';';

        const label = document.createElement('p');
        label.textContent = 'drag to choose crop';
        label.style.cssText = 'color:#8a8580;font-size:12px;letter-spacing:0.8px;margin:0 0 4px;text-align:center;text-transform:lowercase';
        card.appendChild(label);

        // Preview canvas: shows the full source image with the crop window on top
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = previewW;
        previewCanvas.height = previewH;
        previewCanvas.style.cssText = 'cursor:grab;border-radius:6px;display:block;max-width:100%;border:1px solid #e8e5e0';
        const pctx = previewCanvas.getContext('2d');

        // Cover-crop geometry — reuse the same coverScale, cropW, cropH, sx, and
        // totalVertRange as the export step, so the preview shows exactly the same
        // source region (sx, sy, cropW, cropH) that will be exported.
        const previewCropH = cropH;
        const previewMaxScroll = totalVertRange;

        const drawPreview = (localCropOffset) => {
          pctx.clearRect(0, 0, previewW, previewH);

          const sy = localCropOffset * previewMaxScroll;

          // Source rect = same as export: (sx, sy, cropW, cropH) → (0, 0, previewW, previewH)
          pctx.drawImage(
            imgEl,
            sx, sy, cropW, previewCropH,
            0, 0, previewW, previewH
          );

          // Crop window border
          pctx.strokeStyle = 'rgba(255,255,255,0.85)';
          pctx.lineWidth = 2;
          pctx.strokeRect(0, 0, previewW, previewH);
        };

        drawPreview(cropOffsetY);

        // Drag interaction — direct manipulation: the source-image point under the
        // finger stays under the finger as the user drags.
        let dragSrcYAtFinger = 0; // source-image Y coord under the finger at drag start

        const onMouseDown = e => {
          e.preventDefault();
          const rect = previewCanvas.getBoundingClientRect();
          const fingerY = e.clientY - rect.top;
          // The source-image Y under the finger = current sy + finger's offset within preview
          dragSrcYAtFinger = cropOffsetY * previewMaxScroll + fingerY * previewCropH / previewH;
          dragging = true;
          previewCanvas.style.cursor = 'grabbing';
        };
        const onMouseMove = e => {
          if (!dragging) return;
          const rect = previewCanvas.getBoundingClientRect();
          const fingerY = e.clientY - rect.top;
          // Keep the source point under the finger fixed → new sy
          const newSy = dragSrcYAtFinger - fingerY * previewCropH / previewH;
          const offset = previewMaxScroll !== 0
            ? newSy / previewMaxScroll
            : 0;
          cropOffsetY = Math.max(0, Math.min(1, offset));
          drawPreview(cropOffsetY);
        };
        const onMouseUp = () => {
          dragging = false;
          previewCanvas.style.cursor = 'grab';
        };

        // Touch event handlers for mobile support
        const onTouchStart = e => {
          e.preventDefault();
          const touch = e.touches[0];
          const rect = previewCanvas.getBoundingClientRect();
          const fingerY = touch.clientY - rect.top;
          dragSrcYAtFinger = cropOffsetY * previewMaxScroll + fingerY * previewCropH / previewH;
          dragging = true;
        };
        const onTouchMove = e => {
          e.preventDefault();
          if (!dragging) return;
          const touch = e.touches[0];
          const rect = previewCanvas.getBoundingClientRect();
          const fingerY = touch.clientY - rect.top;
          const newSy = dragSrcYAtFinger - fingerY * previewCropH / previewH;
          const offset = previewMaxScroll !== 0
            ? newSy / previewMaxScroll
            : 0;
          cropOffsetY = Math.max(0, Math.min(1, offset));
          drawPreview(cropOffsetY);
        };
        const onTouchEnd = () => {
          dragging = false;
        };

        previewCanvas.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);

        // Bind touch events for mobile support
        previewCanvas.addEventListener('touchstart', onTouchStart, { passive: false });
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);

        // Buttons
        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex;gap:12px;';
        const mkBtn = (txt, bg, color, border) => {
          const b = document.createElement('button');
          b.textContent = txt;
          b.style.cssText = `padding:10px 20px;border:${border || 'none'};border-radius:20px;background:${bg};color:${color};font-size:12px;letter-spacing:0.8px;cursor:pointer;text-transform:lowercase;transition:background 0.2s`;
          return b;
        };
        btnRow.appendChild(mkBtn('cancel', '#f2f0ed', '#8a8580', '1px solid #e8e5e0'));
        btnRow.appendChild(mkBtn('confirm export', '#7ba5c4', '#ffffff'));
        card.appendChild(previewCanvas);
        card.appendChild(btnRow);
        overlay.appendChild(card);
        document.body.appendChild(overlay);

        const cleanup = () => {
          previewCanvas.removeEventListener('mousedown', onMouseDown);
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);
          previewCanvas.removeEventListener('touchstart', onTouchStart);
          document.removeEventListener('touchmove', onTouchMove);
          document.removeEventListener('touchend', onTouchEnd);
          if (document.body.contains(overlay)) document.body.removeChild(overlay);
        };

        btnRow.children[0].onclick = () => { cleanup(); closeRefDetailSettingsMenu(); };
        btnRow.children[1].onclick = () => {
          cleanup();
          // Draw with selected crop offset then trigger download
          doDraw(cropOffsetY);
        };
      };
      imgEl.onerror = drawImagePlaceholder;
      imgEl.src = imageData;
    };

    // Three image source branches (sample / system / dataURL).
    if (window.AppLibrary && window.AppLibrary.SAMPLE_RENDERERS && window.AppLibrary.SAMPLE_RENDERERS[img.id]) {
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = 800;
      tmpCanvas.height = 800;
      window.AppLibrary.SAMPLE_RENDERERS[img.id](tmpCanvas, paletteColors);
      loadAndDrawImage(tmpCanvas.toDataURL('image/png'));
    } else if (img.systemRenderer && window.AppSystem && window.AppSystem.drawToCanvas) {
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = 800;
      tmpCanvas.height = 800;
      window.AppSystem.drawToCanvas(img.systemRenderer, tmpCanvas, paletteColors);
      loadAndDrawImage(tmpCanvas.toDataURL('image/png'));
    } else {
      // User-uploaded image: apply palette effect if set
      if (paletteColors && window.AppLibrary && window.AppLibrary.applyPaletteToCanvas) {
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = 800;
        tmpCanvas.height = 800;
        const imgEl = new Image();
        imgEl.onload = () => {
          const ctx = tmpCanvas.getContext('2d');
          ctx.drawImage(imgEl, 0, 0, tmpCanvas.width, tmpCanvas.height);
          window.AppLibrary.applyPaletteToCanvas(tmpCanvas, paletteColors);
          loadAndDrawImage(tmpCanvas.toDataURL('image/png'));
        };
        imgEl.src = img.data;
      } else {
        loadAndDrawImage(img.data);
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }

  // CJK punctuation characters that should not appear at the start of a line
  const lineStartPunctuations = /^[，。！？、；：""''（）【】《》…—–\-·.?!,;:'"()[\]<>…—–\-·]+/;

  function wrapText(ctx, text, maxWidth) {
    const words = text.split('');
    const lines = [];
    let currentLine = '';

    for (const char of words) {
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine !== '') {
        // Check if the character being added would cause a punctuation to start the new line
        // If so, absorb it into the current line to avoid line-start punctuation
        if (lineStartPunctuations.test(char)) {
          currentLine = testLine;
          continue;
        }
        lines.push(currentLine);
        currentLine = char;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  // ===== BIND MODAL EVENTS =====

  function bindModalEvents() {
    // Ref detail modal close (tap overlay backdrop)
    document.getElementById('refDetailModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeRefDetailModal();
    });

    document.getElementById('btnRefDetailSettings').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRefDetailSettingsMenu();
    });

    document.addEventListener('click', () => closeRefDetailSettingsMenu());

    document.getElementById('ddExportRef').addEventListener('click', () => {
      exportRefImage();
    });

    document.getElementById('ddCopyRef').addEventListener('click', () => {
      duplicateRefImage();
      closeRefDetailSettingsMenu();
    });

    document.getElementById('ddMoveRef').addEventListener('click', () => {
      closeRefDetailSettingsMenu();
      openFolderPicker();
    });

    document.getElementById('ddResetRef').addEventListener('click', resetRefImage);

    document.getElementById('btnDeleteRefCard').addEventListener('click', () => {
      deleteRefImage();
    });

    document.getElementById('btnSaveRefDetail').addEventListener('click', saveRefDetail);

    // Save image modal
    document.getElementById('btnCloseSaveImage').addEventListener('click', window.AppCreateImage.closeSaveImageModal);
    document.getElementById('btnCancelSaveImage').addEventListener('click', window.AppCreateImage.closeSaveImageModal);
    document.getElementById('btnConfirmSaveImage').addEventListener('click', window.AppCreateImage.confirmSaveImage);
    document.getElementById('saveImageModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) window.AppCreateImage.closeSaveImageModal();
    });

    // Folder picker modal
    document.getElementById('btnCloseFolderPicker').addEventListener('click', closeFolderPicker);
    document.getElementById('folderPickerModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeFolderPicker();
    });
  }

  window.AppModals = {
    openRefDetailModal,
    saveRefDetail,
    closeRefDetailModal,
    toggleRefDetailSettingsMenu,
    closeRefDetailSettingsMenu,
    duplicateRefImage,
    deleteRefImage,
    resetRefImage,
    exportRefImage,
    openFolderPicker,
    closeFolderPicker,
    renderFolderPickerList,
    moveRefImageToFolder,
    bindModalEvents,
    getEditingRefId: () => editingRefId
  };

})();
