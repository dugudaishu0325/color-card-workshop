// ===== Color Card Workshop - Library Module =====
// Contains: Library tab rendering, Ref image folders, Recycle Bin data operations

(function() {
  'use strict';

  // ===== GET STATE =====
  const getState = () => window.AppData.getState();
  const { saveState } = window.AppData;
  const { hexToRgb } = window.AppUtils;

  // ===== SAMPLE IMAGE RENDERING =====
  // Sample images (sample-landscape / sample-pixel) live in state.refImages.
  // When their `data` is null we draw them procedurally here. This is a
  // closed loop: sample only. System images (ref-*) are NOT in state and
  // are rendered exclusively by settings.js / AppSystem.

  function drawSampleLandscape(canvas, palette) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const colors = palette || ['#264653','#2a9d8f','#e9c46a','#f4a261','#e76f51','#606c38','#dda15e','#bc6c25'];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colors[0] || '#264653';
    ctx.fillRect(0, 0, w, h * 0.45);

    ctx.beginPath();
    ctx.arc(w * 0.75, h * 0.2, w * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = colors[4] || '#e9c46a';
    ctx.fill();

    ctx.fillStyle = colors[7] || '#bc6c25';
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h * 0.15, w * 0.12, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.55, h * 0.22, w * 0.09, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors[5] || '#606c38';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w * 0.2, h * 0.28);
    ctx.lineTo(w * 0.4, h * 0.42);
    ctx.lineTo(w * 0.6, h * 0.3);
    ctx.lineTo(w * 0.85, h * 0.38);
    ctx.lineTo(w, h * 0.45);
    ctx.lineTo(w, h * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors[1] || '#2a9d8f';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.lineTo(w * 0.15, h * 0.40);
    ctx.lineTo(w * 0.35, h * 0.52);
    ctx.lineTo(w * 0.55, h * 0.38);
    ctx.lineTo(w * 0.75, h * 0.48);
    ctx.lineTo(w, h * 0.50);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(0, h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors[2] || '#e9c46a';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.25, h * 0.5, w * 0.5, h * 0.6);
    ctx.quadraticCurveTo(w * 0.75, h * 0.7, w, h * 0.58);
    ctx.lineTo(w, h * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors[3] || '#f4a261';
    ctx.fillRect(0, h * 0.62, w, h * 0.2);

    ctx.fillStyle = colors[6] || '#dda15e';
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.65);
    ctx.quadraticCurveTo(w * 0.5, h * 0.72, w * 0.4, h * 0.82);
    ctx.quadraticCurveTo(w * 0.35, h * 0.88, w * 0.45, h);
    ctx.lineTo(w * 0.55, h);
    ctx.quadraticCurveTo(w * 0.5, h * 0.85, w * 0.55, h * 0.78);
    ctx.quadraticCurveTo(w * 0.6, h * 0.7, w * 0.5, h * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors[5] || '#606c38';
    ctx.fillRect(0, h * 0.82, w, h * 0.18);

    function drawTree(x, y, size, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x - size * 0.5, y);
      ctx.lineTo(x + size * 0.5, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x - size * 0.08, y, size * 0.16, size * 0.3);
    }

    drawTree(w * 0.1, h * 0.82, w * 0.08, colors[0]);
    drawTree(w * 0.22, h * 0.84, w * 0.06, colors[1]);
    drawTree(w * 0.8, h * 0.8, w * 0.09, colors[0]);
    drawTree(w * 0.9, h * 0.83, w * 0.07, colors[5]);

    ctx.globalAlpha = 0.3;
    ctx.fillStyle = colors[4];
    ctx.beginPath();
    ctx.moveTo(w * 0.65, h * 0.7);
    ctx.lineTo(w * 0.72, h * 0.58);
    ctx.lineTo(w * 0.79, h * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawSamplePixel(canvas, palette) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const colors = palette || ['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff924c','#c5dedd','#565264'];
    const px = Math.floor(w / 20);

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = colors[6] || '#c5dedd';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = colors[7] || '#565264';
    ctx.fillRect(0, px * 13, w, px * 7);

    ctx.fillStyle = colors[4] || '#6a4c93';
    for (let i = 0; i < 20; i += 2) {
      ctx.fillRect(i * px, px * 13, px, px);
    }

    ctx.fillStyle = colors[3] || '#1982c4';
    ctx.fillRect(px * 8, px * 8, px * 4, px * 5);
    ctx.fillRect(px * 7, px * 10, px * 6, px * 3);
    ctx.fillRect(px * 9, px * 7, px * 2, px);

    ctx.fillStyle = colors[0] || '#ff595e';
    ctx.fillRect(px * 8, px * 5, px * 2, px * 2);
    ctx.fillRect(px * 10, px * 4, px * 2, px * 2);
    ctx.fillRect(px * 7, px * 3, px * 2, px * 2);

    ctx.fillStyle = colors[2] || '#8ac926';
    ctx.fillRect(px * 9, px * 6, px, px * 2);
    ctx.fillRect(px * 10, px * 5, px, px * 3);
    ctx.fillRect(px * 8, px * 4, px, px * 4);

    ctx.fillRect(px * 7, px * 6, px, px);
    ctx.fillRect(px * 11, px * 5, px, px);

    ctx.fillStyle = colors[0] || '#ff595e';
    ctx.fillRect(px * 14, px * 11, px * 2, px * 2);
    ctx.fillRect(px * 13, px * 12, px * 4, px);
    ctx.fillStyle = colors[2];
    ctx.fillRect(px * 15, px * 10, px, px);

    ctx.fillStyle = colors[5] || '#ff924c';
    ctx.fillRect(px * 4, px * 11, px * 3, px * 2);
    ctx.fillRect(px * 5, px * 10, px, px);

    ctx.fillStyle = colors[1] || '#ffca3a';
    ctx.fillRect(px * 15, px * 13, px * 4, px * 2);
    ctx.fillRect(px * 15, px * 13, px * 4, px);
    ctx.fillStyle = colors[7];
    ctx.fillRect(px * 15, px * 14, px * 4, px * 0.3);

    ctx.fillStyle = colors[6] || '#c5dedd';
    ctx.fillRect(px * 2, px * 9, px * 2, px * 3);
    ctx.fillRect(px * 1, px * 9, px * 4, px);
    ctx.fillStyle = colors[4];
    ctx.fillRect(px * 4, px * 10, px, px);

    ctx.fillStyle = colors[1] || '#ffca3a';
    ctx.fillRect(px * 12, px * 1, px * 6, px * 5);
    ctx.fillStyle = colors[7];
    ctx.fillRect(px * 14.9, px * 1, px * 0.2, px * 5);
    ctx.fillRect(px * 12, px * 3.4, px * 6, px * 0.2);

    ctx.fillStyle = colors[7];
    ctx.fillRect(px * 2, px * 2, px * 5, px * 4);
    ctx.fillStyle = colors[3];
    ctx.fillRect(px * 2.5, px * 2.5, px * 4, px * 3);

    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fillRect(px * 7, px * 13, px * 7, px);
  }

  // Lookup table: sample id -> procedural renderer. Kept private to library.js.
  const SAMPLE_RENDERERS = {
    'sample-landscape': drawSampleLandscape,
    'sample-pixel': drawSamplePixel
  };

  function applyPaletteToCanvas(canvas, colors) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const paletteRGB = colors.map(hex => hexToRgb(hex));

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i+1], b = data[i+2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const idx = Math.min(Math.floor(lum * paletteRGB.length), paletteRGB.length - 1);
      const mapped = paletteRGB[idx];
      data[i] = mapped.r;
      data[i+1] = mapped.g;
      data[i+2] = mapped.b;
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function renderRefImageCanvas(imgObj, container) {
    const state = getState();
    let canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = 240;
      container.appendChild(canvas);
    }

    const appliedPalette = imgObj.appliedPalette
      ? state.palettes.find(p => p.id === imgObj.appliedPalette)
      : null;
    const colors = appliedPalette ? appliedPalette.colors : null;

    const renderer = SAMPLE_RENDERERS[imgObj.id];
    if (renderer) {
      renderer(canvas, colors);
    } else if (imgObj.systemRenderer) {
      if (window.AppSystem && window.AppSystem.drawToCanvas) {
        window.AppSystem.drawToCanvas(imgObj.systemRenderer, canvas, colors);
      }
    } else if (imgObj.data) {
      const img = new Image();
      img.onload = () => {
        console.log('DEBUG img size:', img.naturalWidth, img.naturalHeight, 'imgObj.id:', imgObj.id);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (colors) applyPaletteToCanvas(canvas, colors);
      };
      img.src = imgObj.data;
    }
  }

  // ===== RENDER LIBRARY =====
  function renderLibrary() {
    renderRefFolderTabs();
    renderRefImages();
    renderColorCards();
  }

  // ===== REF FOLDER TABS =====
  function renderRefFolderTabs() {
    const state = getState();
    const container = document.getElementById('refFolderTabs');
    container.innerHTML = '';

    const visibleFolders = state.refFolders.filter(f => {
      if (f.id === 'folder-uncategorized') {
        return f.imageIds.length > 0;
      }
      return true;
    });

    if (visibleFolders.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'empty-hint';
      hint.textContent = 'no folders yet';
      container.appendChild(hint);
      return;
    }

    visibleFolders.forEach(folder => {
      const tab = document.createElement('button');
      tab.className = 'ref-folder-tab' + (state.currentRefFolder === folder.id ? ' active' : '');
      tab.dataset.id = folder.id;

      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('width', '14');
      icon.setAttribute('height', '14');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'none');
      icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '1.5');
      icon.classList.add('folder-icon');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z');
      icon.appendChild(path);

      const name = document.createElement('span');
      name.className = 'folder-name';
      name.textContent = folder.name;

      tab.appendChild(icon);
      tab.appendChild(name);
      container.appendChild(tab);
    });

    container.querySelectorAll('.ref-folder-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const state = getState();
        state.currentRefFolder = tab.dataset.id;
        saveState();
        renderRefFolderTabs();
        renderRefImages();
      });

      let pressTimer;
      tab.addEventListener('pointerdown', (e) => {
        pressTimer = setTimeout(() => {
          openRenameFolderModal(tab.dataset.id);
        }, 600);
      });
      tab.addEventListener('pointerup', () => clearTimeout(pressTimer));
      tab.addEventListener('pointerleave', () => clearTimeout(pressTimer));
    });
  }

  // ===== REF IMAGES =====
  function renderRefImages() {
    const state = getState();
    const scroll = document.getElementById('refImagesScroll');
    scroll.innerHTML = '';

    if (state.refFolders.length === 0) {
      const hint = document.createElement('p');
      hint.className = 'empty-hint';
      hint.textContent = '暂无 folder 和小图';
      scroll.appendChild(hint);
    }

    let imagesToShow;
    if (!state.currentRefFolder) {
      imagesToShow = state.refImages;
    } else {
      const folder = state.refFolders.find(f => f.id === state.currentRefFolder);
      if (folder) {
        imagesToShow = state.refImages.filter(img => folder.imageIds.includes(img.id));
      } else {
        imagesToShow = state.refImages;
      }
    }

    imagesToShow.forEach(img => {
      const card = document.createElement('div');
      card.className = 'ref-img-card' + (state.selectedRefImages.includes(img.id) ? ' selected' : '');
      card.dataset.id = img.id;
      renderRefImageCanvas(img, card);
      scroll.appendChild(card);
    });

    // Also render in create card preview (all images)
    const previewScroll = document.getElementById('previewRefScroll');
    if (previewScroll) {
      previewScroll.innerHTML = '';
      state.refImages.forEach(img => {
        const card = document.createElement('div');
        card.className = 'ref-img-card';
        card.dataset.id = img.id;
        renderRefImageCanvas(img, card);
        previewScroll.appendChild(card);
      });
    }
  }

  // ===== COLOR CARDS =====
  function renderColorCards() {
    const state = getState();
    const list = document.getElementById('colorCardsList');
    list.innerHTML = '';

    state.palettes.forEach(palette => {
      const item = document.createElement('div');
      item.className = 'color-card-item';

      const nameRow = document.createElement('div');
      nameRow.className = 'color-card-name';
      nameRow.innerHTML = `<span>${palette.name}</span>`;

      const strip = document.createElement('div');
      strip.className = 'color-card-strip' + (state.selectedPalette === palette.id ? ' selected' : '');
      strip.dataset.id = palette.id;

      palette.colors.forEach(color => {
        const dot = document.createElement('div');
        dot.className = 'color-dot';
        dot.style.backgroundColor = color;
        strip.appendChild(dot);
      });

      item.appendChild(nameRow);
      item.appendChild(strip);
      list.appendChild(item);
    });
  }

  // ===== REF FOLDER OPERATIONS =====

  function toggleRefSettingsDropdown() {
    const dropdown = document.getElementById('refSettingsDropdown');
    dropdown.classList.toggle('hidden');
    if (!dropdown.classList.contains('hidden')) {
      const btn = document.getElementById('btnRefSettings');
      const rect = btn.getBoundingClientRect();
      dropdown.style.top = (rect.bottom + 4) + 'px';
      dropdown.style.left = rect.left + 'px';
    }
  }

  function closeRefSettingsDropdown() {
    document.getElementById('refSettingsDropdown').classList.add('hidden');
  }

  function createNewRefFolder() {
    const state = getState();
    const name = prompt('folder name:');
    if (!name || !name.trim()) return;
    const id = 'folder-' + Date.now();
    state.refFolders.push({
      id,
      name: name.trim(),
      imageIds: [],
    });
    state.currentRefFolder = id;
    saveState();
    renderRefFolderTabs();
    renderRefImages();
  }

  function deleteSelectedRefFolder() {
    const state = getState();
    const folder = state.refFolders.find(f => f.id === state.currentRefFolder);
    if (!folder) return;
    if (folder.id === 'folder-uncategorized') {
      alert('this folder cannot be deleted');
      return;
    }
    if (!confirm('delete folder "' + folder.name + '"? folder and its images will move to the recycle bin')) return;

    const now = Date.now();

    // Snapshot folder images for the recycle bin. If a sample image has no
    // data (procedurally rendered), generate a 240x240 canvas snapshot so the
    // recycle bin can display a thumbnail.
    const folderImages = folder.imageIds.map(imgId => {
      const img = state.refImages.find(i => i.id === imgId);
      if (!img) return null;
      const snapshot = JSON.parse(JSON.stringify(img));
      if (!snapshot.data && SAMPLE_RENDERERS[img.id]) {
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = 240;
        tmpCanvas.height = 240;
        SAMPLE_RENDERERS[img.id](tmpCanvas, null);
        snapshot.data = tmpCanvas.toDataURL('image/png');
        snapshot.baseData = snapshot.data;
      }
      if (!snapshot.data && snapshot.systemRenderer && window.AppSystem && window.AppSystem.drawToCanvas) {
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = 240;
        tmpCanvas.height = 240;
        window.AppSystem.drawToCanvas(snapshot.systemRenderer, tmpCanvas, null);
        snapshot.data = tmpCanvas.toDataURL('image/png');
        snapshot.baseData = snapshot.data;
      }
      return snapshot;
    }).filter(Boolean);

    state.recycleBin.push({
      type: 'folder',
      id: folder.id,
      name: folder.name,
      imageIds: [...folder.imageIds],
      images: folderImages,
      deletedAt: now
    });

    state.refFolders = state.refFolders.filter(f => f.id !== folder.id);

    state.currentRefFolder = state.refFolders[0] ? state.refFolders[0].id : null;
    state.selectedRefImages = [];
    saveState();
    closeRefSettingsDropdown();
    renderRefFolderTabs();
    renderRefImages();
    updateRecycleBadge();
  }

  function duplicateRefFolder() {
    const state = getState();
    const folder = state.refFolders.find(f => f.id === state.currentRefFolder);
    if (!folder) return;
    const name = prompt('copy folder name:', folder.name + ' (copy)');
    if (!name || !name.trim()) return;

    const newFolderId = 'folder-' + Date.now();
    const newImageIds = [];

    folder.imageIds.forEach(imgId => {
      const img = state.refImages.find(i => i.id === imgId);
      if (!img) return;
      const copiedImg = deepCopyRefImage(img, newFolderId);
      newImageIds.push(copiedImg.id);
    });

    state.refFolders.push({
      id: newFolderId,
      name: name.trim(),
      imageIds: newImageIds
    });

    state.currentRefFolder = newFolderId;
    saveState();
    renderRefFolderTabs();
    renderRefImages();
  }

  function openRenameFolderModal(folderId) {
    const state = getState();
    const folder = state.refFolders.find(f => f.id === folderId);
    if (!folder || folder.id === 'folder-uncategorized') return;
    const newName = prompt('rename folder:', folder.name);
    if (!newName || !newName.trim() || newName.trim() === folder.name) return;
    folder.name = newName.trim();
    saveState();
    renderRefFolderTabs();
  }

  // ===== DEEP COPY IMAGE =====
  function deepCopyRefImage(img, targetFolderId) {
    const state = getState();
    const copy = JSON.parse(JSON.stringify(img));
    copy.id = 'ref-copy-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    copy.name = (img.meta && img.meta.title) || img.name || 'image copy';

    // For sample images whose data has not been baked yet, snapshot it now
    // so the copy is self-contained (won't depend on the procedural renderer).
    const sampleRenderer = SAMPLE_RENDERERS[img.id];
    if (sampleRenderer && !copy.data) {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 240;
      tempCanvas.height = 240;
      sampleRenderer(tempCanvas, null);
      copy.data = tempCanvas.toDataURL('image/png');
      copy.baseData = copy.data;
    }

    // System renderer images: snapshot if data is null
    if (copy.systemRenderer && !copy.data && window.AppSystem && window.AppSystem.drawToCanvas) {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 240;
      tempCanvas.height = 240;
      window.AppSystem.drawToCanvas(copy.systemRenderer, tempCanvas, null);
      copy.data = tempCanvas.toDataURL('image/png');
      copy.baseData = copy.data;
    }

    if (targetFolderId) {
      const folder = state.refFolders.find(f => f.id === targetFolderId);
      if (folder) {
        folder.imageIds.push(copy.id);
      }
    } else {
      let uncategorized = state.refFolders.find(f => f.id === 'folder-uncategorized');
      if (!uncategorized) {
        uncategorized = { id: 'folder-uncategorized', name: 'Uncategorized', imageIds: [] };
        state.refFolders.push(uncategorized);
      }
      uncategorized.imageIds.push(copy.id);
    }

    state.refImages.push(copy);
    return copy;
  }

  // ===== RECYCLE BIN DATA OPERATIONS =====

  function updateRecycleBadge() {
    const state = getState();
    const total = state.recycleBin.length;
    const badge = document.getElementById('recycleBadge');
    if (badge) {
      badge.textContent = total;
      badge.style.display = total > 0 ? '' : 'none';
    }
  }

  function restoreRecycledPalette(item) {
    const state = getState();
    state.palettes.push({ id: item.id, name: item.name, colors: item.colors, isDefault: item.isDefault });
    state.recycleBin = state.recycleBin.filter(i => i.id !== item.id);
    saveState();
    updateRecycleBadge();
    renderColorCards();
  }

  function deleteRecycledPalette(itemId) {
    const state = getState();
    state.recycleBin = state.recycleBin.filter(i => i.id !== itemId);
    saveState();
    updateRecycleBadge();
  }

  function restoreRecycledFolder(folderId) {
    const state = getState();
    const folder = state.recycleBin.find(i => i.id === folderId && i.type === 'folder');
    if (!folder) return;

    let newId = folder.id;
    if (state.refFolders.find(f => f.id === newId)) {
      newId = 'folder-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    }

    // 恢复文件夹
    state.refFolders.push({
      id: newId,
      name: folder.name,
      imageIds: [],
    });

    const newFolder = state.refFolders.find(f => f.id === newId);

    // 恢复所有图片（从文件夹快照中）
    if (folder.images && Array.isArray(folder.images)) {
      folder.images.forEach(imgData => {
        if (!state.refImages.find(i => i.id === imgData.id)) {
          state.refImages.push(imgData);
        }
        if (newFolder && !newFolder.imageIds.includes(imgData.id)) {
          newFolder.imageIds.push(imgData.id);
        }
      });
    }

    // 只删除文件夹快照，图片已在上面恢复
    state.recycleBin = state.recycleBin.filter(i => !(i.type === 'folder' && i.id === folderId));
    saveState();
    updateRecycleBadge();
    renderRefFolderTabs();
    renderRefImages();
  }

  function deleteRecycledFolder(folderId) {
    const state = getState();
    // 只删除文件夹快照，图片现在是快照的一部分
    state.recycleBin = state.recycleBin.filter(i => !(i.type === 'folder' && i.id === folderId));
    saveState();
    updateRecycleBadge();
  }

  function restoreRecycledImage(imgId) {
    const state = getState();
    const item = state.recycleBin.find(i => i.id === imgId && i.type === 'image');
    if (!item) return;

    // Recycle bin never holds system (ref-*) images — those are immutable in
    // settings.js. This function only restores user / sample images.
    if (window.AppSystem.isSystemImageId(item.id)) return;

    const existingImg = state.refImages.find(i => i.id === item.id);

    if (!existingImg) {
      const restored = JSON.parse(JSON.stringify(item));
      delete restored.deletedAt;
      delete restored.folderName;
      state.refImages.push(restored);
    } else {
      existingImg.appliedPalette = item.appliedPalette || null;
      existingImg.meta = item.meta || existingImg.meta;
    }

    // Restore to folder
    const parentFolder = state.refFolders.find(f => f.id === item.folderId);
    if (parentFolder && !parentFolder.imageIds.includes(item.id)) {
      parentFolder.imageIds.push(item.id);
    } else {
      let uncategorized = state.refFolders.find(f => f.id === 'folder-uncategorized');
      if (!uncategorized) {
        uncategorized = { id: 'folder-uncategorized', name: 'Uncategorized', imageIds: [] };
        state.refFolders.push(uncategorized);
      }
      if (!uncategorized.imageIds.includes(item.id)) {
        uncategorized.imageIds.push(item.id);
      }
    }

    state.recycleBin = state.recycleBin.filter(i => !(i.type === 'image' && i.id === imgId));
    saveState();
    updateRecycleBadge();
    renderRefFolderTabs();
    renderRefImages();
  }

  function deleteRecycledImage(imgId) {
    const state = getState();
    state.recycleBin = state.recycleBin.filter(i => !(i.type === 'image' && i.id === imgId));
    saveState();
    updateRecycleBadge();
  }

  // ===== ADD SYSTEM EXAMPLE TO LIBRARY =====

  function addSystemPaletteToLibrary(def) {
    const state = getState();
    const existingNames = new Set(state.palettes.map(p => p.name));
    let newName = def.name;
    if (existingNames.has(newName)) {
      let n = 2;
      while (existingNames.has(`${def.name} (${n})`)) n++;
      newName = `${def.name} (${n})`;
    }

    const newId = 'custom-pal-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    state.palettes.push({
      id: newId,
      name: newName,
      colors: JSON.parse(JSON.stringify(def.colors)),
      isDefault: false
    });
  }

  function addSystemFolderFromExample() {
    const state = getState();
    const example = window.AppSystem && window.AppSystem.getFolder();
    if (!example) return null;

    const existingNames = new Set(state.refFolders.map(f => f.name));
    let newName = example.name + ' (copy)';
    if (existingNames.has(newName)) {
      let n = 2;
      while (existingNames.has(example.name + ' (copy ' + n + ')')) n++;
      newName = example.name + ' (copy ' + n + ')';
    }

    const newFolderId = 'folder-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newImageIds = [];

    example.imageIds.forEach(imgId => {
      const newId = addSystemImageToLibrary(imgId, newFolderId);
      if (newId) newImageIds.push(newId);
    });

    state.refFolders.push({
      id: newFolderId,
      name: newName,
      imageIds: newImageIds
    });

    state.currentRefFolder = newFolderId;
    renderRefFolderTabs();
    renderRefImages();
    saveState();

    return newFolderId;
  }

  // Copy an existing user folder into a new folder. Used by future "duplicate"
  // flows — distinct from addSystemFolderFromExample which sources from AppSystem.
  function duplicateUserFolder(sourceFolderId) {
    const state = getState();
    const srcFolder = state.refFolders.find(f => f.id === sourceFolderId);
    if (!srcFolder) return null;

    const existingNames = new Set(state.refFolders.map(f => f.name));
    let newName = srcFolder.name + ' (copy)';
    if (existingNames.has(newName)) {
      let n = 2;
      while (existingNames.has(srcFolder.name + ' (copy ' + n + ')')) n++;
      newName = srcFolder.name + ' (copy ' + n + ')';
    }

    const newFolderId = 'folder-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newImageIds = [];

    srcFolder.imageIds.forEach(imgId => {
      const newId = addSystemImageToLibrary(imgId, newFolderId);
      if (newId) newImageIds.push(newId);
    });

    state.refFolders.push({
      id: newFolderId,
      name: newName,
      imageIds: newImageIds
    });

    state.currentRefFolder = newFolderId;
    renderRefFolderTabs();
    renderRefImages();
    saveState();

    return newFolderId;
  }

  // Snapshot a system image into user-owned state. The source system image is
  // resolved via AppSystem (not via state.refImages), so library.js never
  // needs to know which images are "system".
  function addSystemImageToLibrary(imgId, targetFolderId) {
    const state = getState();
    const systemImg = window.AppSystem && window.AppSystem.getImage(imgId);
    if (!systemImg) return null;

    const newId = 'custom-img-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newImg = {
      id: newId,
      name: systemImg.name,
      type: systemImg.kind === 'pixel' ? 'pixel' : 'normal',
      data: null,
      baseData: null,
      systemRenderer: imgId,
      folderId: targetFolderId || null,
      meta: { title: systemImg.name, author: '', date: '', description: '' }
    };

    state.refImages.push(newImg);

    if (targetFolderId) {
      const target = state.refFolders.find(f => f.id === targetFolderId);
      if (target) {
        target.imageIds.push(newId);
      }
    } else {
      let uncategorized = state.refFolders.find(f => f.id === 'folder-uncategorized');
      if (!uncategorized) {
        uncategorized = { id: 'folder-uncategorized', name: 'Uncategorized', imageIds: [] };
        state.refFolders.push(uncategorized);
      }
      uncategorized.imageIds.push(newId);
    }
    saveState();
    return newId;
  }

  window.AppLibrary = {
    renderLibrary,
    renderRefFolderTabs,
    renderRefImages,
    renderColorCards,
    renderRefImageCanvas,
    applyPaletteToCanvas,
    toggleRefSettingsDropdown,
    closeRefSettingsDropdown,
    createNewRefFolder,
    deleteSelectedRefFolder,
    duplicateRefFolder,
    openRenameFolderModal,
    deepCopyRefImage,
    updateRecycleBadge,
    restoreRecycledPalette,
    deleteRecycledPalette,
    restoreRecycledFolder,
    deleteRecycledFolder,
    restoreRecycledImage,
    deleteRecycledImage,
    addSystemPaletteToLibrary,
    duplicateUserFolder,
    addSystemFolderFromExample,
    addSystemImageToLibrary
  };

  // Expose SAMPLE_RENDERERS for use by other modules (e.g., Recycle Bin rendering)
  window.AppLibrary.SAMPLE_RENDERERS = SAMPLE_RENDERERS;

})();
