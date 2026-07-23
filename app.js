// ===== Color Card Workshop - Main Application =====

(function() {
  'use strict';

  // ===== GET MODULES =====
  const { loadState, cleanRecycleBin, generateSampleImages, initRefFolders } = window.AppData;

  // ===== INITIALIZATION =====

  function init() {
    loadState();
    const state = window.AppData.getState();

    if (state.palettes.length === 0) {
      state.palettes = JSON.parse(JSON.stringify(window.AppData.DEFAULT_PALETTES));
    }
    if (state.refImages.length === 0) {
      state.refImages = generateSampleImages();
    }

    initRefFolders();
    cleanRecycleBin();

    // Render all tabs
    window.AppLibrary.renderLibrary();
    window.AppCreateCard.renderCreateCardTab();
    window.AppCreateImage.renderCreateImageTab();

    // Bind all events
    bindGlobalEvents();
    window.AppColorPicker.bindColorPickerModalEvents();
    window.AppSettings.bindSettingsEvents();
    window.AppModals.bindModalEvents();
    window.AppCreateCard.bindCreateCardEvents();
    window.AppCreateImage.bindCreateImageEvents();

    window.AppData.saveState();
  }

  // ===== GLOBAL EVENT BINDING =====

  function bindGlobalEvents() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        window.AppData.getState().currentTab = tab;
        if (tab === 'library') {
          document.getElementById('tabLibrary').classList.add('active');
        } else if (tab === 'create-card') {
          document.getElementById('tabCreateCard').classList.add('active');
          window.AppCreateCard.renderCreateCardTab();
        } else if (tab === 'create-image') {
          document.getElementById('tabCreateImage').classList.add('active');
          window.AppCreateImage.renderCreateImageTab();
        }
      });
    });

    // Reference image selection + long-press for detail
    let refLongPressTimer = null;
    const refScroll = document.getElementById('refImagesScroll');
    refScroll.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.ref-img-card');
      if (!card) return;
      refLongPressTimer = setTimeout(() => {
        window.AppModals.openRefDetailModal(card.dataset.id);
      }, 500);
    });
    refScroll.addEventListener('pointerup', () => {
      clearTimeout(refLongPressTimer);
      refLongPressTimer = null;
    });
    refScroll.addEventListener('pointerleave', () => {
      clearTimeout(refLongPressTimer);
      refLongPressTimer = null;
    });
    refScroll.addEventListener('click', (e) => {
      if (refLongPressTimer) return;
      const card = e.target.closest('.ref-img-card');
      if (!card) return;
      const state = window.AppData.getState();
      const id = card.dataset.id;

      // 单选：再次点击同一张图 → 取消选中；否则清空其它、只保留这一张
      if (state.selectedRefImages.length === 1 && state.selectedRefImages[0] === id) {
        state.selectedRefImages = [];
        card.classList.remove('selected');
      } else {
        state.selectedRefImages = [id];
        document.querySelectorAll('#refImagesScroll .ref-img-card.selected').forEach(c => {
          c.classList.remove('selected');
        });
        card.classList.add('selected');
      }
    });

    // Color card: tap selects; long press opens edit modal (with move-cancel)
    let lpTimer = null;
    let lpStartX = 0, lpStartY = 0;
    let lpFired = false;
    const LP_MS = 500;
    const LP_MOVE_PX = 10;

    colorCardsList.addEventListener('pointerdown', (e) => {
      const strip = e.target.closest('.color-card-strip');
      if (!strip) return;
      lpFired = false;
      lpStartX = e.clientX;
      lpStartY = e.clientY;
      lpTimer = setTimeout(() => {
        lpFired = true;
        lpTimer = null;
        window.AppCreateCard.openEditModal(strip.dataset.id);
      }, LP_MS);
    });
    colorCardsList.addEventListener('pointermove', (e) => {
      if (!lpTimer) return;
      if (Math.abs(e.clientX - lpStartX) > LP_MOVE_PX ||
          Math.abs(e.clientY - lpStartY) > LP_MOVE_PX) {
        clearTimeout(lpTimer);
        lpTimer = null;
      }
    });
    colorCardsList.addEventListener('pointerup', () => {
      if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
    });
    colorCardsList.addEventListener('pointerleave', () => {
      if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
    });

    colorCardsList.addEventListener('click', (e) => {
      const strip = e.target.closest('.color-card-strip');
      if (!strip) return;
      if (lpFired) { lpFired = false; return; }

      const state = window.AppData.getState();
      const id = strip.dataset.id;
      state.selectedPalette = id;

      document.querySelectorAll('.color-card-strip').forEach(s => s.classList.remove('selected'));
      strip.classList.add('selected');

      // Apply palette to selected reference images
      if (state.selectedRefImages.length > 0) {
        state.selectedRefImages.forEach(imgId => {
          const imgObj = state.refImages.find(i => i.id === imgId);
          if (imgObj) {
            imgObj.appliedPalette = id;
          }
        });
        window.AppLibrary.renderRefImages();
        window.AppData.saveState();
      }
    });

    // Settings button
    document.getElementById('btnSettings').addEventListener('click', window.AppSettings.openSettings);

    // Ref settings gear button
    document.getElementById('btnRefSettings').addEventListener('click', (e) => {
      e.stopPropagation();
      window.AppLibrary.toggleRefSettingsDropdown();
    });
    document.addEventListener('click', window.AppLibrary.closeRefSettingsDropdown);

    document.getElementById('ddNewFolder').addEventListener('click', () => {
      window.AppLibrary.createNewRefFolder();
      window.AppLibrary.closeRefSettingsDropdown();
    });
    document.getElementById('ddDeleteFolder').addEventListener('click', () => {
      window.AppLibrary.deleteSelectedRefFolder();
      window.AppLibrary.closeRefSettingsDropdown();
    });
    document.getElementById('ddCopyFolder').addEventListener('click', () => {
      window.AppLibrary.duplicateRefFolder();
      window.AppLibrary.closeRefSettingsDropdown();
    });
  }

  // ===== START =====
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
