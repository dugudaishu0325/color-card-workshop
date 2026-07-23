// ===== Color Card Workshop - Settings Module =====
// Contains: Settings modal, Recycle Bin UI, System Examples UI

(function() {
  'use strict';

  // ===== SYSTEM EXAMPLE SOURCE (permanent, NOT in state) =====
  // These two images live ONLY here. They are never written into
  // state.refImages / state.refFolders / recycleBin. The Library tab does not
  // know they exist; the Settings tab renders them directly from this module.
  const SYSTEM_EXAMPLE_IMAGES = [
    { id: 'ref-landscape', name: 'Geometric Landscape', kind: 'normal' },
    { id: 'ref-pixel',     name: 'Pixel Still Life',   kind: 'pixel' }
  ];

  const SYSTEM_EXAMPLE_FOLDER = {
    id: 'system-example-folder',
    name: 'System Default',
    imageIds: SYSTEM_EXAMPLE_IMAGES.map(i => i.id)
  };

  // ===== DRAWING FOR SYSTEM IMAGES =====
  // Moved out of library.js so the rendering of ref-* lives entirely in
  // settings.js. library.js never has to know how a system image looks.
  function drawLandscape(canvas, palette) {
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
    ctx.lineTo(w * 0.15, h * 0.4);
    ctx.lineTo(w * 0.35, h * 0.52);
    ctx.lineTo(w * 0.55, h * 0.38);
    ctx.lineTo(w * 0.75, h * 0.48);
    ctx.lineTo(w, h * 0.5);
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

  function drawPixelStillLife(canvas, palette) {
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

  // Render a system image by id. Returns the canvas so callers can do anything.
  function drawSystemImage(imgId, canvas, colors) {
    if (imgId === 'ref-landscape') {
      drawLandscape(canvas, colors);
    } else if (imgId === 'ref-pixel') {
      drawPixelStillLife(canvas, colors);
    }
    return canvas;
  }

  // Generate a data URL snapshot for a system image at the given size.
  function generateSystemImageDataURL(imgId, size, colors) {
    const px = size || 240;
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    drawSystemImage(imgId, canvas, colors || null);
    return canvas.toDataURL('image/png');
  }

  // ===== AppSystem — single public surface for system images =====
  // Anything outside settings.js that needs to know about ref-* goes through
  // this object. No direct access to the constants.
  window.AppSystem = {
    listImages: () => SYSTEM_EXAMPLE_IMAGES.slice(),
    getImage: (id) => SYSTEM_EXAMPLE_IMAGES.find(i => i.id === id) || null,
    getFolder: () => SYSTEM_EXAMPLE_FOLDER,
    drawToCanvas: drawSystemImage,
    generateDataURL: generateSystemImageDataURL,
    isSystemImageId: (id) => SYSTEM_EXAMPLE_IMAGES.some(i => i.id === id)
  };

  // ===== SETTINGS MODAL =====

  function openSettings() {
    document.getElementById('settingsModal').classList.add('open');
    const { updateRecycleBadge, renderRecyclePaletteList } = window.AppLibrary;
    updateRecycleBadge();
    renderRecyclePaletteList();
    switchRecycleTab('palette');
  }

  function toggleAccordion(id) {
    const body = document.getElementById(id);
    const header = document.querySelector('[data-target="' + id + '"]');
    const isOpen = !body.classList.contains('hidden');
    if (isOpen) {
      body.classList.add('hidden');
      header.classList.remove('open');
    } else {
      body.classList.remove('hidden');
      header.classList.add('open');
    }
  }

  // ===== RECYCLE BIN - PALETTE LIST =====

  function renderRecyclePaletteList() {
    const state = window.AppData.getState();
    const list = document.getElementById('recyclePaletteList');
    const palettes = state.recycleBin.filter(i => i.type === 'palette');
    if (palettes.length === 0) {
      list.innerHTML = '<p class="empty-hint">nothing here yet</p>';
      return;
    }
    list.innerHTML = '';
    palettes.forEach(item => {
      const row = document.createElement('div');
      row.className = 'recycle-item';

      const strip = document.createElement('div');
      strip.className = 'recycle-item-strip';
      item.colors.forEach(c => {
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.style.backgroundColor = c;
        strip.appendChild(dot);
      });

      const row2 = document.createElement('div');
      row2.className = 'recycle-item-row2';

      const infoCol = document.createElement('div');
      infoCol.className = 'recycle-item-info';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'recycle-item-name';
      nameSpan.textContent = item.name;

      const d = new Date(item.deletedAt);
      const dateSpan = document.createElement('span');
      dateSpan.className = 'recycle-item-meta';
      dateSpan.textContent = 'deleted ' + (d.getMonth() + 1) + '/' + d.getDate();

      infoCol.appendChild(nameSpan);
      infoCol.appendChild(dateSpan);

      const actions = document.createElement('div');
      actions.className = 'recycle-item-actions';

      const restoreBtn = document.createElement('button');
      restoreBtn.className = 'recycle-icon-btn restore';
      restoreBtn.dataset.id = item.id;
      restoreBtn.title = 'restore';
      restoreBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M2 6a4 4 0 1 1 1.2 2.9" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M2 9V6h3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'recycle-icon-btn delete';
      deleteBtn.dataset.id = item.id;
      deleteBtn.title = 'delete permanently';
      deleteBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

      actions.appendChild(restoreBtn);
      actions.appendChild(deleteBtn);

      row2.appendChild(infoCol);
      row2.appendChild(actions);
      row.appendChild(strip);
      row.appendChild(row2);
      list.appendChild(row);
    });

    list.onclick = (e) => {
      const btn = e.target.closest('.recycle-icon-btn.restore');
      if (btn) {
        const state = window.AppData.getState();
        const item = state.recycleBin.find(i => i.id === btn.dataset.id && i.type === 'palette');
        if (item) {
          window.AppLibrary.restoreRecycledPalette(item);
          renderRecyclePaletteList();
        }
        return;
      }
      const del = e.target.closest('.recycle-icon-btn.delete');
      if (del) {
        const state = window.AppData.getState();
        const item = state.recycleBin.find(i => i.id === del.dataset.id && i.type === 'palette');
        if (item) {
          window.AppLibrary.deleteRecycledPalette(item.id);
          renderRecyclePaletteList();
        }
      }
    };
  }

  // ===== RECYCLE BIN - IMAGE LIST =====

  function renderRecycleImageList() {
    const state = window.AppData.getState();
    const list = document.getElementById('recycleImageList');

    const items = [...state.recycleBin]
      .filter(i => i.type === 'folder' || i.type === 'image')
      .sort((a, b) => (a.deletedAt || 0) - (b.deletedAt || 0));

    if (items.length === 0) {
      list.innerHTML = '<p class="empty-hint">nothing here yet</p>';
      return;
    }

    list.innerHTML = '';

    items.forEach(item => {
      if (item.type === 'folder') {
        const card = document.createElement('div');
        card.className = 'recycle-folder-card';

        const header = document.createElement('div');
        header.className = 'recycle-folder-header';

        const expandIcon = document.createElement('span');
        expandIcon.className = 'folder-expand-icon';
        expandIcon.textContent = '\u25b6';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'recycle-folder-name';
        nameSpan.textContent = item.name;

        const folderImages = item.images || [];
        const countSpan = document.createElement('span');
        countSpan.className = 'recycle-folder-count';
        countSpan.textContent = folderImages.length + (folderImages.length === 1 ? ' image' : ' images');

        const d = new Date(item.deletedAt);
        const dateSpan = document.createElement('span');
        dateSpan.className = 'recycle-item-meta';
        dateSpan.textContent = 'deleted ' + (d.getMonth() + 1) + '/' + d.getDate();

        const actions = document.createElement('div');
        actions.className = 'recycle-item-actions';

        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'recycle-icon-btn restore';
        restoreBtn.dataset.folderId = item.id;
        restoreBtn.title = 'restore folder';
        restoreBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M2 6a4 4 0 1 1 1.2 2.9" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M2 9V6h3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'recycle-icon-btn delete';
        deleteBtn.dataset.folderId = item.id;
        deleteBtn.title = 'delete permanently';
        deleteBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

        actions.appendChild(restoreBtn);
        actions.appendChild(deleteBtn);

        header.appendChild(expandIcon);
        header.appendChild(nameSpan);
        header.appendChild(countSpan);
        header.appendChild(dateSpan);
        header.appendChild(actions);

        const children = document.createElement('div');
        children.className = 'recycle-folder-children';
        children.dataset.folderId = item.id;

        if (folderImages.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'empty-hint';
          empty.textContent = 'no images inside';
          children.appendChild(empty);
        } else {
          folderImages.forEach(img => {
            const row = document.createElement('div');
            row.className = 'recycle-image-item nested';

            // 对于 sample 图片，使用 canvas 渲染缩略图
            const isSampleImage = window.AppLibrary &&
              window.AppLibrary.SAMPLE_RENDERERS &&
              window.AppLibrary.SAMPLE_RENDERERS[img.id];

            if (isSampleImage) {
              const canvas = document.createElement('canvas');
              canvas.className = 'recycle-image-thumb';
              canvas.width = 80;
              canvas.height = 80;
              window.AppLibrary.SAMPLE_RENDERERS[img.id](canvas, null);
              row.appendChild(canvas);
            } else {
              const thumb = document.createElement('img');
              thumb.className = 'recycle-image-thumb';
              thumb.src = img.thumbData || img.data || '';
              thumb.onerror = () => { thumb.style.display = 'none'; };
              row.appendChild(thumb);
            }

            const infoCol = document.createElement('div');
            infoCol.className = 'recycle-image-info';

            const nameEl = document.createElement('div');
            nameEl.className = 'recycle-image-name';
            nameEl.textContent = img.name;

            infoCol.appendChild(nameEl);
            row.appendChild(infoCol);
            children.appendChild(row);
          });
        }

        card.appendChild(header);
        card.appendChild(children);
        list.appendChild(card);

        header.addEventListener('click', (e) => {
          if (e.target.closest('.recycle-icon-btn')) return;
          const open = children.classList.toggle('open');
          header.classList.toggle('open', open);
          expandIcon.textContent = open ? '\u25bc' : '\u25b6';
        });

      } else if (item.type === 'image') {
        const row = document.createElement('div');
        row.className = 'recycle-image-item';

        const thumb = document.createElement('img');
        thumb.className = 'recycle-image-thumb';
        thumb.src = item.thumbData || item.data || '';
        thumb.onerror = () => { thumb.style.display = 'none'; };

        const infoCol = document.createElement('div');
        infoCol.className = 'recycle-image-info';

        const nameEl = document.createElement('div');
        nameEl.className = 'recycle-image-name';
        nameEl.textContent = item.name;

        const d = new Date(item.deletedAt);
        const metaEl = document.createElement('div');
        metaEl.className = 'recycle-image-meta';
        metaEl.textContent = (item.folderName || 'Unknown folder') + ' \u2022 deleted ' + (d.getMonth() + 1) + '/' + d.getDate();

        infoCol.appendChild(nameEl);
        infoCol.appendChild(metaEl);

        const actions = document.createElement('div');
        actions.className = 'recycle-item-actions';

        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'recycle-icon-btn restore';
        restoreBtn.dataset.id = item.id;
        restoreBtn.title = 'restore';
        restoreBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M2 6a4 4 0 1 1 1.2 2.9" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M2 9V6h3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'recycle-icon-btn delete';
        deleteBtn.dataset.id = item.id;
        deleteBtn.title = 'delete permanently';
        deleteBtn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

        actions.appendChild(restoreBtn);
        actions.appendChild(deleteBtn);

        row.appendChild(thumb);
        row.appendChild(infoCol);
        row.appendChild(actions);
        list.appendChild(row);
      }
    });

    list.onclick = (e) => {
      const restoreFolderBtn = e.target.closest('.recycle-icon-btn.restore[data-folder-id]');
      if (restoreFolderBtn) {
        window.AppLibrary.restoreRecycledFolder(restoreFolderBtn.dataset.folderId);
        renderRecycleImageList();
        return;
      }

      const deleteFolderBtn = e.target.closest('.recycle-icon-btn.delete[data-folder-id]');
      if (deleteFolderBtn) {
        const state = window.AppData.getState();
        const folder = state.recycleBin.find(i => i.id === deleteFolderBtn.dataset.folderId && i.type === 'folder');
        if (!folder) return;
        const folderImages = folder.images || [];
        if (!confirm('permanently delete folder "' + folder.name + '" and its ' + folderImages.length + ' image(s)?')) return;
        window.AppLibrary.deleteRecycledFolder(deleteFolderBtn.dataset.folderId);
        renderRecycleImageList();
        return;
      }

      const restoreImgBtn = e.target.closest('.recycle-icon-btn.restore[data-id]');
      if (restoreImgBtn) {
        window.AppLibrary.restoreRecycledImage(restoreImgBtn.dataset.id);
        renderRecycleImageList();
        return;
      }

      const deleteImgBtn = e.target.closest('.recycle-icon-btn.delete[data-id]');
      if (deleteImgBtn) {
        window.AppLibrary.deleteRecycledImage(deleteImgBtn.dataset.id);
        renderRecycleImageList();
        return;
      }
    };
  }

  function switchRecycleTab(type) {
    document.querySelectorAll('.recycle-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.type === type);
    });
    document.getElementById('recyclePaletteList').classList.toggle('hidden', type !== 'palette');
    document.getElementById('recycleImageList').classList.toggle('hidden', type !== 'image');
    if (type === 'palette') {
      renderRecyclePaletteList();
    } else {
      renderRecycleImageList();
    }
  }

  // ===== SYSTEM EXAMPLES - PALETTES =====

  function renderSystemExamplePalettes() {
    const { DEFAULT_PALETTES } = window.AppData;
    const state = window.AppData.getState();
    const list = document.getElementById('examplePalettesList');
    list.innerHTML = '';
    DEFAULT_PALETTES.forEach(palette => {
      const row = document.createElement('div');
      row.className = 'restore-item';

      const strip = document.createElement('div');
      strip.className = 'restore-item-strip';
      palette.colors.forEach(c => {
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.style.backgroundColor = c;
        strip.appendChild(dot);
      });

      const row2 = document.createElement('div');
      row2.className = 'restore-item-row2';

      const infoCol = document.createElement('div');
      infoCol.className = 'restore-item-info';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'restore-item-name';
      nameSpan.textContent = palette.name;

      infoCol.appendChild(nameSpan);

      const actions = document.createElement('div');
      actions.className = 'restore-item-actions';

      const addBtn = document.createElement('button');
      addBtn.className = 'btn-restore';
      addBtn.dataset.id = palette.id;
      addBtn.textContent = 'add';

      actions.appendChild(addBtn);
      row2.appendChild(infoCol);
      row2.appendChild(actions);
      row.appendChild(strip);
      row.appendChild(row2);
      list.appendChild(row);
    });

    list.onclick = (e) => {
      const btn = e.target.closest('.btn-restore');
      if (!btn) return;
      const def = DEFAULT_PALETTES.find(d => d.id === btn.dataset.id);
      if (!def) return;
      window.AppLibrary.addSystemPaletteToLibrary(def);
      window.AppData.saveState();
      renderSystemExamplePalettes();
      window.AppLibrary.renderColorCards();
    };
  }

  // ===== SYSTEM EXAMPLES - FOLDERS =====

  function renderSystemExampleFolders() {
    const list = document.getElementById('exampleFoldersList');

    list.innerHTML = '';

    const folderItem = document.createElement('div');
    folderItem.className = 'example-folder-item';

    const folderHeader = document.createElement('div');
    folderHeader.className = 'example-folder-header';

    const expandIcon = document.createElement('span');
    expandIcon.className = 'folder-expand-icon';
    expandIcon.textContent = '\u25b6';

    const folderName = document.createElement('span');
    folderName.className = 'example-folder-name';
    folderName.textContent = SYSTEM_EXAMPLE_FOLDER.name;

    const addAllBtn = document.createElement('button');
    addAllBtn.className = 'example-folder-add-all';
    addAllBtn.textContent = '+ add all';
    addAllBtn.dataset.folderId = SYSTEM_EXAMPLE_FOLDER.id;

    folderHeader.appendChild(expandIcon);
    folderHeader.appendChild(folderName);
    folderHeader.appendChild(addAllBtn);

    const folderBody = document.createElement('div');
    folderBody.className = 'example-folder-body';

    // Render directly from SYSTEM_EXAMPLE_IMAGES — no state read.
    SYSTEM_EXAMPLE_IMAGES.forEach(img => {
      const imgRow = document.createElement('div');
      imgRow.className = 'example-image-item';

      const thumb = document.createElement('img');
      thumb.className = 'example-image-thumb';
      thumb.src = generateSystemImageDataURL(img.id, 80, null);
      thumb.onerror = () => { thumb.style.display = 'none'; };

      const nameSpan = document.createElement('span');
      nameSpan.className = 'example-image-name';
      nameSpan.textContent = img.name;

      const addBtn = document.createElement('button');
      addBtn.className = 'example-image-add';
      addBtn.dataset.imgId = img.id;
      addBtn.textContent = 'add';

      imgRow.appendChild(thumb);
      imgRow.appendChild(nameSpan);
      imgRow.appendChild(addBtn);
      folderBody.appendChild(imgRow);
    });

    folderItem.appendChild(folderHeader);
    folderItem.appendChild(folderBody);
    list.appendChild(folderItem);

    folderHeader.onclick = (e) => {
      if (e.target === addAllBtn) return;
      const isOpen = folderBody.classList.contains('open');
      folderBody.classList.toggle('open', !isOpen);
      folderHeader.classList.toggle('open', !isOpen);
    };

    addAllBtn.onclick = () => {
      window.AppLibrary.addSystemFolderFromExample();
      window.AppData.saveState();
      renderSystemExampleFolders();
    };

    folderBody.onclick = (e) => {
      const btn = e.target.closest('.example-image-add');
      if (!btn) return;
      const imgId = btn.dataset.imgId;
      window.AppLibrary.addSystemImageToLibrary(imgId, null);
      window.AppData.saveState();
      window.AppLibrary.renderRefFolderTabs();
      window.AppLibrary.renderRefImages();
    };
  }

  function switchExampleTab(type) {
    document.querySelectorAll('.example-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.type === type);
    });
    document.getElementById('examplePalettesList').classList.toggle('hidden', type !== 'palettes');
    document.getElementById('exampleFoldersList').classList.toggle('hidden', type !== 'folders');
    if (type === 'palettes') renderSystemExamplePalettes();
    else renderSystemExampleFolders();
  }

  // ===== BIND SETTINGS EVENTS =====

  function bindSettingsEvents() {
    document.getElementById('btnCloseSettings').addEventListener('click', () => {
      document.getElementById('settingsModal').classList.remove('open');
    });
    document.getElementById('settingsModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        document.getElementById('settingsModal').classList.remove('open');
      }
    });

    document.getElementById('settingsModal').addEventListener('click', (e) => {
      const header = e.target.closest('.accordion-header');
      if (header) {
        toggleAccordion(header.dataset.target);
      }
    });

    document.getElementById('settingsModal').addEventListener('click', (e) => {
      const tab = e.target.closest('.recycle-tab');
      if (tab) {
        switchRecycleTab(tab.dataset.type);
      }
    });

    document.getElementById('settingsModal').addEventListener('click', (e) => {
      const tab = e.target.closest('.example-tab');
      if (tab) {
        switchExampleTab(tab.dataset.type);
      }
    });
  }

  // ===== EXPORT =====
  window.AppSettings = {
    openSettings,
    toggleAccordion,
    renderRecyclePaletteList,
    renderRecycleImageList,
    switchRecycleTab,
    renderSystemExamplePalettes,
    renderSystemExampleFolders,
    switchExampleTab,
    bindSettingsEvents,
    SYSTEM_EXAMPLE_FOLDER
  };

})();
