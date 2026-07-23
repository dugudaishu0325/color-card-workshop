// ===== Color Card Workshop - Create Image Module =====

(function() {
  'use strict';

  // ===== DRAW STATE =====
  let drawState = {
    tool: 'pencil',
    color: '#264653',
    brushSize: 4,
    pixelMode: false,
    isDrawing: false,
    lastX: 0,
    lastY: 0,
    history: [],
    redoStack: [],
    isSaving: false,
    shapeStart: null,
    uploadedImageSrc: null,
    userUploadedImage: null,
    originalUploadedImage: null
  };

  // ===== GET STATE & UTILS =====
  const getState = () => window.AppData.getState();
  const { saveState } = window.AppData;
  const { DEFAULT_PALETTES } = window.AppData;
  const { hexToRgb } = window.AppUtils;

  // ===== CREATE IMAGE TAB =====

  function renderCreateImageTab() {
    renderDrawPalette();
    setupCanvas();
  }

  function renderDrawPalette() {
    const wrapper = document.getElementById('paletteDotsWrapper');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    const state = getState();
    const palette = state.palettes[0] || DEFAULT_PALETTES[0];
    const colors = palette.colors;

    colors.forEach((color) => {
      const dot = document.createElement('div');
      dot.className = 'color-dot' + (color === drawState.color ? ' active' : '');
      dot.style.backgroundColor = color;
      dot.addEventListener('click', () => {
        drawState.color = color;
        const swatch = document.getElementById('drawColorSwatch');
        if (swatch) swatch.style.background = color;
        wrapper.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      });
      wrapper.appendChild(dot);
    });

    const swatch = document.getElementById('drawColorSwatch');
    if (swatch) swatch.style.background = drawState.color;
  }

  function setDrawColor(hex) {
    drawState.color = hex;
    const swatch = document.getElementById('drawColorSwatch');
    if (swatch) swatch.style.background = hex;
    const wrapper = document.getElementById('paletteDotsWrapper');
    if (wrapper) wrapper.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    renderDrawPalette();
  }

  function renderPaletteDropdown() {
    const dropdown = document.getElementById('paletteDropdown');
    if (!dropdown) return;
    dropdown.innerHTML = '<div class="palette-dropdown-title">Choose from library</div>';

    const state = getState();
    state.palettes.forEach(palette => {
      const item = document.createElement('div');
      item.className = 'palette-dropdown-item';

      const miniStrip = document.createElement('div');
      miniStrip.className = 'mini-strip';
      palette.colors.forEach(c => {
        const d = document.createElement('div');
        d.className = 'mini-dot';
        d.style.backgroundColor = c;
        miniStrip.appendChild(d);
      });

      const name = document.createElement('span');
      name.className = 'mini-name';
      name.textContent = palette.name;

      item.appendChild(miniStrip);
      item.appendChild(name);
      item.addEventListener('click', () => {
        drawState.color = palette.colors[0];
        const swatch = document.getElementById('drawColorSwatch');
        if (swatch) swatch.style.background = palette.colors[0];
        togglePaletteDropdown(false);
        renderDrawPalette();
      });
      dropdown.appendChild(item);
    });
  }

  function togglePaletteDropdown(open) {
    const dropdown = document.getElementById('paletteDropdown');
    if (!dropdown) return;
    if (open) {
      renderPaletteDropdown();
      dropdown.classList.add('open');
    } else {
      dropdown.classList.remove('open');
    }
  }

  // ===== CANVAS SETUP =====

  function setupCanvas() {
    if (setupCanvas._bound) return;
    setupCanvas._bound = true;
    const canvas = document.getElementById('drawCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (drawState.history.length === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveCanvasHistory(canvas);
    }

    updateUndoRedoState();
  }

  // ===== DRAWING TOOLS =====

  function getCanvasCoords(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function onPointerDown(e, canvas) {
    drawState.isDrawing = true;
    const coords = getCanvasCoords(e, canvas);
    drawState.lastX = coords.x;
    drawState.lastY = coords.y;
    drawState.shapeStart = { x: coords.x, y: coords.y };

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = !drawState.pixelMode;

    if (drawState.tool === 'fill') {
      saveCanvasHistory(canvas);
      floodFill(canvas, Math.round(coords.x), Math.round(coords.y), drawState.color);
      drawState.isDrawing = false;
      return;
    }

    if (drawState.tool === 'pencil' || drawState.tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      if (drawState.pixelMode) {
        ctx.fillStyle = drawState.tool === 'eraser' ? '#ffffff' : drawState.color;
        const cell = drawState.brushSize;
        const x = Math.floor(coords.x);
        const y = Math.floor(coords.y);
        const w = Math.min(cell, canvas.width - x);
        const h = Math.min(cell, canvas.height - y);
        if (w > 0 && h > 0) ctx.fillRect(x, y, w, h);
      }
    }
  }

  function onPointerMove(e, canvas) {
    if (!drawState.isDrawing) return;
    const coords = getCanvasCoords(e, canvas);
    const ctx = canvas.getContext('2d');

    if (drawState.tool === 'pencil' || drawState.tool === 'eraser') {
      if (drawState.pixelMode) {
        ctx.fillStyle = drawState.tool === 'eraser' ? '#ffffff' : drawState.color;
        const cell = drawState.brushSize;
        const x = Math.floor(coords.x);
        const y = Math.floor(coords.y);
        const w = Math.min(cell, canvas.width - x);
        const h = Math.min(cell, canvas.height - y);
        if (w > 0 && h > 0) ctx.fillRect(x, y, w, h);
      } else {
        ctx.strokeStyle = drawState.tool === 'eraser' ? '#ffffff' : drawState.color;
        ctx.lineWidth = drawState.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(drawState.lastX, drawState.lastY);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
      }
    }

    drawState.lastX = coords.x;
    drawState.lastY = coords.y;
  }

  function onPointerUp(e, canvas) {
    if (!drawState.isDrawing) return;
    drawState.isDrawing = false;

    const coords = getCanvasCoords(e, canvas);
    const ctx = canvas.getContext('2d');
    const start = drawState.shapeStart;

    if (drawState.tool === 'rect') {
      ctx.fillStyle = drawState.color;
      const x = Math.min(start.x, coords.x);
      const y = Math.min(start.y, coords.y);
      const w = Math.abs(coords.x - start.x);
      const h = Math.abs(coords.y - start.y);
      if (drawState.pixelMode) {
        ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
      } else {
        ctx.fillRect(x, y, w, h);
      }
    } else if (drawState.tool === 'circle') {
      ctx.fillStyle = drawState.color;
      const cx = (start.x + coords.x) / 2;
      const cy = (start.y + coords.y) / 2;
      const rx = Math.abs(coords.x - start.x) / 2;
      const ry = Math.abs(coords.y - start.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (drawState.tool === 'triangle') {
      ctx.fillStyle = drawState.color;
      const midX = (start.x + coords.x) / 2;
      ctx.beginPath();
      ctx.moveTo(midX, start.y);
      ctx.lineTo(start.x, coords.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.closePath();
      ctx.fill();
    }

    drawState.redoStack = [];
    saveCanvasHistory(canvas);
  }

  // ===== HISTORY =====

  function saveCanvasHistory(canvas) {
    if (drawState.history.length > 30) drawState.history.shift();
    drawState.history.push(canvas.toDataURL());
    updateUndoRedoState();
  }

  function updateUndoRedoState() {
    const undoBtn = document.getElementById('btnUndoCanvas');
    const redoBtn = document.getElementById('btnRedoCanvas');
    if (undoBtn) undoBtn.disabled = drawState.history.length <= 1;
    if (redoBtn) redoBtn.disabled = drawState.redoStack.length === 0;
  }

  // ===== FLOOD FILL =====

  function floodFill(canvas, startX, startY, fillColor) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const w = canvas.width;
    const h = canvas.height;

    const fillRGB = hexToRgb(fillColor);
    const startIdx = (startY * w + startX) * 4;
    const startR = data[startIdx];
    const startG = data[startIdx + 1];
    const startB = data[startIdx + 2];

    if (startR === fillRGB.r && startG === fillRGB.g && startB === fillRGB.b) return;

    const stack = [[startX, startY]];
    const visited = new Set();

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      const key = y * w + x;
      if (visited.has(key)) continue;
      if (x < 0 || x >= w || y < 0 || y >= h) continue;

      const idx = key * 4;
      if (Math.abs(data[idx] - startR) > 30 ||
          Math.abs(data[idx+1] - startG) > 30 ||
          Math.abs(data[idx+2] - startB) > 30) continue;

      visited.add(key);
      data[idx] = fillRGB.r;
      data[idx+1] = fillRGB.g;
      data[idx+2] = fillRGB.b;
      data[idx+3] = 255;

      stack.push([x+1, y], [x-1, y], [x, y+1], [x, y-1]);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  // ===== IMAGE UPLOAD =====

  function handleImageUpload(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      drawState.uploadedImageSrc = ev.target.result;
      const img = new Image();
      img.onload = () => {
        drawState.userUploadedImage = img;
        drawState.originalUploadedImage = img;

        const nameEl = document.getElementById('imageFileName');
        if (nameEl) nameEl.textContent = file.name;

        const canvas = document.getElementById('drawCanvas');
        const style = drawState.pixelMode ? 'pixel' : 'normal';
        applyImageStyle(canvas, style);
        showImageImportUI();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function applyImageStyle(canvas, style) {
    const img = drawState.originalUploadedImage;
    if (!img) return;
    const ctx = canvas.getContext('2d');

    if (style === 'normal') {
      if (canvas.width !== 300 || canvas.height !== 300) {
        canvas.width = 300;
        canvas.height = 300;
        ctx.imageSmoothingEnabled = true;
      }
      drawImageNormal(canvas, img);
    } else {
      if (canvas.width !== 40 || canvas.height !== 40) {
        canvas.width = 40;
        canvas.height = 40;
        ctx.imageSmoothingEnabled = false;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 40, 40);
      ctx.drawImage(img, 0, 0, 40, 40);
    }

    drawState.redoStack = [];
    saveCanvasHistory(canvas);
    updateUndoRedoState();
  }

  function drawImageNormal(canvas, img) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
    const sx = (canvas.width - img.width * scale) / 2;
    const sy = (canvas.height - img.height * scale) / 2;
    ctx.drawImage(img, sx, sy, img.width * scale, img.height * scale);
  }

  function showImageImportUI() {
    const infoBar = document.getElementById('imageInfoBar');
    if (infoBar) infoBar.classList.remove('hidden');
  }

  function hideImageImportUI() {
    const infoBar = document.getElementById('imageInfoBar');
    if (infoBar) infoBar.classList.add('hidden');
    const nameEl = document.getElementById('imageFileName');
    if (nameEl) nameEl.textContent = '';
  }

  // ===== DRAW MODE SWITCH =====

  function switchDrawMode(canvas, toPixel) {
    drawState.pixelMode = toPixel;
    document.querySelectorAll('.mode-btn').forEach(b => {
      b.classList.toggle('active', (b.dataset.mode === 'pixel') === toPixel);
    });
    canvas.style.imageRendering = toPixel ? 'pixelated' : 'auto';

    if (drawState.originalUploadedImage) {
      applyImageStyle(canvas, toPixel ? 'pixel' : 'normal');
    } else {
      migrateCanvasSize(canvas, toPixel);
    }

    drawState.redoStack = [];
    saveCanvasHistory(canvas);
    updateUndoRedoState();
  }

  function migrateCanvasSize(canvas, toPixel) {
    const ctx = canvas.getContext('2d');
    const oldW = canvas.width;
    const oldH = canvas.height;

    const temp = document.createElement('canvas');
    temp.width = oldW;
    temp.height = oldH;
    temp.getContext('2d').drawImage(canvas, 0, 0);

    const newW = toPixel ? 40 : 300;
    const newH = toPixel ? 40 : 300;
    canvas.width = newW;
    canvas.height = newH;

    const newCtx = canvas.getContext('2d');
    newCtx.imageSmoothingEnabled = !toPixel;
    newCtx.fillStyle = '#ffffff';
    newCtx.fillRect(0, 0, newW, newH);
    newCtx.drawImage(temp, 0, 0, oldW, oldH, 0, 0, newW, newH);
  }

  // ===== SAVE IMAGE =====

  function openSaveImageModal() {
    const { renderFolderPickerList } = window.AppModals || {};
    const folderSelect = document.getElementById('saveImageFolder');
    if (!folderSelect) return;
    folderSelect.innerHTML = '';

    const state = getState();
    state.refFolders.forEach(folder => {
      const opt = document.createElement('option');
      opt.value = folder.id;
      opt.textContent = folder.name;
      folderSelect.appendChild(opt);
    });

    const uncategorized = state.refFolders.find(f => f.id === 'folder-uncategorized');
    if (uncategorized) {
      folderSelect.value = uncategorized.id;
    }

    const today = new Date().toISOString().split('T')[0];
    const titleInput = document.getElementById('saveImageTitle');
    const authorInput = document.getElementById('saveImageAuthor');
    const dateInput = document.getElementById('saveImageDate');
    const descInput = document.getElementById('saveImageDesc');
    if (titleInput) titleInput.value = '';
    if (authorInput) authorInput.value = '';
    if (dateInput) dateInput.value = today;
    if (descInput) descInput.value = '';

    const modal = document.getElementById('saveImageModal');
    if (modal) modal.classList.add('open');
  }

  function confirmSaveImage() {
    const name = (document.getElementById('saveImageTitle') || { value: '' }).value.trim() || 'Untitled Image';
    const author = (document.getElementById('saveImageAuthor') || { value: '' }).value.trim();
    const date = (document.getElementById('saveImageDate') || { value: '' }).value;
    const description = (document.getElementById('saveImageDesc') || { value: '' }).value.trim();
    let folderId = (document.getElementById('saveImageFolder') || { value: '' }).value;

    const state = getState();
    if (!folderId || !state.refFolders.find(f => f.id === folderId)) {
      const uncategorized = state.refFolders.find(f => f.id === 'folder-uncategorized');
      folderId = uncategorized ? uncategorized.id : (state.refFolders[0] && state.refFolders[0].id) || null;
    }

    const canvas = document.getElementById('drawCanvas');
    const dataURL = (() => {
      // Bake the drawCanvas content into a 240x240 PNG for consistent
      // Library card display, regardless of the source canvas size.
      const bake = document.createElement('canvas');
      bake.width = 240;
      bake.height = 240;
      const bakeCtx = bake.getContext('2d');
      bakeCtx.drawImage(canvas, 0, 0, 240, 240);
      return bake.toDataURL('image/png');
    })();
    const newImg = {
      id: 'custom-img-' + Date.now(),
      name: name,
      type: drawState.pixelMode ? 'pixel' : 'normal',
      data: dataURL,
      baseData: dataURL,
      folderId: folderId,
      author: author,
      date: date,
      description: description
    };

    state.refImages.push(newImg);
    const targetFolder = state.refFolders.find(f => f.id === folderId);
    if (targetFolder) {
      targetFolder.imageIds.push(newImg.id);
    }
    drawState.redoStack = [];
    saveState();
    closeSaveImageModal();
    window.AppLibrary.renderRefImages();
  }

function closeSaveImageModal() {
  const modal = document.getElementById('saveImageModal');
  if (modal) modal.classList.remove('open');
}

// ===== LIBRARY IMPORT (Create Image <-> Library) =====
// One-way import: bakes a Library image (with any applied palette baked into
// pixels) onto drawCanvas as static pixel data. Saving then runs the existing
// new-image save flow with a fresh id and never mutates the source image.

let _libraryImportState = {
  folderId: null,
  selectedImageId: null,
  images: [] // {id, name} filtered to the selected folder
};

function openLibraryImportModal() {
  const modal = document.getElementById('libraryImportModal');
  if (!modal) return;

  _libraryImportState = {
    folderId: null,
    selectedImageId: null,
    images: []
  };

  const state = getState();
  // Pick a reasonable default folder: the active folder if any, else the
  // first available folder (uncategorized usually). Never default to a
  // folder the user "implicitly doesn't have" — fall back to the list.
  const initialFolder = state.refFolders.find(f => f.id === state.currentRefFolder)
    || state.refFolders.find(f => f.id === 'folder-uncategorized')
    || state.refFolders[0]
    || null;
  _libraryImportState.folderId = initialFolder ? initialFolder.id : null;

  renderLibraryImportFolders();
  renderLibraryImportImages();

  modal.classList.add('open');

  const confirmBtn = document.getElementById('btnConfirmLibraryImport');
  if (confirmBtn) confirmBtn.disabled = true;
}

function closeLibraryImportModal() {
  const modal = document.getElementById('libraryImportModal');
  if (modal) modal.classList.remove('open');
  _libraryImportState = { folderId: null, selectedImageId: null, images: [] };
}

function renderLibraryImportFolders() {
  const container = document.getElementById('libraryImportFolderTabs');
  if (!container) return;
  container.innerHTML = '';

  const state = getState();
  state.refFolders.forEach(folder => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'library-import-folder-tab' + (folder.id === _libraryImportState.folderId ? ' active' : '');
    btn.textContent = folder.name;
    btn.dataset.folderId = folder.id;
    btn.addEventListener('click', () => {
      if (_libraryImportState.folderId === folder.id) return;
      _libraryImportState.folderId = folder.id;
      _libraryImportState.selectedImageId = null;
      renderLibraryImportFolders();
      renderLibraryImportImages();
      const confirmBtn = document.getElementById('btnConfirmLibraryImport');
      if (confirmBtn) confirmBtn.disabled = true;
    });
    container.appendChild(btn);
  });
}

function renderLibraryImportImages() {
  const grid = document.getElementById('libraryImportGrid');
  const emptyEl = document.getElementById('libraryImportEmpty');
  if (!grid) return;
  grid.innerHTML = '';

  const state = getState();
  const folderId = _libraryImportState.folderId;
  const folder = state.refFolders.find(f => f.id === folderId);

  if (!folder) {
    _libraryImportState.images = [];
    if (emptyEl) emptyEl.classList.remove('hidden');
    return;
  }

  const list = (folder.imageIds || [])
    .map(id => state.refImages.find(i => i.id === id))
    .filter(Boolean);
  _libraryImportState.images = list;

  if (list.length === 0) {
    if (emptyEl) emptyEl.classList.remove('hidden');
    return;
  }
  if (emptyEl) emptyEl.classList.add('hidden');

  list.forEach(img => {
    const card = document.createElement('div');
    card.className = 'library-import-card';
    if (img.id === _libraryImportState.selectedImageId) card.classList.add('selected');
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
      console.warn('Could not render thumbnail for library image', img.id, e);
    }

    card.addEventListener('click', () => {
      _libraryImportState.selectedImageId = img.id;
      grid.querySelectorAll('.library-import-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const confirmBtn = document.getElementById('btnConfirmLibraryImport');
      if (confirmBtn) confirmBtn.disabled = false;
    });

    grid.appendChild(card);
  });
}

// Bake the selected Library image's displayed pixels into a self-contained
// PNG dataURL. Uses AppLibrary.renderRefImageCanvas so any applied palette is
// baked into pixels. Returns a Promise that resolves with the dataURL or null.
function bakeLibraryImage(imgObj) {
  return new Promise((resolve) => {
    if (!imgObj || !window.AppLibrary || typeof window.AppLibrary.renderRefImageCanvas !== 'function') {
      resolve(null);
      return;
    }

    const W = 240;
    const H = 240;
    const holder = document.createElement('div');
    holder.style.position = 'fixed';
    holder.style.left = '-9999px';
    holder.style.top = '0';
    holder.style.width = W + 'px';
    holder.style.height = H + 'px';
    holder.style.pointerEvents = 'none';
    document.body.appendChild(holder);

    let resolved = false;
    const finish = (value) => {
      if (resolved) return;
      resolved = true;
      try { document.body.removeChild(holder); } catch (_) {}
      resolve(value);
    };

    try {
      window.AppLibrary.renderRefImageCanvas(imgObj, holder);
    } catch (e) {
      console.warn('renderRefImageCanvas failed for', imgObj && imgObj.id, e);
      finish(null);
      return;
    }

    // sample/system renderers are synchronous (paint immediately).
    // The dataURL branch is async via Image.onload, so sample a couple of
    // pixels and wait until something other than fully transparent has been
    // drawn, then call toDataURL.
    const isPainted = () => {
      const c = holder.querySelector('canvas');
      if (!c) return false;
      let ctx;
      try { ctx = c.getContext('2d'); } catch (e) { return false; }
      let id;
      try { id = ctx.getImageData(0, 0, c.width, c.height); } catch (e) { return false; }
      if (!id || !id.data) return false;
      const data = id.data;
      // sample 64 pixels; consider the canvas painted if any sample has alpha > 0
      const step = Math.max(1, Math.floor(data.length / 4 / 16));
      for (let i = 0; i < data.length; i += step * 4) {
        if (data[i + 3] > 0) return true;
      }
      return false;
    };

    let attempts = 0;
    const tryRead = () => {
      if (resolved) return;
      attempts++;
      if (isPainted()) {
        const c = holder.querySelector('canvas');
        try {
          // Force opaque fill before toDataURL so transparent regions can't
          // accidentally leak through on PNG export.
          const ctx = c.getContext('2d');
          ctx.globalCompositeOperation = 'destination-over';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.globalCompositeOperation = 'source-over';
          finish(c.toDataURL('image/png'));
        } catch (e) {
          console.warn('toDataURL failed', e);
          finish(null);
        }
        return;
      }
      if (attempts > 80) {
        console.warn('bakeLibraryImage: timed out waiting for pixels', imgObj && imgObj.id);
        finish(null);
        return;
      }
      setTimeout(tryRead, 25);
    };

    setTimeout(tryRead, 0);
  });
}

async function confirmImportLibraryImage() {
  const state = getState();
  const selectedId = _libraryImportState.selectedImageId;
  if (!selectedId) return;
  const imgObj = state.refImages.find(i => i.id === selectedId);
  if (!imgObj) return;

  const confirmBtn = document.getElementById('btnConfirmLibraryImport');
  if (confirmBtn) confirmBtn.disabled = true;

  const bakedDataURL = await bakeLibraryImage(imgObj);
  if (!bakedDataURL) {
    if (confirmBtn) confirmBtn.disabled = false;
    alert('Could not import this image. Please try again.');
    return;
  }

  // Load the baked static pixels onto drawCanvas without any reference
  // back to the source image (no appliedPalette, systemRenderer, or id
  // copied). The current canvas may need resizing (300x300 vs 40x40).
  const canvas = document.getElementById('drawCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const targetW = drawState.pixelMode ? 40 : 300;
  const targetH = drawState.pixelMode ? 40 : 300;
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  canvas.style.imageRendering = drawState.pixelMode ? 'pixelated' : 'auto';
  ctx.imageSmoothingEnabled = !drawState.pixelMode;

  const staticImg = new Image();
  staticImg.onload = () => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Use the same cover-style scaling that drawImageNormal uses, so the
    // bake doesn't get stretched in either pixel or normal mode.
    const scale = Math.max(canvas.width / staticImg.width, canvas.height / staticImg.height);
    const sx = (canvas.width - staticImg.width * scale) / 2;
    const sy = (canvas.height - staticImg.height * scale) / 2;
    ctx.drawImage(staticImg, sx, sy, staticImg.width * scale, staticImg.height * scale);

    // Mark the canvas as carrying an "imported" static image so clear /
    // mode-switch / remove can reset UI consistently. We do NOT keep any
    // pointer to the original Library image object.
    drawState.uploadedImageSrc = '__library-import';
    drawState.userUploadedImage = staticImg;
    drawState.originalUploadedImage = staticImg;
    drawState.redoStack = [];

    const nameEl = document.getElementById('imageFileName');
    if (nameEl) nameEl.textContent = 'from library: ' + (imgObj.name || 'Untitled');

    saveCanvasHistory(canvas);
    updateUndoRedoState();
    showImageImportUI();

    closeLibraryImportModal();
  };
  staticImg.onerror = () => {
    if (confirmBtn) confirmBtn.disabled = false;
    alert('Could not load the imported image onto the canvas.');
  };
  staticImg.src = bakedDataURL;
}

  // ===== EVENT BINDING =====

  function bindCreateImageEvents() {
    if (bindCreateImageEvents._bound) return;
    bindCreateImageEvents._bound = true;

    const canvas = document.getElementById('drawCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Tool buttons
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        drawState.tool = btn.dataset.tool;
      });
    });

    // Brush size
    const brushSelect = document.getElementById('brushSize');
    if (brushSelect) {
      brushSelect.addEventListener('change', (e) => {
        drawState.brushSize = parseInt(e.target.value);
      });
    }

    // Pixel mode
    const modeButtons = document.querySelectorAll('.mode-btn');
    modeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const newMode = btn.dataset.mode === 'pixel';
        if (newMode === drawState.pixelMode) return;
        switchDrawMode(canvas, newMode);
      });
    });

    // Drawing events
    canvas.addEventListener('pointerdown', (e) => onPointerDown(e, canvas));
    canvas.addEventListener('pointermove', (e) => onPointerMove(e, canvas));
    canvas.addEventListener('pointerup', (e) => onPointerUp(e, canvas));
    canvas.addEventListener('pointerleave', (e) => onPointerUp(e, canvas));
    canvas.style.touchAction = 'none';

    // Clear
    const clearBtn = document.getElementById('btnClearCanvas');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawState.uploadedImageSrc = null;
        drawState.userUploadedImage = null;
        drawState.originalUploadedImage = null;
        drawState.redoStack = [];
        saveCanvasHistory(canvas);
        updateUndoRedoState();
        hideImageImportUI();
      });
    }

    // Undo
    const undoBtn = document.getElementById('btnUndoCanvas');
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        if (drawState.history.length > 1) {
          const current = drawState.history.pop();
          drawState.redoStack.push(current);
          const imgData = drawState.history[drawState.history.length - 1];
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
          };
          img.src = imgData;
          updateUndoRedoState();
        }
      });
    }

    // Redo
    const redoBtn = document.getElementById('btnRedoCanvas');
    if (redoBtn) {
      redoBtn.addEventListener('click', () => {
        if (drawState.redoStack.length > 0) {
          const imgData = drawState.redoStack.pop();
          drawState.history.push(imgData);
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
          };
          img.src = imgData;
          updateUndoRedoState();
        }
      });
    }

    // Save image
    const saveBtn = document.getElementById('btnSaveImage');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        openSaveImageModal();
      });
    }

    // Import from Library
    const importFromLibraryBtn = document.getElementById('btnImportFromLibrary');
    if (importFromLibraryBtn) {
      importFromLibraryBtn.addEventListener('click', () => {
        openLibraryImportModal();
      });
    }

    const closeImportBtn = document.getElementById('btnCloseLibraryImport');
    if (closeImportBtn) {
      closeImportBtn.addEventListener('click', closeLibraryImportModal);
    }
    const cancelImportBtn = document.getElementById('btnCancelLibraryImport');
    if (cancelImportBtn) {
      cancelImportBtn.addEventListener('click', closeLibraryImportModal);
    }
    const confirmImportBtn = document.getElementById('btnConfirmLibraryImport');
    if (confirmImportBtn) {
      confirmImportBtn.addEventListener('click', () => {
        confirmImportLibraryImage();
      });
    }

    // Palette library button
    const paletteLibBtn = document.getElementById('paletteLibraryBtn');
    if (paletteLibBtn) {
      paletteLibBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = document.getElementById('paletteDropdown');
        togglePaletteDropdown(!dropdown.classList.contains('open'));
      });
    }

    // Color picker trigger
    const colorPickerTrigger = document.getElementById('drawColorPickerTrigger');
    if (colorPickerTrigger) {
      colorPickerTrigger.addEventListener('click', () => {
        window.AppColorPicker.openColorPickerModal('createImage', drawState.color);
      });
    }

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      const dropdown = document.getElementById('paletteDropdown');
      const btn = document.getElementById('paletteLibraryBtn');
      if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
        togglePaletteDropdown(false);
      }
    });

    // Image upload
    const uploadZone = document.getElementById('uploadZoneNew');
    const uploadInput = document.getElementById('imageUploadInput');

    if (uploadZone) {
      uploadZone.addEventListener('click', () => {
        if (uploadInput) uploadInput.click();
      });
    }

    if (uploadInput) {
      uploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        handleImageUpload(file);
        e.target.value = '';
      });
    }

    if (uploadZone) {
      uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
      });

      uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
      });

      uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) handleImageUpload(file);
      });
    }

    // Remove image button
    const removeImgBtn = document.getElementById('btnRemoveImage');
    if (removeImgBtn) {
      removeImgBtn.addEventListener('click', () => {
        drawState.uploadedImageSrc = null;
        drawState.userUploadedImage = null;
        drawState.originalUploadedImage = null;
        if (canvas.width !== (drawState.pixelMode ? 40 : 300)) {
          canvas.width = drawState.pixelMode ? 40 : 300;
          canvas.height = drawState.pixelMode ? 40 : 300;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawState.redoStack = [];
        saveCanvasHistory(canvas);
        hideImageImportUI();
      });
    }
  }

  // ===== EXPORT =====
  window.AppCreateImage = {
    renderCreateImageTab,
    renderDrawPalette,
    setDrawColor,
    renderPaletteDropdown,
    togglePaletteDropdown,
    openSaveImageModal,
    closeSaveImageModal,
    confirmSaveImage,
    openLibraryImportModal,
    closeLibraryImportModal,
    confirmImportLibraryImage,
    bindCreateImageEvents,
    drawState
  };

})();
