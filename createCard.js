// ===== Color Card Workshop - Create Card Module =====

(function() {
  'use strict';

  // ===== STATE =====
  let newPaletteColors = ['#7ba5c4','#a5c4d4','#d4e5f0','#f0e5d4','#c4a57b','#8b6f47','#5a4a3a','#3a3530'];
  let newPaletteActiveIdx = 0;

  let editingPaletteId = null;
  let editColors = [];
  let editActiveIdx = 0;

  // ===== GET STATE & UTILS =====
  const getState = () => window.AppData.getState();
  const { saveState } = window.AppData;
  const { DEFAULT_PALETTES } = window.AppData;

  // ===== CREATE CARD TAB =====

  function renderCreateCardTab() {
    renderNewPaletteStrip();
    const swatch = document.getElementById('colorPickerSwatch');
    if (swatch) swatch.style.background = newPaletteColors[newPaletteActiveIdx];
    const previewScroll = document.getElementById('previewRefScroll');
    if (!previewScroll) return;
    previewScroll.innerHTML = '';

    // Preview shows the system images (ref-*). They live in AppSystem, NOT
    // in state.refImages. Library never sees them.
    const systemImages = (window.AppSystem && window.AppSystem.listImages())
      ? window.AppSystem.listImages()
      : [];
    systemImages.forEach(img => {
      const card = document.createElement('div');
      card.className = 'ref-img-card';
      card.dataset.id = img.id;
      previewScroll.appendChild(card);
      const canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = 240;
      card.appendChild(canvas);
      window.AppSystem.drawToCanvas(img.id, canvas, null);
    });
  }

  function renderNewPaletteStrip() {
    const strip = document.getElementById('paletteStrip');
    if (!strip) return;
    strip.innerHTML = '';
    newPaletteColors.forEach((color, idx) => {
      const dot = document.createElement('div');
      dot.className = 'color-dot' + (idx === newPaletteActiveIdx ? ' active' : '');
      dot.style.backgroundColor = color;
      dot.addEventListener('click', () => {
        newPaletteActiveIdx = idx;
        const swatch = document.getElementById('colorPickerSwatch');
        if (swatch) swatch.style.background = color;
        const hexInput = document.getElementById('hexInput');
        if (hexInput) hexInput.value = color;
        renderNewPaletteStrip();
      });
      strip.appendChild(dot);
    });
  }

  function setNewPaletteColor(hex) {
    newPaletteColors[newPaletteActiveIdx] = hex;
    const swatch = document.getElementById('colorPickerSwatch');
    if (swatch) swatch.style.background = hex;
    const hexInput = document.getElementById('hexInput');
    if (hexInput) hexInput.value = hex;
    renderNewPaletteStrip();
    updatePreviewWithNewPalette();
  }

  function updatePreviewWithNewPalette() {
    const previewScroll = document.getElementById('previewRefScroll');
    if (!previewScroll) return;
    const cards = previewScroll.querySelectorAll('.ref-img-card');
    cards.forEach(card => {
      const id = card.dataset.id;
      const canvas = card.querySelector('canvas');
      if (canvas) {
        window.AppSystem.drawToCanvas(id, canvas, newPaletteColors);
      }
    });
  }

  // ===== COLOR EXTRACTION =====

  function extractColorsFromImageData(imageData, numColors) {
    const { rgbToHex } = window.AppUtils;
    const data = imageData.data;
    const pixels = [];

    for (let i = 0; i < data.length; i += 16) {
      pixels.push([data[i], data[i+1], data[i+2]]);
    }

    pixels.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));

    const buckets = numColors;
    const chunkSize = Math.floor(pixels.length / buckets);
    const colors = [];

    for (let i = 0; i < buckets; i++) {
      const chunk = pixels.slice(i * chunkSize, (i + 1) * chunkSize);
      if (chunk.length === 0) continue;
      const avg = [0, 0, 0];
      chunk.forEach(p => { avg[0] += p[0]; avg[1] += p[1]; avg[2] += p[2]; });
      avg[0] = Math.round(avg[0] / chunk.length);
      avg[1] = Math.round(avg[1] / chunk.length);
      avg[2] = Math.round(avg[2] / chunk.length);
      colors.push(rgbToHex(avg[0], avg[1], avg[2]));
    }

    while (colors.length < numColors) colors.push('#888888');
    return colors.slice(0, numColors);
  }

  // ===== EDIT MODAL =====

  function openEditModal(id) {
    editingPaletteId = id;
    const state = getState();
    const palette = state.palettes.find(p => p.id === id);
    if (!palette) return;

    editColors = [...palette.colors];
    editActiveIdx = 0;

    document.getElementById('editCardName').value = palette.name;
    renderEditColors();
    document.getElementById('editColorSwatch').style.background = editColors[0] || '#000000';
    document.getElementById('cardEditModal').classList.add('open');

    document.getElementById('editColorPickerTrigger').addEventListener('click', () => {
      window.AppColorPicker.openColorPickerModal('editCard', editColors[editActiveIdx]);
    });

    document.getElementById('btnEditAddColor').onclick = () => {
      editColors.push('#cccccc');
      editActiveIdx = editColors.length - 1;
      renderEditColors();
      document.getElementById('editColorSwatch').style.background = '#cccccc';
    };

    document.getElementById('btnEditRemoveColor').onclick = () => {
      if (editColors.length <= 2) return;
      editColors.splice(editActiveIdx, 1);
      editActiveIdx = Math.min(editActiveIdx, editColors.length - 1);
      renderEditColors();
      document.getElementById('editColorSwatch').style.background = editColors[editActiveIdx];
    };

    document.getElementById('btnSaveEdit').onclick = () => {
      const state = getState();
      const palette = state.palettes.find(p => p.id === editingPaletteId);
      if (palette) {
        palette.name = document.getElementById('editCardName').value || 'unnamed';
        palette.colors = [...editColors];
        saveState();
        window.AppLibrary.renderColorCards();
        window.AppLibrary.renderRefImages();
      }
      document.getElementById('cardEditModal').classList.remove('open');
    };

    document.getElementById('btnDeleteCard').onclick = () => {
      const state = getState();
      const palette = state.palettes.find(p => p.id === editingPaletteId);
      if (palette) {
        state.recycleBin.push({
          type: 'palette',
          id: palette.id,
          name: palette.name,
          colors: palette.colors,
          isDefault: palette.isDefault,
          deletedAt: Date.now()
        });
        state.palettes = state.palettes.filter(p => p.id !== editingPaletteId);
        saveState();
        window.AppLibrary.renderColorCards();
        window.AppLibrary.updateRecycleBadge();
      }
      document.getElementById('cardEditModal').classList.remove('open');
    };

    document.getElementById('btnCopyCard').onclick = () => {
      const state = getState();
      const palette = state.palettes.find(p => p.id === editingPaletteId);
      if (palette) {
        const newId = 'custom-' + Date.now();
        const newName = palette.name + ' (copy)';
        state.palettes.push({
          id: newId,
          name: newName,
          colors: [...palette.colors],
          isDefault: false
        });
        saveState();
        window.AppLibrary.renderColorCards();
        document.getElementById('cardEditModal').classList.remove('open');
      }
    };

    document.getElementById('btnExportCard').onclick = () => {
      const state = getState();
      const palette = state.palettes.find(p => p.id === editingPaletteId);
      if (palette) {
        document.getElementById('cardEditModal').classList.remove('open');
        openPaletteExportPicker(palette.id);
      }
    };
  }

  function renderEditColors() {
    const strip = document.getElementById('editColorsStrip');
    if (!strip) return;
    strip.innerHTML = '';
    editColors.forEach((color, idx) => {
      const dot = document.createElement('div');
      dot.className = 'color-dot' + (idx === editActiveIdx ? ' active' : '');
      dot.style.backgroundColor = color;
      dot.addEventListener('click', () => {
        editActiveIdx = idx;
        document.getElementById('editColorSwatch').style.background = color;
        renderEditColors();
      });
      strip.appendChild(dot);
    });
  }

  function confirmEditColor(hex) {
    editColors[editActiveIdx] = hex;
    document.getElementById('editColorSwatch').style.background = hex;
    renderEditColors();
  }

  // ===== EVENT BINDING =====

  function bindCreateCardEvents() {
    const hexInput = document.getElementById('hexInput');

    document.getElementById('colorPickerTrigger').addEventListener('click', () => {
      window.AppColorPicker.openColorPickerModal('createCard', newPaletteColors[newPaletteActiveIdx]);
    });

    hexInput.addEventListener('change', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        newPaletteColors[newPaletteActiveIdx] = val;
        const swatch = document.getElementById('colorPickerSwatch');
        if (swatch) swatch.style.background = val;
        renderNewPaletteStrip();
        updatePreviewWithNewPalette();
      }
    });

    document.getElementById('btnAddColor').addEventListener('click', () => {
      newPaletteColors.push('#cccccc');
      newPaletteActiveIdx = newPaletteColors.length - 1;
      renderNewPaletteStrip();
    });

    document.getElementById('btnRemoveColor').addEventListener('click', () => {
      if (newPaletteColors.length <= 2) return;
      newPaletteColors.splice(newPaletteActiveIdx, 1);
      newPaletteActiveIdx = Math.min(newPaletteActiveIdx, newPaletteColors.length - 1);
      renderNewPaletteStrip();
    });

    document.getElementById('btnSavePalette').addEventListener('click', () => {
      const name = document.getElementById('cardNameInput').value.trim() || 'untitled palette';
      const state = getState();
      const newPalette = {
        id: 'custom-' + Date.now(),
        name: name,
        colors: [...newPaletteColors],
        isDefault: false
      };
      state.palettes.push(newPalette);
      saveState();
      window.AppLibrary.renderColorCards();
      document.getElementById('cardNameInput').value = '';
      newPaletteColors = ['#7ba5c4','#a5c4d4','#d4e5f0','#f0e5d4','#c4a57b','#8b6f47','#5a4a3a','#3a3530'];
      newPaletteActiveIdx = 0;
      renderNewPaletteStrip();
    });

    // Image upload
    const uploadZone = document.getElementById('uploadZone');
    const imageUpload = document.getElementById('imageUpload');
    const btnExtract = document.getElementById('btnExtractColors');

    uploadZone.addEventListener('click', () => imageUpload.click());

    imageUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.getElementById('extractCanvas');
          canvas.width = 100;
          canvas.height = 100;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, 100, 100);
          btnExtract.style.display = 'block';
          uploadZone.innerHTML = `<img src="${ev.target.result}" style="max-width:100%;max-height:80px;border-radius:8px;">
            <p>image loaded</p>`;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    btnExtract.addEventListener('click', () => {
      const canvas = document.getElementById('extractCanvas');
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const extracted = extractColorsFromImageData(imageData, 8);
      newPaletteColors = extracted;
      newPaletteActiveIdx = 0;
      renderNewPaletteStrip();
      updatePreviewWithNewPalette();
    });

    // Edit modal close
    document.getElementById('btnCloseEdit').addEventListener('click', () => {
      document.getElementById('cardEditModal').classList.remove('open');
    });
    document.getElementById('cardEditModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        document.getElementById('cardEditModal').classList.remove('open');
      }
    });

    // Palette export picker events
    document.getElementById('btnClosePaletteExportPicker').addEventListener('click', closePaletteExportPicker);
    document.getElementById('btnCancelPaletteExport').addEventListener('click', closePaletteExportPicker);
    document.getElementById('btnConfirmPaletteExport').addEventListener('click', confirmPaletteExport);
    document.getElementById('paletteExportPickerModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closePaletteExportPicker();
    });
  }

  // ===== PALETTE EXPORT PICKER =====
  // The user must select one library reference image before the export button
  // becomes enabled. The chosen image is rendered with the palette's colors
  // onto the left side of the exported card (1748x1181 muji layout).

  const paletteExportPickerState = {
    folderId: null,
    selectedImageId: null,
    exportingPaletteId: null,
  };

  function openPaletteExportPicker(paletteId) {
    const modal = document.getElementById('paletteExportPickerModal');
    if (!modal) return;

    paletteExportPickerState.exportingPaletteId = paletteId;
    paletteExportPickerState.selectedImageId = null;

    const state = getState();
    const initialFolder = state.refFolders.find(f => f.id === state.currentRefFolder)
      || state.refFolders.find(f => f.id === 'folder-uncategorized')
      || state.refFolders[0]
      || null;
    paletteExportPickerState.folderId = initialFolder ? initialFolder.id : null;

    renderPaletteExportFolders();
    renderPaletteExportImages();

    modal.classList.add('open');
    document.getElementById('btnConfirmPaletteExport').disabled = true;
  }

  function closePaletteExportPicker() {
    const modal = document.getElementById('paletteExportPickerModal');
    if (modal) modal.classList.remove('open');
    paletteExportPickerState.exportingPaletteId = null;
    paletteExportPickerState.selectedImageId = null;
  }

  function renderPaletteExportFolders() {
    const container = document.getElementById('paletteExportFolderTabs');
    if (!container) return;
    container.innerHTML = '';

    const state = getState();
    const visibleFolders = state.refFolders.filter(f => {
      if (f.id === 'folder-uncategorized') return f.imageIds.length > 0;
      return true;
    });

    visibleFolders.forEach(folder => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'library-import-folder-tab'
        + (folder.id === paletteExportPickerState.folderId ? ' active' : '');
      btn.textContent = folder.name;
      btn.dataset.folderId = folder.id;
      btn.addEventListener('click', () => {
        if (paletteExportPickerState.folderId === folder.id) return;
        paletteExportPickerState.folderId = folder.id;
        paletteExportPickerState.selectedImageId = null;
        renderPaletteExportFolders();
        renderPaletteExportImages();
        document.getElementById('btnConfirmPaletteExport').disabled = true;
      });
      container.appendChild(btn);
    });
  }

  function renderPaletteExportImages() {
    const grid = document.getElementById('paletteExportGrid');
    const emptyEl = document.getElementById('paletteExportEmpty');
    if (!grid) return;
    grid.innerHTML = '';

    const state = getState();
    const folder = state.refFolders.find(f => f.id === paletteExportPickerState.folderId);
    if (!folder) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      return;
    }

    const list = (folder.imageIds || [])
      .map(id => state.refImages.find(i => i.id === id))
      .filter(Boolean);

    if (list.length === 0) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      return;
    }
    if (emptyEl) emptyEl.classList.add('hidden');

    list.forEach(img => {
      const card = document.createElement('div');
      card.className = 'library-import-card'
        + (img.id === paletteExportPickerState.selectedImageId ? ' selected' : '');
      card.dataset.imageId = img.id;

      const thumb = document.createElement('div');
      thumb.className = 'library-import-thumb';
      card.appendChild(thumb);

      const name = document.createElement('div');
      name.className = 'library-import-name';
      name.textContent = img.name || 'Untitled';
      name.title = img.name || 'Untitled';
      card.appendChild(name);

      try {
        if (window.AppLibrary && typeof window.AppLibrary.renderRefImageCanvas === 'function') {
          window.AppLibrary.renderRefImageCanvas(img, thumb);
        }
      } catch (e) {
        console.warn('Could not render thumbnail for palette export', img.id, e);
      }

      card.addEventListener('click', () => {
        paletteExportPickerState.selectedImageId = img.id;
        grid.querySelectorAll('.library-import-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        document.getElementById('btnConfirmPaletteExport').disabled = false;
      });

      grid.appendChild(card);
    });
  }

  function confirmPaletteExport() {
    const state = getState();
    const palette = state.palettes.find(p => p.id === paletteExportPickerState.exportingPaletteId);
    const refImage = state.refImages.find(i => i.id === paletteExportPickerState.selectedImageId);
    if (!palette || !refImage) return;

    const imageForExport = refImage;
    closePaletteExportPicker();

    exportPaletteAsJpg(palette, imageForExport);
  }

  // ===== PALETTE JPG EXPORT =====
  // 1748 x 1181 (H x W), muji-style. Left third: preview image; right two-thirds:
  // palette name on top, then colors as filled circles (max 5 per row) with
  // uppercase HEX labels below each circle.

  function hexToRgbLocal(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m
      ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) }
      : { r: 0, g: 0, b: 0 };
  }

  function relLuminance(hex) {
    const { r, g, b } = hexToRgbLocal(hex);
    const toLin = c => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  async function bakeRefImageWithPaletteAsync(refImage, paletteColors) {
    const size = 1000;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const C = window.AppLibrary || {};

    return new Promise(resolve => {
      const finalize = () => {
        if (paletteColors && C.applyPaletteToCanvas) {
          C.applyPaletteToCanvas(canvas, paletteColors);
        }
        resolve(canvas);
      };

      if (C.SAMPLE_RENDERERS && C.SAMPLE_RENDERERS[refImage.id]) {
        C.SAMPLE_RENDERERS[refImage.id](canvas, paletteColors);
        finalize();
        return;
      }
      if (refImage.systemRenderer && window.AppSystem && window.AppSystem.drawToCanvas) {
        window.AppSystem.drawToCanvas(refImage.systemRenderer, canvas, paletteColors);
        finalize();
        return;
      }
      if (refImage.data) {
        const tmp = new Image();
        tmp.onload = () => {
          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(tmp, 0, 0, size, size);
          finalize();
        };
        tmp.onerror = () => resolve(canvas);
        tmp.src = refImage.data;
        return;
      }
      resolve(canvas);
    });
  }

  async function exportPaletteAsJpg(palette, refImage) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) { /* ignore */ }
    }

    const W = 1748;
    const H = 1181;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const titleFontStack = '"Yu Mincho", "MS Mincho", "MS PMincho", "Hiragino Mincho ProN", "Hiragino Mincho StdN", "Noto Serif JP", "Noto Serif CJK SC", Georgia, serif';
    const monoFontStack = '"Helvetica Neue", "Yu Gothic", "MS Gothic", "Hiragino Kaku Gothic ProN", Arial, sans-serif';

    // 1. Muji-style washi background (#F4F1EA linen), no vignette.
    ctx.fillStyle = '#EDE6DA';
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle noise overlay (matches the existing washi export density,
    //    but lower opacity to keep the muji feel flat and clean).
    const noiseOpacity = 0.025;
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const gray = Math.floor(Math.random() * 80 + 160);
      ctx.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${noiseOpacity})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // 3. Layout (left third / right two-thirds).
    const pad = Math.round(H * 0.076);   // ~90, 进一步给左右边缘留白
    const L_W = Math.round(W * 0.30);    // 524
    const previewSize = Math.round(L_W * 0.66); // ~346, 预览图再小一点
    const previewX = pad;                // 预览图左贴 pad
    const gapLR = Math.round(pad * 0.10); // ~9, 预览图与右栏间距压缩
    const R_X = pad + previewSize + gapLR; // 预览图右 + 间隙 → 右栏起点
    const R_W = W - R_X;
    const R_PAD = pad;

    // 顶部整体下移少许，避免标题贴顶
    const topShift = 55;

    // 4. Bake the reference image at full quality using the palette.
    const refCanvas = await bakeRefImageWithPaletteAsync(refImage, palette.colors);

    // 5. Left side: rounded-square preview
    const squareSize = previewSize;
    const imgX = previewX;
    const imgY = pad + topShift;
    const cornerR = Math.round(squareSize * 0.06);
    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(imgX, imgY, squareSize, squareSize, cornerR);
    } else {
      // Manual rounded rect fallback.
      const r = cornerR;
      ctx.moveTo(imgX + r, imgY);
      ctx.lineTo(imgX + squareSize - r, imgY);
      ctx.quadraticCurveTo(imgX + squareSize, imgY, imgX + squareSize, imgY + r);
      ctx.lineTo(imgX + squareSize, imgY + squareSize - r);
      ctx.quadraticCurveTo(imgX + squareSize, imgY + squareSize, imgX + squareSize - r, imgY + squareSize);
      ctx.lineTo(imgX + r, imgY + squareSize);
      ctx.quadraticCurveTo(imgX, imgY + squareSize, imgX, imgY + squareSize - r);
      ctx.lineTo(imgX, imgY + r);
      ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
      ctx.closePath();
    }
    ctx.clip();
    // Cover-crop the baked ref image into the square.
    const srcW = refCanvas.width;
    const srcH = refCanvas.height;
    const coverScale = Math.max(squareSize / srcW, squareSize / srcH);
    const drawW = srcW * coverScale;
    const drawH = srcH * coverScale;
    const drawX = imgX + (squareSize - drawW) / 2;
    const drawY = imgY + (squareSize - drawH) / 2;
    ctx.drawImage(refCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();

    // Thin frame on the preview for a quiet "mat" feel.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(imgX, imgY, squareSize, squareSize, cornerR);
    } else {
      const r = cornerR;
      ctx.moveTo(imgX + r, imgY);
      ctx.lineTo(imgX + squareSize - r, imgY);
      ctx.quadraticCurveTo(imgX + squareSize, imgY, imgX + squareSize, imgY + r);
      ctx.lineTo(imgX + squareSize, imgY + squareSize - r);
      ctx.quadraticCurveTo(imgX + squareSize, imgY + squareSize, imgX + squareSize - r, imgY + squareSize);
      ctx.lineTo(imgX + r, imgY + squareSize);
      ctx.quadraticCurveTo(imgX, imgY + squareSize, imgX, imgY + squareSize - r);
      ctx.lineTo(imgX, imgY + r);
      ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
    }
    ctx.stroke();

    // 6. Right side: palette name (auto-shrink) at the top.
    const titleMaxWidth = R_W - 2 * R_PAD;
    let titleFontSize = 110;
    const titleText = (palette.name || '').toString();
    const titleDisplay = titleText.trim() || 'Untitled';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#2b2a26';
    do {
      ctx.font = `500 ${titleFontSize}px ${titleFontStack}`;
      if (ctx.measureText(titleDisplay).width <= titleMaxWidth) break;
      titleFontSize -= 4;
    } while (titleFontSize >= 40);
    const titleY = pad + titleFontSize + topShift;
    ctx.fillText(titleDisplay, R_X + R_PAD, titleY);

    // 7. Color circles: 5 per row max, arranged below the title.
    const colors = palette.colors || [];
    const perRow = Math.min(5, Math.max(1, colors.length));
    const circleGap = Math.round(R_PAD * 0.5);
    // 网格与右栏文字之间留出更多呼吸空间
    const gridLeft = R_X + R_PAD;        // 跟随右栏左移，恢复无内偏
    const gridTop = titleY + 80;
    const gridWidth = R_W - 2 * R_PAD;   // 跟随右栏左移，恢复无收缩
    const radius = Math.floor((gridWidth - circleGap * (perRow - 1)) / (perRow * 2));
    const hexFontSize = Math.max(22, Math.min(40, Math.round(radius * 0.35)));
    const labelGap = Math.round(radius * 0.45);
    const rowHeight = radius * 2 + labelGap + hexFontSize + circleGap;

    for (let i = 0; i < colors.length; i++) {
      const color = colors[i];
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const cx = gridLeft + radius + col * (radius * 2 + circleGap);
      const cy = gridTop + row * rowHeight + radius;

      // Soft circular swatch with a hairline border.
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.stroke();

      // HEX label below the circle.
      const label = color.toUpperCase();
      ctx.font = `500 ${hexFontSize}px ${monoFontStack}`;
      ctx.fillStyle = '#3a3833';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, cx, cy + radius + Math.round(radius * 0.25));
    }

    // 10. Trigger JPG download.
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (palette.name || 'Untitled')
        .replace(/[^a-zA-Z0-9\u4e00-\u9fa5\u3040-\u309f\u30a0-\u30ff]/g, '_')
        .substring(0, 30) || 'palette';
      a.download = `${safeName}_card.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/jpeg', 0.93);
  }


  // ===== EXPORT =====
  window.AppCreateCard = {
    renderCreateCardTab,
    renderNewPaletteStrip,
    setNewPaletteColor,
    updatePreviewWithNewPalette,
    openEditModal,
    renderEditColors,
    confirmEditColor,
    bindCreateCardEvents,
    openPaletteExportPicker,
    closePaletteExportPicker
  };

})();
