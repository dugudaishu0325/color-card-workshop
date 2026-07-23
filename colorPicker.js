// ===== Color Card Workshop - Color Picker Modal =====

(function() {
  'use strict';

  // ===== COLOR PICKER STATE =====
  let colorPickerState = {
    currentColor: '#7BA5C4',
    hue: 207, sat: 50, light: 63,
    r: 123, g: 165, b: 196,
    c: 37, m: 16, y: 0, k: 23,
    activeTrigger: null
  };

  // ===== COLOR PICKER FUNCTIONS =====

  function openColorPickerModal(trigger, initialColor) {
    const { hexToRgb, rgbToHsl, rgbToCmyk } = window.AppUtils;
    colorPickerState.activeTrigger = trigger;
    colorPickerState.currentColor = initialColor;
    const rgb = hexToRgb(initialColor);
    colorPickerState.r = rgb.r;
    colorPickerState.g = rgb.g;
    colorPickerState.b = rgb.b;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    colorPickerState.hue = hsl.h;
    colorPickerState.sat = hsl.s;
    colorPickerState.light = hsl.l;
    colorPickerState.c = cmyk.c;
    colorPickerState.m = cmyk.m;
    colorPickerState.y = cmyk.y;
    colorPickerState.k = cmyk.k;
    document.getElementById('colorPickerModal').classList.add('open');
    drawColorPickerGradient();
    syncColorPickerInputs();
  }

  function closeColorPickerModal() {
    document.getElementById('colorPickerModal').classList.remove('open');
  }

  function confirmColorPickerModal() {
    const { rgbToHex } = window.AppUtils;
    const { AppCreateCard } = window;
    const { AppCreateImage } = window;
    const hex = rgbToHex(colorPickerState.r, colorPickerState.g, colorPickerState.b);
    const trigger = colorPickerState.activeTrigger;
    if (trigger === 'createCard') {
      AppCreateCard.setNewPaletteColor(hex);
    } else if (trigger === 'createImage') {
      AppCreateImage.setDrawColor(hex);
    } else if (trigger === 'editCard') {
      AppCreateCard.confirmEditColor(hex);
    }
    closeColorPickerModal();
  }

  function drawColorPickerGradient() {
    const { hslToRgb, rgbToHex } = window.AppUtils;
    const canvas = document.getElementById('colorPickerCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) {
        const h = (x / W) * 360;
        const l = 10 + (y / H) * 70;
        ctx.fillStyle = `hsl(${h}, 50%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const cursor = document.getElementById('pickerCursor');
    if (cursor) {
      cursor.style.left = ((colorPickerState.hue / 360) * W) + 'px';
      cursor.style.top = (((colorPickerState.light - 10) / 70) * H) + 'px';
      cursor.style.background = rgbToHex(colorPickerState.r, colorPickerState.g, colorPickerState.b);
    }
  }

  function syncColorPickerInputs() {
    const { rgbToHex } = window.AppUtils;
    const { r, g, b, hue, sat, light, c, m, y, k } = colorPickerState;
    const hex = rgbToHex(r, g, b);
    const set = (id, val) => { const el = document.getElementById(id); if (el) { el.value = val; } };
    const setSpan = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const preview = document.getElementById('cpmPreview');
    if (preview) preview.style.background = hex;
    const hexLabel = document.getElementById('cpmHex');
    if (hexLabel) hexLabel.textContent = hex.toUpperCase();
    const hexInput = document.getElementById('cpmHexInput');
    if (hexInput) hexInput.value = hex.toUpperCase();
    set('cpmR', r); setSpan('cpmRval', r);
    set('cpmG', g); setSpan('cpmGval', g);
    set('cpmB', b); setSpan('cpmBval', b);
    set('cpmH', hue); setSpan('cpmHval', hue);
    set('cpmS', sat); setSpan('cpmSval', sat);
    set('cpmL', light); setSpan('cpmLval', light);
    set('cpmC', c); setSpan('cpmCval', c);
    set('cpmM', m); setSpan('cpmMval', m);
    set('cpmY', y); setSpan('cpmYval', y);
    set('cpmK', k); setSpan('cpmKval', k);
  }

  function updateColorPickerFromRGB() {
    const { rgbToHsl, rgbToCmyk, rgbToHex } = window.AppUtils;
    const r = colorPickerState.r, g = colorPickerState.g, b = colorPickerState.b;
    const hsl = rgbToHsl(r, g, b);
    const cmyk = rgbToCmyk(r, g, b);
    colorPickerState.hue = hsl.h;
    colorPickerState.sat = hsl.s;
    colorPickerState.light = hsl.l;
    colorPickerState.c = cmyk.c; colorPickerState.m = cmyk.m;
    colorPickerState.y = cmyk.y; colorPickerState.k = cmyk.k;
    colorPickerState.currentColor = rgbToHex(r, g, b);
    drawColorPickerGradient();
    syncColorPickerInputs();
  }

  function updateColorPickerFromHSL() {
    const { hslToRgb, rgbToCmyk, rgbToHex } = window.AppUtils;
    const { hue, sat, light } = colorPickerState;
    const rgb = hslToRgb(hue, sat, light);
    colorPickerState.r = rgb.r; colorPickerState.g = rgb.g; colorPickerState.b = rgb.b;
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    colorPickerState.c = cmyk.c; colorPickerState.m = cmyk.m;
    colorPickerState.y = cmyk.y; colorPickerState.k = cmyk.k;
    colorPickerState.currentColor = rgbToHex(rgb.r, rgb.g, rgb.b);
    drawColorPickerGradient();
    syncColorPickerInputs();
  }

  function updateColorPickerFromHex(hex) {
    const { hexToRgb, rgbToHsl, rgbToCmyk } = window.AppUtils;
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    colorPickerState.r = rgb.r; colorPickerState.g = rgb.g; colorPickerState.b = rgb.b;
    colorPickerState.hue = hsl.h; colorPickerState.sat = hsl.s; colorPickerState.light = hsl.l;
    colorPickerState.c = cmyk.c; colorPickerState.m = cmyk.m;
    colorPickerState.y = cmyk.y; colorPickerState.k = cmyk.k;
    colorPickerState.currentColor = hex;
    drawColorPickerGradient();
    syncColorPickerInputs();
  }

  function updateColorPickerFromCMYK() {
    const { rgbToHex, rgbToHsl } = window.AppUtils;
    const { c, m, y, k } = colorPickerState;
    const r = Math.round(255 * (1 - c / 100) * (1 - k / 100));
    const g = Math.round(255 * (1 - m / 100) * (1 - k / 100));
    const b = Math.round(255 * (1 - y / 100) * (1 - k / 100));
    colorPickerState.r = r; colorPickerState.g = g; colorPickerState.b = b;
    const hsl = rgbToHsl(r, g, b);
    colorPickerState.hue = hsl.h; colorPickerState.sat = hsl.s; colorPickerState.light = hsl.l;
    colorPickerState.currentColor = rgbToHex(r, g, b);
    drawColorPickerGradient();
    syncColorPickerInputs();
  }

  // ===== EVENT BINDING =====

  function bindColorPickerModalEvents() {
    const { hslToRgb } = window.AppUtils;
    const canvas = document.getElementById('colorPickerCanvas');
    let dragging = false;
    function pickColor(e) {
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
      const y = Math.max(0, Math.min((e.clientY - rect.top) / rect.height, 1));
      colorPickerState.hue = Math.round(x * 360);
      colorPickerState.light = Math.round(10 + y * 70);
      colorPickerState.sat = 50;
      const rgb = hslToRgb(colorPickerState.hue, 50, colorPickerState.light);
      colorPickerState.r = rgb.r; colorPickerState.g = rgb.g; colorPickerState.b = rgb.b;
      const { rgbToCmyk, rgbToHex } = window.AppUtils;
      const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
      colorPickerState.c = cmyk.c; colorPickerState.m = cmyk.m;
      colorPickerState.y = cmyk.y; colorPickerState.k = cmyk.k;
      colorPickerState.currentColor = rgbToHex(rgb.r, rgb.g, rgb.b);
      drawColorPickerGradient();
      syncColorPickerInputs();
    }
    canvas.addEventListener('mousedown', e => { dragging = true; pickColor(e); });
    document.addEventListener('mousemove', e => { if (dragging) pickColor(e); });
    document.addEventListener('mouseup', () => { dragging = false; });

    document.querySelectorAll('.cpm-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.cpm-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.cpm-mode').forEach(m => m.classList.remove('active'));
        tab.classList.add('active');
        const panel = document.getElementById('mode-' + tab.dataset.cmode);
        if (panel) panel.classList.add('active');
      });
    });

    ['cpmR', 'cpmG', 'cpmB'].forEach(id => {
      document.getElementById(id).addEventListener('input', e => {
        const key = id.replace('cpm', '').toLowerCase();
        colorPickerState[key] = parseInt(e.target.value);
        updateColorPickerFromRGB();
      });
    });

    ['cpmH', 'cpmS', 'cpmL'].forEach(id => {
      document.getElementById(id).addEventListener('input', e => {
        const key = id.replace('cpm', '').toLowerCase();
        colorPickerState[key === 'h' ? 'hue' : key === 's' ? 'sat' : 'light'] = parseInt(e.target.value);
        updateColorPickerFromHSL();
      });
    });

    document.getElementById('cpmHexInput').addEventListener('change', e => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      updateColorPickerFromHex(val);
      e.target.value = val;
    });

    ['cpmC', 'cpmM', 'cpmY', 'cpmK'].forEach(id => {
      document.getElementById(id).addEventListener('input', e => {
        const key = id.replace('cpm', '').toLowerCase();
        colorPickerState[key] = parseInt(e.target.value);
        updateColorPickerFromCMYK();
      });
    });

    document.getElementById('colorPickerConfirm').addEventListener('click', confirmColorPickerModal);
    document.getElementById('colorPickerModalClose').addEventListener('click', closeColorPickerModal);
    document.querySelector('.cpm-backdrop').addEventListener('click', closeColorPickerModal);
  }

  // ===== EXPORT =====
  window.AppColorPicker = {
    openColorPickerModal,
    closeColorPickerModal,
    bindColorPickerModalEvents
  };

})();
