// ===== Color Card Workshop - Data & State =====

(function() {
  'use strict';

  // ===== STORAGE KEY =====
  const STORAGE_KEY = 'colorCardWorkshop';

  // ===== DEFAULT COLOR PALETTES =====
  const DEFAULT_PALETTES = [
    {
      id: 'default-sunset',
      name: 'golden hour',
      colors: ['#f4a261','#e76f51','#264653','#2a9d8f','#e9c46a','#606c38','#dda15e','#bc6c25'],
      isDefault: true
    },
    {
      id: 'default-ocean',
      name: 'deep ocean',
      colors: ['#03045e','#0077b6','#00b4d8','#90e0ef','#caf0f8','#48cae4','#023e8a','#0096c7'],
      isDefault: true
    },
    {
      id: 'default-forest',
      name: 'mossy woods',
      colors: ['#344e41','#3a5a40','#588157','#a3b18a','#dad7cd','#6b705c','#b5838d','#ffb4a2'],
      isDefault: true
    },
    {
      id: 'default-pastel',
      name: 'soft pastel',
      colors: ['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff'],
      isDefault: true
    },
    {
      id: 'default-mono',
      name: 'monochrome',
      colors: ['#f8f9fa','#e9ecef','#dee2e6','#ced4da','#adb5bd','#6c757d','#495057','#212529'],
      isDefault: true
    },
    {
      id: 'default-warm',
      name: 'autumn fire',
      colors: ['#6a040f','#9d0208','#d00000','#dc2f02','#e85d04','#f48c06','#faa307','#ffba08'],
      isDefault: true
    },
    {
      id: 'default-retro',
      name: 'retro pop',
      colors: ['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff924c','#c5dedd','#565264'],
      isDefault: true
    }
  ];

  // ===== STATE =====
  let state = {
    palettes: [],
    refImages: [],
    refFolders: [],
    currentRefFolder: null,
    recycleBin: [],
    selectedRefImages: [],
    selectedPalette: null,
    currentTab: 'library'
  };

  // ===== LOCAL STORAGE =====
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migration: remove legacy ref-* system images from user state.
        // These are now managed exclusively by settings.js (SYSTEM_EXAMPLE_IMAGES).
        const userImages = (parsed.refImages || []).filter(img =>
          img.id !== 'ref-landscape' && img.id !== 'ref-pixel'
        );
        state.palettes = parsed.palettes || [];
        state.refImages = userImages;
        // Clean any orphan ref-* ids from folders
        state.refFolders = (parsed.refFolders || []).map(f => ({
          ...f,
          imageIds: (f.imageIds || []).filter(id => id !== 'ref-landscape' && id !== 'ref-pixel')
        }));
        state.recycleBin = (parsed.recycleBin || []).filter(item =>
          !(item.type === 'image' && (item.id === 'ref-landscape' || item.id === 'ref-pixel'))
        );
        state.currentRefFolder = parsed.currentRefFolder || null;
        state.refImages.forEach(img => {
          if (!img.meta) {
            img.meta = { title: '', author: '', date: '', description: '' };
          }
        });
      }
    } catch(e) {
      console.warn('Could not load state', e);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        palettes: state.palettes,
        refImages: state.refImages,
        refFolders: state.refFolders,
        recycleBin: state.recycleBin,
        currentRefFolder: state.currentRefFolder
      }));
    } catch(e) {
      console.warn('Could not save state', e);
    }
  }

  function cleanRecycleBin() {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    state.recycleBin = state.recycleBin.filter(item => (now - item.deletedAt) < thirtyDays);
  }

  // ===== DEFAULT REFERENCE IMAGES =====

  // Sample images (in Library Sample folder, user can operate freely).
  // System example images (ref-*) live in settings.js as SYSTEM_EXAMPLE_IMAGES
  // and are never inserted into state.refImages.
  const SAMPLE_IMAGES = [
    { id: 'sample-landscape', name: 'Geometric Landscape', type: 'normal', data: null, baseData: null },
    { id: 'sample-pixel', name: 'Pixel Still Life', type: 'pixel', data: null, baseData: null }
  ];

  function generateSampleImages() {
    return SAMPLE_IMAGES.map(img => ({ ...img }));
  }

  function initRefFolders() {
    const existingNames = state.refFolders.map(f => f.name);
    // Create Sample folder if it doesn't exist (Sample is a normal user folder, can be deleted/renamed)
    if (!existingNames.includes('Sample')) {
      state.refFolders.push({
        id: 'folder-sample',
        name: 'Sample',
        imageIds: ['sample-landscape', 'sample-pixel']
      });
    }
    const assignedIds = state.refFolders.flatMap(f => f.imageIds);
    const unassigned = state.refImages
      .filter(img => !assignedIds.includes(img.id))
      .map(img => img.id);
    const existingIds = state.refFolders.map(f => f.id);
    if (!existingIds.includes('folder-uncategorized')) {
      state.refFolders.push({
        id: 'folder-uncategorized',
        name: 'Uncategorized',
        imageIds: unassigned
      });
    }
    if (!state.currentRefFolder || !state.refFolders.find(f => f.id === state.currentRefFolder)) {
      state.currentRefFolder = state.refFolders[0] ? state.refFolders[0].id : null;
    }
  }

  // ===== EXPORT =====
  window.AppData = {
    STORAGE_KEY,
    DEFAULT_PALETTES,
    getState: () => state,
    setState: (s) => { state = s; },
    loadState,
    saveState,
    cleanRecycleBin,
    generateSampleImages,
    initRefFolders
  };

})();
