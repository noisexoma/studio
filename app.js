(() => {
  'use strict';

  /* ---------- Константи ---------- */

  const BASE_COLORS = [
    { name: 'Білий', hex: '#FFFFFF' },
    { name: 'Кораловий', hex: '#FF6B45' },
    { name: 'Бурштиновий', hex: '#FFC53D' },
    { name: 'Лаймовий', hex: '#B8E94B' },
    { name: 'Смарагдовий', hex: '#2FBF71' },
    { name: "М'ятний", hex: '#3ECFAF' },
    { name: 'Небесний', hex: '#45B8F5' },
    { name: 'Індиго', hex: '#5B6CFF' },
    { name: 'Бузковий', hex: '#B28CFF' },
    { name: 'Рожевий', hex: '#FF7EB6' },
    { name: 'Червоний', hex: '#E5484D' },
    { name: 'Графітовий', hex: '#34332F' },
  ];

  const BASE = {
    color: '#FFFFFF',
    colorName: 'Білий',
  };

  const LINE_DEFAULTS = {
    length: 210,
    strokeWidth: 5,
    minStroke: 1,
    maxStroke: 24,
  };

  const STROKE_DEFAULTS = {
    width: 3,
    color: '#1D1C19',
  };

  const BACKGROUND_DEFAULTS = {
    filled: true,
    color: '#FFFFFF',
  };

  const BOX_DEFAULTS = {
    circle: { r: 64 },
    ellipse: { rx: 92, ry: 62 },
    rect: { rx: 88, ry: 62 },
  };

  const MIN_HALF = 10;
  const MIN_RECT_W = 24;
  const MIN_RECT_H = 22;
  const OPACITY_MIN = 10;
  const OPACITY_MAX = 100;
  const CUSTOM_SLOTS = 12;

  // Логічний розмір полотна фіксований і не залежить від розміру вікна чи екрана.
  const CANVAS_DEFAULT_SIZE = 800;
  const CANVAS_SIZES = Array.from({ length: 10 }, (_, index) => (index + 1) * 100);

  // Візуальний масштаб полотна: не змінює фактичні розміри полотна чи фігур.
  const ZOOM_DEFAULT = 100;
  const ZOOM_MIN = 10;
  const ZOOM_MAX = 300;
  const ZOOM_STEP = 10;

  // Безпечні відступи полотна: зверху та знизу залишаємо місце під підписи інтерфейсу.
  // Для малих розмірів полотна (100–500 px) відступи пропорційно зменшуються.
  const INSETS = { left: 40, right: 40, top: 82, bottom: 84 };
  const TRIANGLE_KEYS = ['A', 'B', 'C'];
  const TRAPEZOID_KEYS = ['A', 'B', 'C', 'D'];
  const LINE_KEYS = ['A', 'B'];
  const SNAP_DISTANCE = 5;
  const ARROW_STEP = 10;
  const ARROW_STEP_FINE = 1;

  const ARROW_VECTORS = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const EXPORT_SCALE = 2;

  /* ---------- DOM ---------- */

  const appEl = document.getElementById('app');
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('canvas');
  const backdropEl = document.getElementById('backdrop');
  const scene = document.getElementById('scene');
  const handlesEl = document.getElementById('handles');
  const snapMarker = document.getElementById('snapMarker');

  const colorBlock = document.getElementById('colorBlock');
  const colorName = document.getElementById('colorName');
  const hexLabel = document.getElementById('hexLabel');
  const colorOpenBtn = document.getElementById('colorOpenBtn');
  const paletteEl = document.getElementById('palette');
  const baseSwatchesEl = document.getElementById('baseSwatches');
  const recentSwatchesEl = document.getElementById('recentSwatches');
  const colorPicker = document.getElementById('colorPicker');
  const customColor = document.getElementById('customColor');

  const strokeRow = document.getElementById('strokeRow');
  const strokeBlock = document.getElementById('strokeBlock');
  const strokeColorName = document.getElementById('strokeColorName');
  const strokeOpenBtn = document.getElementById('strokeOpenBtn');
  const strokePaletteEl = document.getElementById('strokePalette');
  const strokeBaseSwatchesEl = document.getElementById('strokeBaseSwatches');
  const strokeRecentSwatchesEl = document.getElementById('strokeRecentSwatches');
  const strokeColorPicker = document.getElementById('strokeColorPicker');
  const strokeCustomColor = document.getElementById('strokeCustomColor');
  const strokeHex = document.getElementById('strokeHex');

  const bgRow = document.getElementById('bgRow');
  const bgTransparentBtn = document.getElementById('bgTransparentBtn');
  const bgFillBtn = document.getElementById('bgFillBtn');
  const bgState = document.getElementById('bgState');
  const bgPick = document.getElementById('bgPick');
  const bgColorPicker = document.getElementById('bgColorPicker');
  const bgSwatch = document.getElementById('bgSwatch');
  const canvasSizeSelect = document.getElementById('canvasSizeSelect');

  const posXEl = document.getElementById('posX');
  const posYEl = document.getElementById('posY');
  const resetBtn = document.getElementById('resetBtn');
  const exportBtn = document.getElementById('exportBtn');
  const exportXmlBtn = document.getElementById('exportXmlBtn');
  const importXmlBtn = document.getElementById('importXmlBtn');
  const importXmlInput = document.getElementById('importXmlInput');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const exitFullscreenBtn = document.getElementById('exitFullscreenBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const zoomLevelEl = document.getElementById('zoomLevel');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const a11yStatus = document.getElementById('a11yStatus');
  const toastEl = document.getElementById('toast');

  const selectionCard = document.getElementById('selection');
  const selectionSwatch = document.getElementById('selectionSwatch');
  const selectionName = document.getElementById('selectionName');
  const selectionCount = document.getElementById('selectionCount');
  const zUpBtn = document.getElementById('zUpBtn');
  const zDownBtn = document.getElementById('zDownBtn');
  const addTriangleBtn = document.getElementById('addTriangleBtn');
  const addTrapezoidBtn = document.getElementById('addTrapezoidBtn');
  const addLineBtn = document.getElementById('addLineBtn');
  const addCircleBtn = document.getElementById('addCircleBtn');
  const addEllipseBtn = document.getElementById('addEllipseBtn');
  const addRectBtn = document.getElementById('addRectBtn');
  const deleteBtn = document.getElementById('deleteBtn');
  const opacityRange = document.getElementById('opacityRange');
  const opacityOut = document.getElementById('opacityOut');
  const thicknessRow = document.getElementById('thicknessRow');
  const thicknessRange = document.getElementById('thicknessRange');
  const thicknessOut = document.getElementById('thicknessOut');
  const thicknessLabel = document.getElementById('thicknessLabel');

  /* ---------- Стан ---------- */

  // view.w × view.h — логічний розмір полотна (не залежить від розміру #stage).
  const view = { w: CANVAS_DEFAULT_SIZE, h: CANVAS_DEFAULT_SIZE };
  let zoomPercent = ZOOM_DEFAULT;

  // Масив shapes — це порядок шарів (від нижнього до верхнього).
  // triangle:  { type:'triangle', points:{A,B,C}, strokeWidth, strokeColor }
  // trapezoid: { type:'trapezoid', points:{A,B,C,D}, strokeWidth, strokeColor }
  // line:      { type:'line', points:{A,B}, strokeWidth }
  // circle / ellipse / rect: { type, cx, cy, rx, ry, strokeWidth, strokeColor } (для кола rx === ry)
  let shapes = [];
  let selectedId = null;
  let nextId = 0;
  let customColors = [];
  const background = { ...BACKGROUND_DEFAULTS };

  // id → { group, shadow, body, hit? } — вузли SVG, які синхронізуються зі списком фігур.
  const sceneNodes = new Map();
  const vertexEls = {};
  let handlesSignature = '';

  let paletteOpen = false;
  let activePalette = null;

  const fillPalette = {
    kind: 'fill',
    block: colorBlock,
    nameEl: colorName,
    hexEl: hexLabel,
    openBtn: colorOpenBtn,
    paletteEl,
    baseEl: baseSwatchesEl,
    recentEl: recentSwatchesEl,
    pickerEl: colorPicker,
    manualEl: customColor,
    defaultColor: '#ffffff',
  };

  const strokePalette = {
    kind: 'stroke',
    block: strokeBlock,
    nameEl: strokeColorName,
    hexEl: strokeHex,
    openBtn: strokeOpenBtn,
    paletteEl: strokePaletteEl,
    baseEl: strokeBaseSwatchesEl,
    recentEl: strokeRecentSwatchesEl,
    pickerEl: strokeColorPicker,
    manualEl: strokeCustomColor,
    defaultColor: STROKE_DEFAULTS.color.toLowerCase(),
  };

  const paletteControllers = [fillPalette, strokePalette];

  let fullscreenActive = false;
  // Камера перегляду: полотно показується в масштабі 1:1 (1 логічний px = 1 CSS px),
  // центрується в #stage, а якщо не вміщається — його можна панорамувати.
  let camera = { scale: 1, x: 0, y: 0, w: 0, h: 0, viewW: 0, viewH: 0 };
  let initialized = false;
  let activePointer = null;
  let mode = null; // 'move' | ключ ручки ('A', 'B', 'C', 'E', 'W', 'N', 'S', 'NE', ...)
  let drag = null;
  let announceTimer = 0;
  let toastTimer = 0;

  /* ---------- Математика ---------- */

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  function isPointsShape(shape) {
    return shape.type === 'triangle' || shape.type === 'trapezoid' || shape.type === 'line';
  }

  function keysFor(shape) {
    if (shape.type === 'line') return LINE_KEYS;
    if (shape.type === 'trapezoid') return TRAPEZOID_KEYS;
    return TRIANGLE_KEYS;
  }

  function getShape(id) {
    return shapes.find((shape) => shape.id === id) || null;
  }

  function selectedShape() {
    return getShape(selectedId);
  }

  function clonePoints(points, keys) {
    const copy = {};
    keys.forEach((key) => {
      copy[key] = { x: points[key].x, y: points[key].y };
    });
    return copy;
  }

  function boundsOf(points, keys) {
    const xs = keys.map((key) => points[key].x);
    const ys = keys.map((key) => points[key].y);
    return {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
    };
  }

  function shapeBounds(shape) {
    if (isPointsShape(shape)) return boundsOf(shape.points, keysFor(shape));
    return {
      left: shape.cx - shape.rx,
      right: shape.cx + shape.rx,
      top: shape.cy - shape.ry,
      bottom: shape.cy + shape.ry,
    };
  }

  function centroidOf(shape) {
    if (!isPointsShape(shape)) return { x: shape.cx, y: shape.cy };
    const keys = keysFor(shape);
    const sumX = keys.reduce((sum, key) => sum + shape.points[key].x, 0);
    const sumY = keys.reduce((sum, key) => sum + shape.points[key].y, 0);
    return { x: sumX / keys.length, y: sumY / keys.length };
  }

  function insetsFor(width, height) {
    const safeW = Math.max(1, Number(width) || 1);
    const safeH = Math.max(1, Number(height) || 1);
    return {
      left: Math.min(INSETS.left, safeW * 0.1),
      right: Math.min(INSETS.right, safeW * 0.1),
      top: Math.min(INSETS.top, safeH * 0.18),
      bottom: Math.min(INSETS.bottom, safeH * 0.18),
    };
  }

  function safeRectFor(width, height) {
    const w = Math.max(1, Number(width) || 1);
    const h = Math.max(1, Number(height) || 1);
    const ins = insetsFor(w, h);
    return {
      left: ins.left,
      top: ins.top,
      right: w - ins.right,
      bottom: h - ins.bottom,
      width: Math.max(1, w - ins.left - ins.right),
      height: Math.max(1, h - ins.top - ins.bottom),
    };
  }

  function safeRect() {
    return safeRectFor(view.w, view.h);
  }

  // Робоча область редагування — усе логічне полотно від краю до краю.
  // Безпечні відступи safeRect() лишаються лише для пропорційного вписування XML-імпорту.
  function canvasRect() {
    return {
      left: 0,
      top: 0,
      right: view.w,
      bottom: view.h,
      width: view.w,
      height: view.h,
    };
  }

  function translateShape(shape, dx, dy) {
    if (isPointsShape(shape)) {
      keysFor(shape).forEach((key) => {
        shape.points[key].x += dx;
        shape.points[key].y += dy;
      });
      return;
    }
    shape.cx += dx;
    shape.cy += dy;
  }

  // Обмежує зсув так, щоб прямокутник навколо фігури залишався в межах полотна.
  function clampDelta(value, min, max) {
    return max >= min ? clamp(value, min, max) : (min + max) / 2;
  }

  function clampShapeToRect(shape, safe) {
    const b = shapeBounds(shape);
    const dx = b.left < safe.left
      ? safe.left - b.left
      : b.right > safe.right
        ? safe.right - b.right
        : 0;
    const dy = b.top < safe.top
      ? safe.top - b.top
      : b.bottom > safe.bottom
        ? safe.bottom - b.bottom
        : 0;

    if (dx || dy) translateShape(shape, dx, dy);
  }

  function clampShapeToStage(shape) {
    clampShapeToRect(shape, canvasRect());
  }

  function translateShapeClamped(shape, dx, dy) {
    const safe = canvasRect();
    const b = shapeBounds(shape);
    const tx = clampDelta(dx, safe.left - b.left, safe.right - b.right);
    const ty = clampDelta(dy, safe.top - b.top, safe.bottom - b.bottom);
    if (tx || ty) translateShape(shape, tx, ty);
  }

  function scaleShape(shape, scale, origin) {
    if (isPointsShape(shape)) {
      keysFor(shape).forEach((key) => {
        shape.points[key].x = origin.x + (shape.points[key].x - origin.x) * scale;
        shape.points[key].y = origin.y + (shape.points[key].y - origin.y) * scale;
      });
      return;
    }
    shape.cx = origin.x + (shape.cx - origin.x) * scale;
    shape.cy = origin.y + (shape.cy - origin.y) * scale;
    shape.rx *= scale;
    shape.ry *= scale;
    if (shape.type === 'circle') {
      const r = Math.max(shape.rx, shape.ry);
      shape.rx = r;
      shape.ry = r;
    }
  }

  function pointsToAttr(points, keys) {
    return keys
      .map((key) => `${points[key].x.toFixed(2)},${points[key].y.toFixed(2)}`)
      .join(' ');
  }

  function rectEdges(shape) {
    const { cx, cy, rx, ry } = shape;
    const tl = { x: cx - rx, y: cy - ry };
    const tr = { x: cx + rx, y: cy - ry };
    const br = { x: cx + rx, y: cy + ry };
    const bl = { x: cx - rx, y: cy + ry };
    return [[tl, tr], [tr, br], [br, bl], [bl, tl]];
  }

  function edgesFor(shape) {
    if (shape.type === 'triangle' || shape.type === 'trapezoid') {
      const keys = keysFor(shape);
      return keys.map((key, index) => {
        const next = keys[(index + 1) % keys.length];
        return [shape.points[key], shape.points[next]];
      });
    }
    if (shape.type === 'rect') return rectEdges(shape);
    return [];
  }

  // Точки-орієнтири для примагнічування: вершини, кути, кардинальні точки та середини сторін.
  function snapPointsFor(shape) {
    if (isPointsShape(shape)) {
      return keysFor(shape).map((key) => shape.points[key]);
    }
    const { cx, cy, rx, ry } = shape;
    const east = { x: cx + rx, y: cy };
    const west = { x: cx - rx, y: cy };
    const north = { x: cx, y: cy - ry };
    const south = { x: cx, y: cy + ry };
    if (shape.type === 'rect') {
      return [
        { x: cx - rx, y: cy - ry },
        { x: cx + rx, y: cy - ry },
        { x: cx + rx, y: cy + ry },
        { x: cx - rx, y: cy + ry },
        east, west, north, south,
      ];
    }
    return [east, west, north, south];
  }

  // Ручки для перетягування обраної фігури.
  function getHandles(shape) {
    if (isPointsShape(shape)) {
      return keysFor(shape).map((key) => ({ key, x: shape.points[key].x, y: shape.points[key].y }));
    }
    const { cx, cy, rx, ry } = shape;
    if (shape.type === 'rect') {
      return [
        { key: 'NE', x: cx + rx, y: cy - ry },
        { key: 'SE', x: cx + rx, y: cy + ry },
        { key: 'SW', x: cx - rx, y: cy + ry },
        { key: 'NW', x: cx - rx, y: cy - ry },
      ];
    }
    return [
      { key: 'E', x: cx + rx, y: cy },
      { key: 'W', x: cx - rx, y: cy },
      { key: 'N', x: cx, y: cy - ry },
      { key: 'S', x: cx, y: cy + ry },
    ];
  }

  function shapeLabel(shape) {
    switch (shape.type) {
      case 'line':
        return 'Лінія';
      case 'circle':
        return 'Коло';
      case 'ellipse':
        return 'Овал';
      case 'rect':
        return 'Прямокутник';
      case 'trapezoid':
        return 'Трапеція';
      default:
        return 'Трикутник';
    }
  }

  function deleteLabel(shape) {
    switch (shape.type) {
      case 'line': return 'Лінію видалено.';
      case 'circle': return 'Коло видалено.';
      case 'ellipse': return 'Овал видалено.';
      case 'rect': return 'Прямокутник видалено.';
      case 'trapezoid': return 'Трапецію видалено.';
      default: return 'Трикутник видалено.';
    }
  }

  /* ---------- Колір ---------- */

  function normalizeHex(value, fallback = BASE.color) {
    let hex = String(value || '').trim().toUpperCase();
    if (!hex.startsWith('#')) hex = `#${hex}`;
    if (/^#[0-9A-F]{3}$/.test(hex)) {
      hex = `#${hex.slice(1).split('').map((char) => char + char).join('')}`;
    }
    return /^#[0-9A-F]{6}$/.test(hex) ? hex : fallback;
  }

  function presetFor(hex) {
    return BASE_COLORS.find((item) => item.hex === hex) || null;
  }

  function colorNameFor(hex) {
    const preset = presetFor(hex);
    return preset ? preset.name : 'Власний колір';
  }

  function hexToRgb(hex) {
    const value = parseInt(normalizeHex(hex).slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  }

  function luminance(hex) {
    const channels = hexToRgb(hex).map((channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function checkColor(hex) {
    return luminance(hex) > 0.34 ? '#1D1C19' : '#FFFFFF';
  }

  function announce(message) {
    window.clearTimeout(announceTimer);
    a11yStatus.textContent = '';
    announceTimer = window.setTimeout(() => {
      a11yStatus.textContent = message;
    }, 30);
  }

  function showToast(message) {
    if (!toastEl) return;
    window.clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  function notify(message) {
    announce(message);
    showToast(message);
  }

  /* ---------- Примагнічування ---------- */

  // Шукає найближчу ціль для точки, що перетягується:
  // - орієнтири всіх інших фігур (вершини, кути, кардинальні точки);
  // - для кінців ліній додатково найближчу точку на сторонах інших трикутників, трапецій і прямокутників.
  function findSnapTarget(shape, raw, allowEdges) {
    let best = null;

    const consider = (x, y) => {
      const distance = Math.hypot(x - raw.x, y - raw.y);
      if (distance <= SNAP_DISTANCE && (!best || distance < best.distance)) {
        best = { x, y, distance };
      }
    };

    shapes.forEach((other) => {
      if (other.id === shape.id) return;

      snapPointsFor(other).forEach((point) => consider(point.x, point.y));

      if (allowEdges) {
        edgesFor(other).forEach(([p1, p2]) => {
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const lengthSq = dx * dx + dy * dy;
          if (lengthSq < 0.0001) return;

          const t = clamp(((raw.x - p1.x) * dx + (raw.y - p1.y) * dy) / lengthSq, 0, 1);
          consider(p1.x + dx * t, p1.y + dy * t);
        });
      }
    });

    return best;
  }

  function showSnapMarker(point) {
    if (!point) {
      snapMarker.classList.remove('is-visible');
      return;
    }
    snapMarker.setAttribute('cx', point.x.toFixed(2));
    snapMarker.setAttribute('cy', point.y.toFixed(2));
    snapMarker.classList.add('is-visible');
  }

  /* ---------- Палітри кольорів ---------- */

  function isPaletteAllowed(controller) {
    const selected = selectedShape();
    if (!selected) return false;
    if (controller.kind === 'stroke') return selected.type !== 'line';
    return true;
  }

  function applyPaletteColor(controller, value, options = {}) {
    if (controller.kind === 'stroke') applyStrokeColor(value, options);
    else applyColor(value, options);
  }

  function makeSwatchButton(controller, hex, name, isCustom) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.color = hex;
    button.title = name;
    button.setAttribute('aria-label', `Колір: ${name.toLowerCase()}`);
    button.setAttribute('aria-pressed', 'false');
    button.style.setProperty('--swatch', hex);
    button.style.setProperty('--check', checkColor(hex));
    if (isCustom) button.dataset.custom = 'true';
    button.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.3 6.5 11.5 12.9 4.6"/></svg>';
    button.addEventListener('click', () => {
      applyPaletteColor(controller, hex, { remember: false });
      closePalette();
    });
    return button;
  }

  function buildBaseSwatches(controller) {
    const fragment = document.createDocumentFragment();
    BASE_COLORS.forEach((preset) => {
      fragment.appendChild(makeSwatchButton(controller, preset.hex, preset.name, false));
    });
    controller.baseEl.replaceChildren(fragment);
  }

  function buildRecentSwatches() {
    paletteControllers.forEach((controller) => {
      const fragment = document.createDocumentFragment();
      for (let index = 0; index < CUSTOM_SLOTS; index += 1) {
        const hex = customColors[index];
        if (hex) {
          fragment.appendChild(makeSwatchButton(controller, hex, `Власний колір ${hex}`, true));
        } else {
          const slot = document.createElement('span');
          slot.className = 'swatch-slot';
          slot.dataset.slot = String(index);
          slot.setAttribute('aria-hidden', 'true');
          fragment.appendChild(slot);
        }
      }
      controller.recentEl.replaceChildren(fragment);
    });
  }

  function addRecentCustomColor(hex) {
    if (presetFor(hex)) return;
    customColors = [hex, ...customColors.filter((item) => item !== hex)].slice(0, CUSTOM_SLOTS);
    buildRecentSwatches();
  }

  function updateControllerSwatches(controller, activeColor, enabled) {
    [controller.baseEl, controller.recentEl].forEach((container) => {
      container.querySelectorAll('.swatch').forEach((button) => {
        button.disabled = !enabled;
        const active = Boolean(enabled && activeColor && button.dataset.color === activeColor);
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    });

    controller.pickerEl.disabled = !enabled;
    controller.manualEl.classList.toggle('is-disabled', !enabled);
    controller.pickerEl.value = (activeColor || controller.defaultColor).toLowerCase();
  }

  function updateSwatchStates() {
    const selected = selectedShape();
    const fillEnabled = Boolean(selected);
    const strokeEnabled = Boolean(selected && selected.type !== 'line');
    const activeStroke = strokeEnabled ? (selected.strokeColor || STROKE_DEFAULTS.color) : null;

    updateControllerSwatches(fillPalette, fillEnabled ? selected.color : null, fillEnabled);
    updateControllerSwatches(strokePalette, activeStroke, strokeEnabled);
  }

  function openPalette(controller) {
    if (!isPaletteAllowed(controller)) return;
    if (paletteOpen) closePalette();
    paletteOpen = true;
    activePalette = controller;
    controller.paletteEl.hidden = false;
    controller.openBtn.setAttribute('aria-expanded', 'true');
    controller.block.classList.add('is-open');
  }

  function closePalette() {
    if (!paletteOpen) return;
    const controller = activePalette;
    paletteOpen = false;
    activePalette = null;
    if (!controller) return;
    controller.paletteEl.hidden = true;
    controller.openBtn.setAttribute('aria-expanded', 'false');
    controller.block.classList.remove('is-open');
  }

  function togglePalette(controller) {
    if (paletteOpen && activePalette === controller) closePalette();
    else openPalette(controller);
  }

  /* ---------- Фон полотна ---------- */

  function renderBackground() {
    const filled = background.filled;
    backdropEl.setAttribute('x', '0');
    backdropEl.setAttribute('y', '0');
    backdropEl.setAttribute('width', String(view.w));
    backdropEl.setAttribute('height', String(view.h));
    backdropEl.setAttribute('fill', filled ? background.color : 'none');
    backdropEl.style.display = filled ? '' : 'none';

    bgTransparentBtn.classList.toggle('is-active', !filled);
    bgTransparentBtn.setAttribute('aria-pressed', String(!filled));
    bgFillBtn.classList.toggle('is-active', filled);
    bgFillBtn.setAttribute('aria-pressed', String(filled));
    bgState.textContent = filled ? background.color : 'Прозорий';
    bgColorPicker.disabled = !filled;
    bgPick.classList.toggle('is-disabled', !filled);
    bgSwatch.style.setProperty('--pill-color', background.color);
    bgColorPicker.value = background.color.toLowerCase();
  }

  function setBackgroundFilled(filled) {
    const next = Boolean(filled);
    if (background.filled === next) return;
    background.filled = next;
    render();
    announce(next ? 'Фон полотна залито кольором.' : 'Фон полотна прозорий.');
  }

  function setBackgroundColor(value) {
    const hex = normalizeHex(value);
    if (background.color === hex) return;
    background.color = hex;
    background.filled = true;
    render();
  }

  /* ---------- SVG-сцена ---------- */

  function createSceneNode(shape) {
    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', 'shape-group');
    group.dataset.id = String(shape.id);
    group.dataset.type = shape.type;

    if (shape.type === 'line') {
      const shadow = document.createElementNS(SVG_NS, 'line');
      shadow.setAttribute('class', 'line-shadow');
      const hit = document.createElementNS(SVG_NS, 'line');
      hit.setAttribute('class', 'line-hit');
      const body = document.createElementNS(SVG_NS, 'line');
      body.setAttribute('class', 'line-body');
      group.append(shadow, hit, body);
      scene.appendChild(group);
      return { group, shadow, body, hit };
    }

    let tag = 'polygon';
    if (shape.type === 'circle') tag = 'circle';
    else if (shape.type === 'ellipse') tag = 'ellipse';
    else if (shape.type === 'rect') tag = 'rect';

    const shadow = document.createElementNS(SVG_NS, tag);
    shadow.setAttribute('class', 'shape-shadow');
    const body = document.createElementNS(SVG_NS, tag);
    body.setAttribute('class', 'shape-body');
    group.append(shadow, body);
    scene.appendChild(group);
    return { group, shadow, body };
  }

  // Прибирає вузли видалених фігур і шикує їх у порядку шарів (shapes[0] — найнижчий).
  function syncScene() {
    const existingIds = new Set(shapes.map((shape) => shape.id));

    for (const [id, node] of sceneNodes) {
      if (!existingIds.has(id)) {
        node.group.remove();
        sceneNodes.delete(id);
      }
    }

    shapes.forEach((shape) => {
      let node = sceneNodes.get(shape.id);
      if (!node) {
        node = createSceneNode(shape);
        sceneNodes.set(shape.id, node);
      }

      scene.appendChild(node.group);
      node.group.classList.toggle('is-selected', shape.id === selectedId);
      node.group.dataset.id = String(shape.id);
    });
  }

  function rebuildHandles(handles) {
    handlesEl.replaceChildren();
    Object.keys(vertexEls).forEach((key) => delete vertexEls[key]);
    const fragment = document.createDocumentFragment();
    handles.forEach(({ key }) => {
      const group = document.createElementNS(SVG_NS, 'g');
      group.setAttribute('class', 'vertex');
      group.dataset.vertex = key;
      const hit = document.createElementNS(SVG_NS, 'circle');
      hit.setAttribute('class', 'vertex-hit');
      hit.setAttribute('r', '20');
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('class', 'vertex-dot');
      dot.setAttribute('r', '8.5');
      group.append(hit, dot);
      fragment.appendChild(group);
      vertexEls[key] = { group };
    });
    handlesEl.appendChild(fragment);
  }

  function renderHandles(selected) {
    const handles = getHandles(selected);
    const signature = `${selected.id}:${selected.type}:${handles.map((handle) => handle.key).join(',')}`;
    if (signature !== handlesSignature) {
      handlesSignature = signature;
      rebuildHandles(handles);
    }

    handlesEl.style.display = '';
    handles.forEach(({ key, x, y }) => {
      const el = vertexEls[key];
      if (!el) return;
      el.group.style.display = '';
      el.group.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    });
  }

  function renderEmptySelection() {
    handlesEl.style.display = 'none';
    handlesSignature = '';

    posXEl.textContent = '—';
    posYEl.textContent = '—';

    colorBlock.classList.add('is-empty');
    colorBlock.style.setProperty('--current-color', 'transparent');
    colorName.textContent = 'Нічого не обрано';
    hexLabel.textContent = '—';
    colorOpenBtn.disabled = true;
    closePalette();
    updateSwatchStates();

    selectionCard.classList.add('is-empty');
    selectionSwatch.style.setProperty('--selection-color', 'transparent');
    selectionName.textContent = 'Нічого не обрано';
    selectionCount.textContent = '—';
    zUpBtn.disabled = true;
    zDownBtn.disabled = true;

    deleteBtn.disabled = true;
    deleteBtn.title = 'Спочатку оберіть фігуру';

    opacityRange.disabled = true;
    opacityRange.value = '100';
    opacityRange.style.setProperty('--fill', '100%');
    opacityOut.textContent = '—';
    thicknessRow.hidden = true;
    thicknessLabel.textContent = 'Товщина контуру';
    thicknessRange.disabled = true;
    thicknessRange.value = String(STROKE_DEFAULTS.width);
    thicknessRange.style.setProperty('--fill', '0%');
    thicknessRange.setAttribute('aria-label', 'Товщина контуру обраної фігури');
    thicknessOut.textContent = '—';

    strokeRow.hidden = true;
    strokeBlock.classList.add('is-empty');
    strokeBlock.style.setProperty('--current-color', 'transparent');
    strokeColorName.textContent = 'Нічого не обрано';
    strokeHex.textContent = '—';
    strokeOpenBtn.disabled = true;
    strokeColorPicker.disabled = true;
  }

  function renderShapeGeometry(shape, node) {
    node.group.style.setProperty('--shape-color', shape.color);
    node.group.style.setProperty('--shape-opacity', String(shape.opacity));
    if (shape.type !== 'line') {
      node.group.style.setProperty('--shape-stroke-color', shape.strokeColor || STROKE_DEFAULTS.color);
      node.group.style.setProperty('--shape-stroke-width', `${shape.strokeWidth || STROKE_DEFAULTS.width}px`);
    }

    if (shape.type === 'line') {
      const a = shape.points.A;
      const b = shape.points.B;
      const coords = {
        x1: a.x.toFixed(2),
        y1: a.y.toFixed(2),
        x2: b.x.toFixed(2),
        y2: b.y.toFixed(2),
      };
      [node.shadow, node.hit, node.body].forEach((el) => {
        Object.entries(coords).forEach(([name, value]) => el.setAttribute(name, value));
      });
      node.body.setAttribute('stroke-width', String(shape.strokeWidth));
      node.shadow.setAttribute('stroke-width', String(shape.strokeWidth));
      node.hit.setAttribute('stroke-width', String(Math.max(18, shape.strokeWidth + 14)));
      node.body.setAttribute('opacity', String(shape.opacity));
      return;
    }

    if (shape.type === 'triangle' || shape.type === 'trapezoid') {
      const points = pointsToAttr(shape.points, keysFor(shape));
      node.shadow.setAttribute('points', points);
      node.body.setAttribute('points', points);
      node.body.setAttribute('opacity', String(shape.opacity));
      return;
    }

    if (shape.type === 'circle') {
      const attrs = {
        cx: shape.cx.toFixed(2),
        cy: shape.cy.toFixed(2),
        r: shape.rx.toFixed(2),
      };
      [node.shadow, node.body].forEach((el) => {
        Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
      });
      node.body.setAttribute('opacity', String(shape.opacity));
      return;
    }

    if (shape.type === 'ellipse') {
      const attrs = {
        cx: shape.cx.toFixed(2),
        cy: shape.cy.toFixed(2),
        rx: shape.rx.toFixed(2),
        ry: shape.ry.toFixed(2),
      };
      [node.shadow, node.body].forEach((el) => {
        Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
      });
      node.body.setAttribute('opacity', String(shape.opacity));
      return;
    }

    // Прямокутник
    const attrs = {
      x: (shape.cx - shape.rx).toFixed(2),
      y: (shape.cy - shape.ry).toFixed(2),
      width: (shape.rx * 2).toFixed(2),
      height: (shape.ry * 2).toFixed(2),
    };
    [node.shadow, node.body].forEach((el) => {
      Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
    });
    node.body.setAttribute('opacity', String(shape.opacity));
  }

  function render() {
    shapes.forEach((shape) => {
      const node = sceneNodes.get(shape.id);
      if (node) renderShapeGeometry(shape, node);
    });

    renderBackground();
    updateSwatchStates();

    const selected = selectedShape();
    if (!selected) {
      renderEmptySelection();
      return;
    }

    handlesEl.style.display = '';
    renderHandles(selected);

    const bounds = shapeBounds(selected);
    const center = {
      x: (bounds.left + bounds.right) / 2,
      y: (bounds.top + bounds.bottom) / 2,
    };

    // Поки тягнемо вершину/ручку — показуємо її координати; коли обрана
    // вся фігура (або після відпускання ручки) — координати її центру.
    let readout = center;
    if (mode && drag && drag.shapeId === selected.id && mode !== 'move' && mode !== 'pan') {
      const activeHandle = getHandles(selected).find((handle) => handle.key === mode);
      if (activeHandle) readout = { x: activeHandle.x, y: activeHandle.y };
    }

    posXEl.textContent = String(Math.max(0, Math.round(readout.x))).padStart(3, '0');
    posYEl.textContent = String(Math.max(0, Math.round(readout.y))).padStart(3, '0');

    // Компактний блок кольору.
    colorBlock.classList.remove('is-empty');
    colorBlock.style.setProperty('--current-color', selected.color);
    colorName.textContent = selected.colorName;
    hexLabel.textContent = selected.color;
    colorOpenBtn.disabled = false;

    // Картка обраної фігури та порядок шарів.
    selectionCard.classList.remove('is-empty');
    selectionSwatch.style.setProperty('--selection-color', selected.color);
    selectionName.textContent = shapeLabel(selected);
    const layerIndex = shapes.indexOf(selected);
    selectionCount.textContent = `${layerIndex + 1} / ${shapes.length}`;
    zUpBtn.disabled = layerIndex >= shapes.length - 1;
    zDownBtn.disabled = layerIndex <= 0;
    zUpBtn.title = zUpBtn.disabled ? 'Фігура вже на передньому плані' : 'Підняти вище';
    zDownBtn.title = zDownBtn.disabled ? 'Фігура вже на задньому плані' : 'Опустити нижче';

    deleteBtn.disabled = false;
    deleteBtn.title = 'Видалити обрану фігуру (Delete)';

    // Прозорість і товщина лінії.
    const opacityPercent = Math.round(selected.opacity * OPACITY_MAX);
    opacityRange.disabled = false;
    opacityRange.value = String(opacityPercent);
    opacityRange.style.setProperty(
      '--fill',
      `${((opacityPercent - OPACITY_MIN) / (OPACITY_MAX - OPACITY_MIN)) * 100}%`,
    );
    opacityOut.textContent = `${opacityPercent}%`;

    const isLine = selected.type === 'line';
    const strokeWidth = isLine
      ? selected.strokeWidth
      : (selected.strokeWidth || STROKE_DEFAULTS.width);
    thicknessRow.hidden = false;
    thicknessRange.disabled = false;
    thicknessLabel.textContent = isLine ? 'Товщина лінії' : 'Товщина контуру';
    thicknessRange.setAttribute('aria-label', isLine ? 'Товщина обраної лінії' : 'Товщина контуру обраної фігури');
    thicknessRange.value = String(strokeWidth);
    thicknessRange.style.setProperty(
      '--fill',
      `${((strokeWidth - LINE_DEFAULTS.minStroke) / (LINE_DEFAULTS.maxStroke - LINE_DEFAULTS.minStroke)) * 100}%`,
    );
    thicknessOut.textContent = `${strokeWidth} px`;

    if (isLine) {
      strokeRow.hidden = true;
      strokeOpenBtn.disabled = true;
      strokeColorPicker.disabled = true;
      if (paletteOpen && activePalette === strokePalette) closePalette();
    } else {
      const strokeColor = selected.strokeColor || STROKE_DEFAULTS.color;
      strokeRow.hidden = false;
      strokeBlock.classList.remove('is-empty');
      strokeBlock.style.setProperty('--current-color', strokeColor);
      strokeColorName.textContent = colorNameFor(strokeColor);
      strokeHex.textContent = strokeColor;
      strokeOpenBtn.disabled = false;
      strokeColorPicker.disabled = false;
      strokeColorPicker.value = strokeColor.toLowerCase();
    }
  }

  /* ---------- Зміна властивостей ---------- */

  function applyColor(value, options = {}) {
    const selected = selectedShape();
    if (!selected) return;

    const hex = normalizeHex(value);
    const preset = presetFor(hex);
    selected.color = hex;
    selected.colorName = preset ? preset.name : 'Власний колір';

    if (options.remember) {
      addRecentCustomColor(hex);
    }
    render();
  }

  function applyStrokeColor(value, options = {}) {
    const selected = selectedShape();
    if (!selected || selected.type === 'line') return;

    const hex = normalizeHex(value, STROKE_DEFAULTS.color);
    selected.strokeColor = hex;
    if (options.remember) {
      addRecentCustomColor(hex);
    }
    render();
  }

  function setOpacity(value) {
    const selected = selectedShape();
    if (!selected) return;
    const percent = clamp(Math.round(Number(value) || OPACITY_MAX), OPACITY_MIN, OPACITY_MAX);
    selected.opacity = percent / OPACITY_MAX;
    render();
  }

  function setStrokeWidth(value) {
    const selected = selectedShape();
    if (!selected) return;
    const fallback = selected.type === 'line' ? LINE_DEFAULTS.strokeWidth : STROKE_DEFAULTS.width;
    selected.strokeWidth = clamp(
      Math.round(Number(value) || fallback),
      LINE_DEFAULTS.minStroke,
      LINE_DEFAULTS.maxStroke,
    );
    render();
  }

  /* ---------- Створення та вибір ---------- */

  // Колір останньої створеної фігури (найбільший id серед наявних).
  function colorOfLastCreated() {
    let latest = null;
    shapes.forEach((shape) => {
      if (!latest || shape.id > latest.id) latest = shape;
    });
    if (!latest) return { color: BASE.color, colorName: BASE.colorName };
    return { color: latest.color, colorName: colorNameFor(latest.color) };
  }

  // Шукає вільне місце для нової фігури: серед сітки позицій обирає
  // найближчу до центру, яка не перетинається з іншими фігурами.
  function findSpawnCenter(w, h) {
    const safe = canvasRect();
    const minX = safe.left + w / 2;
    const maxX = safe.right - w / 2;
    const minY = safe.top + h / 2;
    const maxY = safe.bottom - h / 2;
    const cols = 5;
    const rows = 5;
    const margin = 18;
    const existing = shapes.map(shapeBounds);
    const safeCenterX = (safe.left + safe.right) / 2;
    const safeCenterY = (safe.top + safe.bottom) / 2;
    const candidates = [];

    // Не притискаємо нову фігуру впритул до країв безпечної зони: залишаємо
    // запас, щоб її можна було одразу розтягнути за ручки в будь-який бік.
    const slackX = Math.min(40, Math.max(0, (maxX - minX) / 2));
    const slackY = Math.min(40, Math.max(0, (maxY - minY) / 2));
    const gridMinX = minX + slackX;
    const gridMaxX = maxX - slackX;
    const gridMinY = minY + slackY;
    const gridMaxY = maxY - slackY;

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = lerp(gridMinX, gridMaxX, col / (cols - 1));
        const y = lerp(gridMinY, gridMaxY, row / (rows - 1));

        let overlap = 0;
        existing.forEach((box) => {
          const overlapX = Math.min(x + w / 2 + margin, box.right) - Math.max(x - w / 2 - margin, box.left);
          const overlapY = Math.min(y + h / 2 + margin, box.bottom) - Math.max(y - h / 2 - margin, box.top);
          if (overlapX > 0 && overlapY > 0) overlap += overlapX * overlapY;
        });

        candidates.push({
          x,
          y,
          overlap,
          distance: Math.hypot(x - safeCenterX, y - safeCenterY),
        });
      }
    }

    candidates.sort((a, b) => {
      if (Math.abs(a.overlap - b.overlap) > 1) return a.overlap - b.overlap;
      return a.distance - b.distance;
    });

    return {
      x: clamp(candidates[0].x, safe.left + w / 2, safe.right - w / 2),
      y: clamp(candidates[0].y, safe.top + h / 2, safe.bottom - h / 2),
    };
  }

  function makeAddedTriangle() {
    const safe = canvasRect();
    const w = Math.min(safe.width, 196, Math.max(96, safe.width * 0.36));
    const h = Math.min(safe.height, 176, Math.max(90, safe.height * 0.36));
    const center = findSpawnCenter(w, h);
    const paint = colorOfLastCreated();

    nextId += 1;
    return {
      id: nextId,
      type: 'triangle',
      color: paint.color,
      colorName: paint.colorName,
      opacity: 1,
      strokeWidth: STROKE_DEFAULTS.width,
      strokeColor: STROKE_DEFAULTS.color,
      points: {
        A: { x: center.x - w / 2, y: center.y + h / 2 },
        B: { x: center.x + w / 2, y: center.y + h / 2 },
        C: { x: center.x, y: center.y - h / 2 },
      },
    };
  }

  function makeAddedTrapezoid() {
    const safe = canvasRect();
    const w = Math.min(safe.width, 196, Math.max(110, safe.width * 0.36));
    const h = Math.min(safe.height, 162, Math.max(96, safe.height * 0.34));
    const center = findSpawnCenter(w, h);
    const paint = colorOfLastCreated();
    const topW = w * 0.6;
    const top = center.y - h / 2;
    const bottom = center.y + h / 2;

    nextId += 1;
    return {
      id: nextId,
      type: 'trapezoid',
      color: paint.color,
      colorName: paint.colorName,
      opacity: 1,
      strokeWidth: STROKE_DEFAULTS.width,
      strokeColor: STROKE_DEFAULTS.color,
      points: {
        A: { x: center.x - w / 2, y: bottom },
        B: { x: center.x + w / 2, y: bottom },
        C: { x: center.x + topW / 2, y: top },
        D: { x: center.x - topW / 2, y: top },
      },
    };
  }

  function makeAddedLine() {
    const safe = canvasRect();
    const length = Math.min(safe.width, LINE_DEFAULTS.length, Math.max(100, safe.width * 0.5));
    const center = findSpawnCenter(length, 0);
    const paint = colorOfLastCreated();

    nextId += 1;
    return {
      id: nextId,
      type: 'line',
      color: paint.color,
      colorName: paint.colorName,
      opacity: 1,
      strokeWidth: LINE_DEFAULTS.strokeWidth,
      points: {
        A: { x: center.x - length / 2, y: center.y },
        B: { x: center.x + length / 2, y: center.y },
      },
    };
  }

  function makeAddedBox(type) {
    const safe = canvasRect();
    let rx;
    let ry;

    if (type === 'circle') {
      const r = Math.max(MIN_HALF, Math.min(BOX_DEFAULTS.circle.r, safe.width * 0.2, safe.height * 0.26));
      rx = r;
      ry = r;
    } else if (type === 'ellipse') {
      rx = Math.max(MIN_HALF, Math.min(BOX_DEFAULTS.ellipse.rx, safe.width * 0.26));
      ry = Math.max(MIN_HALF, Math.min(BOX_DEFAULTS.ellipse.ry, safe.height * 0.2));
    } else {
      rx = Math.max(MIN_HALF + 2, Math.min(BOX_DEFAULTS.rect.rx, safe.width * 0.25));
      ry = Math.max(MIN_HALF + 1, Math.min(BOX_DEFAULTS.rect.ry, safe.height * 0.2));
    }

    const center = findSpawnCenter(rx * 2, ry * 2);
    const paint = colorOfLastCreated();

    nextId += 1;
    return {
      id: nextId,
      type,
      color: paint.color,
      colorName: paint.colorName,
      opacity: 1,
      strokeWidth: STROKE_DEFAULTS.width,
      strokeColor: STROKE_DEFAULTS.color,
      cx: center.x,
      cy: center.y,
      rx,
      ry,
    };
  }

  function selectShape(id) {
    if (id === selectedId) return;
    if (id !== null && !getShape(id)) return;
    selectedId = id;
    closePalette();
    syncScene();
    render();
  }

  /* ---------- Дії з фігурами ---------- */

  function addShape(shape, announcement) {
    if (!initialized) return;
    finishDrag();
    closePalette();

    shapes.push(shape);
    selectedId = shape.id;
    syncScene();
    render();
    popShape(shape.id);
    announce(announcement);
  }

  function addTriangle() {
    addShape(makeAddedTriangle(), 'Додано новий трикутник. Його обрано.');
  }

  function addTrapezoid() {
    addShape(makeAddedTrapezoid(), 'Додано нову трапецію. Її обрано.');
  }

  function addLine() {
    addShape(makeAddedLine(), 'Додано нову лінію. Її обрано.');
  }

  function addCircle() {
    addShape(makeAddedBox('circle'), 'Додано коло. Його обрано.');
  }

  function addEllipse() {
    addShape(makeAddedBox('ellipse'), 'Додано овал. Його обрано.');
  }

  function addRect() {
    addShape(makeAddedBox('rect'), 'Додано прямокутник. Його обрано.');
  }

  function deleteSelected() {
    if (!initialized) return;
    const selected = selectedShape();
    if (!selected) return;

    finishDrag();
    closePalette();
    const index = shapes.indexOf(selected);
    shapes.splice(index, 1);
    selectedId = shapes.length ? shapes[Math.max(0, index - 1)].id : null;
    syncScene();
    render();
    announce(shapes.length ? deleteLabel(selected) : 'Фігуру видалено. Полотно порожнє.');
  }

  // direction: +1 — підняти вище (ближче до переднього плану), -1 — опустити нижче.
  function moveLayer(direction) {
    if (!initialized) return;
    const selected = selectedShape();
    if (!selected) return;
    const index = shapes.indexOf(selected);
    const target = index + direction;
    if (target < 0 || target >= shapes.length) return;

    finishDrag();
    [shapes[index], shapes[target]] = [shapes[target], shapes[index]];
    syncScene();
    render();
    announce(direction > 0 ? 'Фігуру піднято вище.' : 'Фігуру опущено нижче.');
  }

  function popShape(id) {
    if (typeof Element.prototype.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const node = sceneNodes.get(id);
    if (!node) return;

    node.group.animate(
      [
        { transform: 'scale(0.92)', opacity: 0.5 },
        { transform: 'scale(1.02)', opacity: 1, offset: 0.72 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    );
  }

  function resetAll() {
    if (!initialized) return;
    finishDrag();
    closePalette();

    shapes = [];
    selectedId = null;
    background.filled = BACKGROUND_DEFAULTS.filled;
    background.color = BACKGROUND_DEFAULTS.color;
    view.w = CANVAS_DEFAULT_SIZE;
    view.h = CANVAS_DEFAULT_SIZE;
    zoomPercent = ZOOM_DEFAULT;
    syncCanvasSizeControl();
    syncZoomControl();
    syncCanvasViewBox();
    updateCamera(true);
    syncScene();
    render();
    announce('Сцену скинуто: полотно порожнє.');
  }

  /* ---------- Експорт PNG ---------- */

  function exportShapeMarkup(shape, withShadow) {
    const opacity = shape.opacity;
    const shadowOpacity = opacity.toFixed(3);
    const parts = [];

    if (shape.type === 'line') {
      const a = shape.points.A;
      const b = shape.points.B;
      const coords = `x1="${a.x.toFixed(2)}" y1="${a.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}"`;
      const strokeWidth = shape.strokeWidth;
      if (withShadow) {
        parts.push(`<line ${coords} stroke="#1D1C19" stroke-opacity="0.17" stroke-width="${strokeWidth}" stroke-linecap="round" opacity="${shadowOpacity}" transform="translate(8 10)"/>`);
      }
      parts.push(`<line ${coords} stroke="${shape.color}" stroke-width="${strokeWidth}" stroke-linecap="round" opacity="${opacity}"/>`);
      return parts.join('');
    }

    const shadowAttrs = `fill="#1D1C19" fill-opacity="0.17" opacity="${shadowOpacity}" transform="translate(10 12)"`;
    const strokeColor = shape.strokeColor || STROKE_DEFAULTS.color;
    const strokeWidth = shape.strokeWidth || STROKE_DEFAULTS.width;
    const bodyAttrs = `fill="${shape.color}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round" opacity="${opacity}"`;
    let element;

    if (shape.type === 'triangle' || shape.type === 'trapezoid') {
      const points = pointsToAttr(shape.points, keysFor(shape));
      element = (attrs) => `<polygon points="${points}" ${attrs}/>`;
    } else if (shape.type === 'circle') {
      element = (attrs) => `<circle cx="${shape.cx.toFixed(2)}" cy="${shape.cy.toFixed(2)}" r="${shape.rx.toFixed(2)}" ${attrs}/>`;
    } else if (shape.type === 'ellipse') {
      element = (attrs) => `<ellipse cx="${shape.cx.toFixed(2)}" cy="${shape.cy.toFixed(2)}" rx="${shape.rx.toFixed(2)}" ry="${shape.ry.toFixed(2)}" ${attrs}/>`;
    } else {
      const x = (shape.cx - shape.rx).toFixed(2);
      const y = (shape.cy - shape.ry).toFixed(2);
      const w = (shape.rx * 2).toFixed(2);
      const h = (shape.ry * 2).toFixed(2);
      element = (attrs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
    }

    if (withShadow) parts.push(element(shadowAttrs));
    parts.push(element(bodyAttrs));
    return parts.join('');
  }

  function buildExportSvg() {
    const w = Math.max(1, view.w);
    const h = Math.max(1, view.h);
    const bgMarkup = background.filled
      ? `<rect x="0" y="0" width="${w}" height="${h}" fill="${background.color}"/>`
      : '';
    const inner = shapes
      .map((shape) => exportShapeMarkup(shape, shape.id === selectedId))
      .join('');
    return `<svg xmlns="${SVG_NS}" width="${Math.round(w * EXPORT_SCALE)}" height="${Math.round(h * EXPORT_SCALE)}" viewBox="0 0 ${w} ${h}">${bgMarkup}${inner}</svg>`;
  }

  function triggerDownload(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function exportPng() {
    if (!initialized) return;
    finishDrag();
    closePalette();

    const w = view.w;
    const h = view.h;
    if (w < 2 || h < 2) return;

    const svg = buildExportSvg();
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const out = document.createElement('canvas');
      out.width = Math.round(w * EXPORT_SCALE);
      out.height = Math.round(h * EXPORT_SCALE);
      const ctx = out.getContext('2d');
      ctx.clearRect(0, 0, out.width, out.height);
      ctx.drawImage(image, 0, 0, out.width, out.height);
      URL.revokeObjectURL(svgUrl);

      const finish = (pngBlob) => {
        if (!pngBlob) {
          announce('Не вдалося експортувати PNG.');
          return;
        }
        const pngUrl = URL.createObjectURL(pngBlob);
        triggerDownload(pngUrl, 'triangle-studio.png');
        window.setTimeout(() => URL.revokeObjectURL(pngUrl), 4000);
        announce(background.filled
          ? 'Полотно експортовано в PNG із залитим фоном.'
          : 'Полотно експортовано в PNG із прозорим фоном.');
      };

      if (typeof out.toBlob === 'function') {
        out.toBlob(finish, 'image/png');
      } else {
        try {
          triggerDownload(out.toDataURL('image/png'), 'triangle-studio.png');
          announce(background.filled
            ? 'Полотно експортовано в PNG із залитим фоном.'
            : 'Полотно експортовано в PNG із прозорим фоном.');
        } catch (error) {
          announce('Не вдалося експортувати PNG.');
        }
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      announce('Не вдалося експортувати PNG.');
    };

    image.src = svgUrl;
  }


  /* ---------- Експорт та імпорт схеми XML ---------- */

  function formatXmlNumber(value) {
    const rounded = Math.round(Number(value) * 1000) / 1000;
    return String(Object.is(rounded, -0) ? 0 : rounded);
  }

  function buildExportXml() {
    const w = Math.max(1, view.w);
    const h = Math.max(1, view.h);
    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<triangle-studio version="1" width="${formatXmlNumber(w)}" height="${formatXmlNumber(h)}">`,
      `  <background filled="${background.filled ? 'true' : 'false'}" color="${normalizeHex(background.color, BACKGROUND_DEFAULTS.color)}"/>`,
    ];

    if (!shapes.length) {
      lines.push('  <shapes/>');
      lines.push('</triangle-studio>');
      return `${lines.join('\n')}\n`;
    }

    lines.push('  <shapes>');
    shapes.forEach((shape) => {
      const opacity = formatXmlNumber(Number.isFinite(shape.opacity) ? shape.opacity : 1);
      const color = normalizeHex(shape.color, BASE.color);

      if (shape.type === 'line') {
        const width = formatXmlNumber(shape.strokeWidth || LINE_DEFAULTS.strokeWidth);
        lines.push(`    <shape type="line" fill="${color}" stroke-width="${width}" opacity="${opacity}">`);
        ['A', 'B'].forEach((key) => {
          const point = shape.points[key];
          lines.push(`      <point key="${key}" x="${formatXmlNumber(point.x)}" y="${formatXmlNumber(point.y)}"/>`);
        });
        lines.push('    </shape>');
        return;
      }

      const strokeColor = normalizeHex(shape.strokeColor, STROKE_DEFAULTS.color);
      const strokeWidth = formatXmlNumber(shape.strokeWidth || STROKE_DEFAULTS.width);
      const common = `fill="${color}" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"`;

      if (shape.type === 'triangle' || shape.type === 'trapezoid') {
        lines.push(`    <shape type="${shape.type}" ${common}>`);
        keysFor(shape).forEach((key) => {
          const point = shape.points[key];
          lines.push(`      <point key="${key}" x="${formatXmlNumber(point.x)}" y="${formatXmlNumber(point.y)}"/>`);
        });
        lines.push('    </shape>');
        return;
      }

      if (shape.type === 'circle') {
        lines.push(`    <shape type="circle" ${common} cx="${formatXmlNumber(shape.cx)}" cy="${formatXmlNumber(shape.cy)}" r="${formatXmlNumber(shape.rx)}"/>`);
        return;
      }

      const sizeAttrs = `cx="${formatXmlNumber(shape.cx)}" cy="${formatXmlNumber(shape.cy)}" rx="${formatXmlNumber(shape.rx)}" ry="${formatXmlNumber(shape.ry)}"`;
      lines.push(`    <shape type="${shape.type}" ${common} ${sizeAttrs}/>`);
    });
    lines.push('  </shapes>');
    lines.push('</triangle-studio>');
    return `${lines.join('\n')}\n`;
  }

  function exportXml() {
    if (!initialized) return;
    finishDrag();
    closePalette();

    try {
      const xml = buildExportXml();
      const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, 'triangle-studio.xml');
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      notify(`Схему експортовано в XML (фігур: ${shapes.length}).`);
    } catch (error) {
      notify('Не вдалося експортувати схему в XML.');
    }
  }

  function firstXmlChild(parent, localName) {
    return Array.from(parent.children).find((el) => el.localName === localName) || null;
  }

  function readXmlNumber(el, name, fallback) {
    const raw = el.getAttribute(name);
    if (raw === null || raw.trim() === '') {
      if (fallback !== undefined) return fallback;
      throw new Error(`відсутнє значення ${name}`);
    }
    const value = Number(raw.trim());
    if (!Number.isFinite(value)) throw new Error(`некоректне число ${name}`);
    return value;
  }

  function parseXmlPoint(el, where) {
    if (el.localName !== 'point') {
      throw new Error(`${where}: очікувалися точки <point>`);
    }
    const key = (el.getAttribute('key') || '').trim();
    if (!key) throw new Error(`${where}: у точки не вказано key`);
    return {
      key,
      x: readXmlNumber(el, 'x'),
      y: readXmlNumber(el, 'y'),
    };
  }

  function parseXmlScene(text) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('файл порожній');

    let doc;
    try {
      doc = new DOMParser().parseFromString(text, 'application/xml');
    } catch (error) {
      throw new Error('файл містить синтаксичну помилку XML');
    }

    const root = doc && doc.documentElement;
    if (!root || doc.getElementsByTagName('parsererror').length) {
      throw new Error('файл містить синтаксичну помилку XML');
    }
    if (root.localName !== 'triangle-studio') {
      throw new Error('очікувався файл схеми Трикутника');
    }

    const version = (root.getAttribute('version') || '1').trim();
    if (version !== '1') throw new Error(`непідтримувана версія схеми (${version.slice(0, 16)})`);

    const width = readXmlNumber(root, 'width');
    const height = readXmlNumber(root, 'height');
    if (!(width > 0) || !(height > 0)) throw new Error('некоректні розміри полотна');

    const backgroundEl = firstXmlChild(root, 'background');
    const nextBackground = { ...BACKGROUND_DEFAULTS };
    if (backgroundEl) {
      const filledAttr = (backgroundEl.getAttribute('filled') || '').trim().toLowerCase();
      if (filledAttr === 'true' || filledAttr === '1') nextBackground.filled = true;
      else if (filledAttr === '' || filledAttr === 'false' || filledAttr === '0') nextBackground.filled = false;
      else throw new Error('некоректне значення background.filled');
      nextBackground.color = normalizeHex(
        backgroundEl.getAttribute('color'),
        BACKGROUND_DEFAULTS.color,
      );
    }

    const shapesEl = firstXmlChild(root, 'shapes');
    if (!shapesEl) throw new Error('у файлі відсутній блок <shapes>');

    const nextShapes = [];
    Array.from(shapesEl.children).forEach((el, index) => {
      const where = `фігура ${index + 1}`;
      if (el.localName !== 'shape') {
        throw new Error(`${where}: невідомий елемент <${el.localName}>`);
      }

      const type = (el.getAttribute('type') || '').trim();
      const color = normalizeHex(el.getAttribute('fill'), BASE.color);
      const opacity = clamp(readXmlNumber(el, 'opacity', 1), OPACITY_MIN / OPACITY_MAX, 1);
      const rawStrokeWidth = readXmlNumber(
        el,
        'stroke-width',
        type === 'line' ? LINE_DEFAULTS.strokeWidth : STROKE_DEFAULTS.width,
      );
      const strokeWidth = clamp(
        Math.round(rawStrokeWidth),
        LINE_DEFAULTS.minStroke,
        LINE_DEFAULTS.maxStroke,
      );

      if (type === 'line' || type === 'triangle' || type === 'trapezoid') {
        const keys = type === 'line'
          ? ['A', 'B']
          : type === 'triangle'
            ? ['A', 'B', 'C']
            : ['A', 'B', 'C', 'D'];
        const byKey = {};
        Array.from(el.children).forEach((child) => {
          const point = parseXmlPoint(child, where);
          if (!keys.includes(point.key)) throw new Error(`${where}: зайва точка ${point.key}`);
          if (byKey[point.key]) throw new Error(`${where}: повторюється точка ${point.key}`);
          byKey[point.key] = { x: point.x, y: point.y };
        });
        const points = {};
        keys.forEach((key) => {
          if (!byKey[key]) throw new Error(`${where}: відсутня точка ${key}`);
          points[key] = byKey[key];
        });

        if (type === 'line') {
          nextShapes.push({
            type,
            color,
            colorName: colorNameFor(color),
            opacity,
            strokeWidth,
            points,
          });
        } else {
          nextShapes.push({
            type,
            color,
            colorName: colorNameFor(color),
            opacity,
            strokeWidth,
            strokeColor: normalizeHex(el.getAttribute('stroke'), STROKE_DEFAULTS.color),
            points,
          });
        }
        return;
      }

      if (type === 'circle' || type === 'ellipse' || type === 'rect') {
        if (el.children.length) throw new Error(`${where}: зайві вкладені елементи`);
        const cx = readXmlNumber(el, 'cx');
        const cy = readXmlNumber(el, 'cy');
        let rx;
        let ry;
        if (type === 'circle') {
          rx = readXmlNumber(el, 'r');
          ry = rx;
        } else {
          rx = readXmlNumber(el, 'rx');
          ry = readXmlNumber(el, 'ry');
        }
        if (!(rx > 0) || !(ry > 0)) throw new Error(`${where}: некоректний розмір`);

        nextShapes.push({
          type,
          color,
          colorName: colorNameFor(color),
          opacity,
          strokeWidth,
          strokeColor: normalizeHex(el.getAttribute('stroke'), STROKE_DEFAULTS.color),
          cx,
          cy,
          rx,
          ry,
        });
        return;
      }

      throw new Error(`${where}: невідомий тип фігури "${type.slice(0, 32)}"`);
    });

    return {
      width,
      height,
      background: nextBackground,
      shapes: nextShapes,
    };
  }

  function fitShapeToSafe(shape, safe) {
    const bounds = shapeBounds(shape);
    const width = bounds.right - bounds.left;
    const height = bounds.bottom - bounds.top;
    let scale = 1;
    if (width > safe.width && width > 0) scale = Math.min(scale, safe.width / width);
    if (height > safe.height && height > 0) scale = Math.min(scale, safe.height / height);
    if (scale < 1) scaleShape(shape, scale, centroidOf(shape));
    clampShapeToRect(shape, safe);
  }

  // Вписує фігуру з безпечної зони джерела (srcW × srcH) у безпечну зону
  // полотна-призначення (dstW × dstH) зі збереженням пропорцій.
  // За однакових розмірів полотна координати збігаються.
  function remapShapeBetween(shape, srcW, srcH, dstW, dstH) {
    const srcSafe = safeRectFor(srcW, srcH);
    const dstSafe = safeRectFor(dstW, dstH);
    const scale = Math.min(dstSafe.width / srcSafe.width, dstSafe.height / srcSafe.height);
    const srcCx = (srcSafe.left + srcSafe.right) / 2;
    const srcCy = (srcSafe.top + srcSafe.bottom) / 2;
    const dstCx = (dstSafe.left + dstSafe.right) / 2;
    const dstCy = (dstSafe.top + dstSafe.bottom) / 2;
    const mapX = (x) => (x - srcCx) * scale + dstCx;
    const mapY = (y) => (y - srcCy) * scale + dstCy;

    if (isPointsShape(shape)) {
      keysFor(shape).forEach((key) => {
        shape.points[key].x = mapX(shape.points[key].x);
        shape.points[key].y = mapY(shape.points[key].y);
      });
    } else {
      shape.cx = mapX(shape.cx);
      shape.cy = mapY(shape.cy);
      shape.rx *= scale;
      shape.ry *= scale;
    }

    fitShapeToSafe(shape, dstSafe);
  }

  function remapImportedShape(shape, sourceW, sourceH) {
    remapShapeBetween(shape, sourceW, sourceH, view.w, view.h);
  }

  function importXmlText(text) {
    const parsed = parseXmlScene(text);
    finishDrag();
    closePalette();

    const imported = parsed.shapes.map((shape) => {
      nextId += 1;
      const copy = { ...shape, id: nextId };
      if (shape.points) copy.points = clonePoints(shape.points, keysFor(shape));
      remapImportedShape(copy, parsed.width, parsed.height);
      return copy;
    });

    shapes = imported;
    selectedId = null;
    background.filled = parsed.background.filled;
    background.color = parsed.background.color;
    syncScene();
    render();

    notify(
      imported.length
        ? `Імпортовано схему: фігур — ${imported.length}.`
        : 'Імпортовано порожню схему.',
    );
  }

  function readImportFile(file) {
    if (typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('не вдалося прочитати файл'));
      reader.readAsText(file);
    });
  }

  async function handleImportXmlFile(file) {
    try {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) throw new Error('файл завеликий');
      const text = await readImportFile(file);
      importXmlText(text);
    } catch (error) {
      const reason = error && error.message ? error.message : 'невідома помилка';
      notify(`Не вдалося імпортувати схему: ${reason}.`);
    }
  }

  /* ---------- Камера полотна та повний екран ---------- */

  const FS_VARS = ['--fs-scale', '--fs-x', '--fs-y', '--fs-w', '--fs-h', '--fs-grid', '--fs-grid-x', '--fs-grid-y'];

  function isCameraPannable() {
    return camera.w > camera.viewW + 0.5 || camera.h > camera.viewH + 0.5;
  }

  function writeCameraVars() {
    const gridSize = parseFloat(getComputedStyle(stage).getPropertyValue('--grid-size')) || 24;
    const gridOffset = parseFloat(getComputedStyle(stage).getPropertyValue('--grid-offset')) || 12;
    appEl.style.setProperty('--view-scale', camera.scale.toFixed(6));
    appEl.style.setProperty('--view-x', `${camera.x.toFixed(2)}px`);
    appEl.style.setProperty('--view-y', `${camera.y.toFixed(2)}px`);
    appEl.style.setProperty('--view-w', `${camera.w.toFixed(2)}px`);
    appEl.style.setProperty('--view-h', `${camera.h.toFixed(2)}px`);
    appEl.style.setProperty('--view-grid', `${(gridSize * camera.scale).toFixed(2)}px`);
    appEl.style.setProperty('--view-grid-x', `${(camera.x + gridOffset * camera.scale).toFixed(2)}px`);
    appEl.style.setProperty('--view-grid-y', `${(camera.y + gridOffset * camera.scale).toFixed(2)}px`);

    if (fullscreenActive) {
      // Аліаси для повноекранних правил CSS (і сумісності з попередніми стилями).
      appEl.style.setProperty('--fs-scale', camera.scale.toFixed(6));
      appEl.style.setProperty('--fs-x', `${camera.x.toFixed(2)}px`);
      appEl.style.setProperty('--fs-y', `${camera.y.toFixed(2)}px`);
      appEl.style.setProperty('--fs-w', `${camera.w.toFixed(2)}px`);
      appEl.style.setProperty('--fs-h', `${camera.h.toFixed(2)}px`);
      appEl.style.setProperty('--fs-grid', `${(gridSize * camera.scale).toFixed(2)}px`);
      appEl.style.setProperty('--fs-grid-x', `${(camera.x + gridOffset * camera.scale).toFixed(2)}px`);
      appEl.style.setProperty('--fs-grid-y', `${(camera.y + gridOffset * camera.scale).toFixed(2)}px`);
    }

    stage.classList.toggle('is-pannable', isCameraPannable());
  }

  function clearFullscreenVars() {
    FS_VARS.forEach((name) => appEl.style.removeProperty(name));
  }

  function clampPanAxis(offset, viewportSize, contentSize) {
    if (contentSize <= viewportSize + 0.5) return (viewportSize - contentSize) / 2;
    return clamp(offset, viewportSize - contentSize, 0);
  }

  function syncZoomControl() {
    if (zoomLevelEl) zoomLevelEl.textContent = `${zoomPercent}%`;
    if (zoomOutBtn) zoomOutBtn.disabled = zoomPercent <= ZOOM_MIN;
    if (zoomInBtn) zoomInBtn.disabled = zoomPercent >= ZOOM_MAX;
    if (zoomResetBtn) {
      zoomResetBtn.title = zoomPercent === ZOOM_DEFAULT
        ? 'Масштаб 100%'
        : `Повернути масштаб 100% (зараз ${zoomPercent}%)`;
      zoomResetBtn.setAttribute(
        'aria-label',
        `Поточний масштаб ${zoomPercent}%. Натисніть, щоб повернути 100%.`,
      );
    }
  }

  function setZoom(percent) {
    if (!initialized) return;
    const numeric = Number(percent);
    if (!Number.isFinite(numeric)) return;
    const next = clamp(
      Math.round(numeric / ZOOM_STEP) * ZOOM_STEP,
      ZOOM_MIN,
      ZOOM_MAX,
    );
    if (next === zoomPercent) {
      syncZoomControl();
      return;
    }
    finishDrag();
    zoomPercent = next;
    updateCamera(true);
    syncZoomControl();
    announce(`Масштаб полотна: ${zoomPercent}%.`);
  }

  // Полотно показується у фактичному масштабі 1:1 (1 логічний px = 1 CSS px),
  // помноженому на візуальний масштаб. Якщо воно більше за видиму область #stage,
  // зсув можна змінювати панорамуванням.
  function updateCamera(resetPan = false) {
    const viewW = Math.max(1, stage.clientWidth);
    const viewH = Math.max(1, stage.clientHeight);
    const scale = zoomPercent / 100;
    const width = Math.max(1, view.w) * scale;
    const height = Math.max(1, view.h) * scale;
    const x = clampPanAxis(resetPan ? (viewW - width) / 2 : camera.x, viewW, width);
    const y = clampPanAxis(resetPan ? (viewH - height) / 2 : camera.y, viewH, height);
    camera = { scale, x, y, w: width, h: height, viewW, viewH };
    writeCameraVars();
  }

  function setCameraPan(x, y) {
    const nextX = clampPanAxis(x, camera.viewW, camera.w);
    const nextY = clampPanAxis(y, camera.viewH, camera.h);
    if (nextX === camera.x && nextY === camera.y) return;
    camera.x = nextX;
    camera.y = nextY;
    writeCameraVars();
  }

  function setFullscreen(active) {
    if (!initialized) return;
    const next = Boolean(active);
    if (next === fullscreenActive) return;

    finishDrag();
    closePalette();
    fullscreenActive = next;
    appEl.classList.toggle('is-canvas-fullscreen', fullscreenActive);
    document.documentElement.classList.toggle('is-canvas-fullscreen', fullscreenActive);
    fullscreenBtn.setAttribute('aria-pressed', String(fullscreenActive));
    const label = fullscreenActive ? 'Повернутися до звичайного режиму' : 'Розгорнути полотно на весь екран';
    fullscreenBtn.title = label;
    fullscreenBtn.setAttribute('aria-label', label);

    if (fullscreenActive) {
      updateCamera(true);
      announce('Полотно розгорнуто на весь екран. Перетягуйте порожнє місце, щоб переміщати полотно.');
    } else {
      clearFullscreenVars();
      updateCamera(true);
      announce('Повернуто звичайний режим.');
    }
  }

  /* ---------- Розмір полотна ---------- */

  function normalizeCanvasSize(value) {
    const size = Number(value);
    return CANVAS_SIZES.includes(size) ? size : null;
  }

  function syncCanvasSizeControl() {
    if (!canvasSizeSelect) return;
    const width = Math.round(view.w);
    const height = Math.round(view.h);
    const isStandard = width === height
      && Math.abs(view.w - width) < 0.001
      && Math.abs(view.h - height) < 0.001
      && CANVAS_SIZES.includes(width);
    const dynamicOption = canvasSizeSelect.querySelector('option[data-dynamic="true"]');

    if (isStandard) {
      if (dynamicOption) dynamicOption.remove();
      canvasSizeSelect.value = String(width);
      return;
    }

    const value = `${width}x${height}`;
    if (!dynamicOption) {
      const option = document.createElement('option');
      option.dataset.dynamic = 'true';
      canvasSizeSelect.appendChild(option);
    }
    const temp = canvasSizeSelect.querySelector('option[data-dynamic="true"]');
    temp.value = value;
    temp.textContent = `${width} × ${height} (мін.)`;
    canvasSizeSelect.value = value;
  }

  function syncCanvasViewBox() {
    canvas.setAttribute('viewBox', `0 0 ${view.w} ${view.h}`);
  }

  // Габарити всієї сцени: ширина й висота, які реально займають фігури.
  function shapeSceneBounds() {
    if (!shapes.length) return null;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    shapes.forEach((shape) => {
      const bounds = shapeBounds(shape);
      if (![bounds.left, bounds.top, bounds.right, bounds.bottom].every(Number.isFinite)) return;
      left = Math.min(left, bounds.left);
      top = Math.min(top, bounds.top);
      right = Math.max(right, bounds.right);
      bottom = Math.max(bottom, bounds.bottom);
    });
    if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
    return {
      left,
      top,
      right,
      bottom,
      width: right - left,
      height: bottom - top,
    };
  }

  function setCanvasSize(value) {
    if (!initialized) return;
    const next = normalizeCanvasSize(value);
    if (next === null) {
      syncCanvasSizeControl();
      return;
    }

    finishDrag();
    closePalette();
    const bounds = shapeSceneBounds();
    const minWidth = bounds ? Math.ceil(bounds.width - 1e-6) : 0;
    const minHeight = bounds ? Math.ceil(bounds.height - 1e-6) : 0;
    const nextW = Math.max(next, Math.max(1, minWidth));
    const nextH = Math.max(next, Math.max(1, minHeight));
    if (nextW === view.w && nextH === view.h) {
      syncCanvasSizeControl();
      return;
    }

    const clamped = nextW !== next || nextH !== next;
    view.w = nextW;
    view.h = nextH;

    // Фігури не масштабуємо: якщо вони не вміщаються в менше полотно,
    // зсуваємо всю сцену мінімально, щоб вона вмістилася без обрізання.
    if (bounds) {
      let dx = 0;
      let dy = 0;
      if (bounds.right > nextW) dx = nextW - bounds.right;
      else if (bounds.left < 0) dx = -bounds.left;
      if (bounds.bottom > nextH) dy = nextH - bounds.bottom;
      else if (bounds.top < 0) dy = -bounds.top;
      if (dx || dy) shapes.forEach((shape) => translateShape(shape, dx, dy));
    }

    syncCanvasSizeControl();
    syncCanvasViewBox();
    updateCamera(true);
    render();
    if (clamped) {
      announce(`Полотно зменшено до мінімально можливого розміру ${nextW} × ${nextH}, який займають фігури.`);
    } else {
      announce(`Розмір полотна змінено: ${next} × ${next}.`);
    }
  }

  /* ---------- Полотно та адаптація ---------- */

  function measureStage(resetPan = true) {
    syncCanvasViewBox();
    updateCamera(resetPan);
  }

  function handleResize() {
    const wasPannable = isCameraPannable();
    updateCamera(false);
    if (!wasPannable && isCameraPannable()) updateCamera(true);
  }

  /* ---------- Перетягування ---------- */

  function toStagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width ? view.w / rect.width : 1;
    const scaleY = rect.height ? view.h / rect.height : 1;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function resizeRectFromHandle(shape, corner, point) {
    const left = shape.cx - shape.rx;
    const right = shape.cx + shape.rx;
    const top = shape.cy - shape.ry;
    const bottom = shape.cy + shape.ry;
    const safe = canvasRect();
    const safeL = safe.left;
    const safeR = safe.right;
    const safeT = safe.top;
    const safeB = safe.bottom;
    const minW = Math.min(MIN_RECT_W, right - left);
    const minH = Math.min(MIN_RECT_H, bottom - top);

    let l = left;
    let r = right;
    let t = top;
    let b = bottom;

    if (corner === 'NE') {
      t = clamp(point.y, safeT, b - minH);
      r = clamp(point.x, l + minW, safeR);
    } else if (corner === 'SE') {
      b = clamp(point.y, t + minH, safeB);
      r = clamp(point.x, l + minW, safeR);
    } else if (corner === 'SW') {
      b = clamp(point.y, t + minH, safeB);
      l = clamp(point.x, safeL, r - minW);
    } else {
      t = clamp(point.y, safeT, b - minH);
      l = clamp(point.x, safeL, r - minW);
    }

    shape.cx = (l + r) / 2;
    shape.cy = (t + b) / 2;
    shape.rx = (r - l) / 2;
    shape.ry = (b - t) / 2;
  }

  function onPointerDown(event) {
    if (!initialized || activePointer !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (event.isPrimary === false) return;

    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    // Кнопки та інші інтерактивні елементи поверх полотна не знімають вибір.
    if (target.closest('button, a, input, label, select, textarea')) return;

    // Відкрита палітра: перший клік поза нею лише закриває палітру.
    if (paletteOpen && !target.closest('.color-block')) {
      closePalette();
      return;
    }

    const vertexGroup = target.closest('.vertex');
    const body = target.closest('.shape-body, .line-hit');

    // Порожнє місце полотна: якщо полотно не вміщається в #stage (у звичайному
    // чи повноекранному режимі), перетягування панорамує його, а простий клік знімає вибір.
    if (!vertexGroup && !body) {
      if (isCameraPannable()) {
        event.preventDefault();
        closePalette();
        activePointer = event.pointerId;
        mode = 'pan';
        drag = {
          startClientX: event.clientX,
          startClientY: event.clientY,
          startX: camera.x,
          startY: camera.y,
          moved: false,
        };
        stage.classList.add('is-pointer-focus', 'is-dragging');
        stage.focus({ preventScroll: true });
        if (typeof stage.setPointerCapture === 'function') {
          try {
            stage.setPointerCapture(event.pointerId);
          } catch (error) {
            /* Деякі браузери можуть відмовити в захопленні — рух усе одно працюватиме. */
          }
        }
        return;
      }

      finishDrag();
      closePalette();
      stage.classList.add('is-pointer-focus');
      stage.focus({ preventScroll: true });
      if (selectedId !== null) selectShape(null);
      return;
    }

    event.preventDefault();
    stage.classList.add('is-pointer-focus');
    stage.focus({ preventScroll: true });

    const point = toStagePoint(event);

    if (vertexGroup) {
      const selected = selectedShape();
      if (!selected) return;

      const key = vertexGroup.dataset.vertex;
      if (!getHandles(selected).some((handle) => handle.key === key)) return;

      activePointer = event.pointerId;
      mode = key;
      drag = { shapeId: selected.id, handleKey: key };
      vertexGroup.classList.add('is-active');
    } else {
      const group = body.closest('.shape-group');
      const shape = group ? getShape(Number(group.dataset.id)) : null;
      if (!shape) return;

      // Клік по іншій фігурі спершу робить її обраною.
      if (shape.id !== selectedId) selectShape(shape.id);

      activePointer = event.pointerId;
      mode = 'move';
      drag = {
        shapeId: shape.id,
        startPointer: point,
        startBounds: shapeBounds(shape),
      };
      if (isPointsShape(shape)) {
        drag.startPoints = clonePoints(shape.points, keysFor(shape));
      } else {
        drag.startCx = shape.cx;
        drag.startCy = shape.cy;
      }
      stage.classList.add('is-dragging');
    }

    if (typeof stage.setPointerCapture === 'function') {
      try {
        stage.setPointerCapture(event.pointerId);
      } catch (error) {
        /* Деякі браузери можуть відмовити в захопленні — рух усе одно працюватиме. */
      }
    }

    render();
  }

  function onPointerMove(event) {
    if (activePointer === null || event.pointerId !== activePointer || !mode || !drag) return;

    if (mode === 'pan') {
      event.preventDefault();
      const dx = event.clientX - drag.startClientX;
      const dy = event.clientY - drag.startClientY;
      if (!drag.moved && Math.hypot(dx, dy) > 3) drag.moved = true;
      setCameraPan(drag.startX + dx, drag.startY + dy);
      return;
    }

    const shape = getShape(drag.shapeId);
    if (!shape) return;

    event.preventDefault();
    const point = toStagePoint(event);
    const safe = canvasRect();

    if (mode === 'move') {
      const rawDx = point.x - drag.startPointer.x;
      const rawDy = point.y - drag.startPointer.y;
      const dx = clampDelta(rawDx, safe.left - drag.startBounds.left, safe.right - drag.startBounds.right);
      const dy = clampDelta(rawDy, safe.top - drag.startBounds.top, safe.bottom - drag.startBounds.bottom);

      if (isPointsShape(shape)) {
        keysFor(shape).forEach((key) => {
          shape.points[key].x = drag.startPoints[key].x + dx;
          shape.points[key].y = drag.startPoints[key].y + dy;
        });
      } else {
        shape.cx = drag.startCx + dx;
        shape.cy = drag.startCy + dy;
      }
      showSnapMarker(null);
      render();
      return;
    }

    // Точка під вказівником у межах безпечної зони полотна.
    const raw = {
      x: clamp(point.x, safe.left, safe.right),
      y: clamp(point.y, safe.top, safe.bottom),
    };

    if (isPointsShape(shape)) {
      // Вершини трикутника й кінці лінії рухаються вільно; лінії та кути прямокутника
      // примагнічуються ще й до сторін інших трикутників і прямокутників.
      const snap = findSnapTarget(shape, raw, shape.type === 'line');
      const next = snap
        ? {
          x: clamp(snap.x, safe.left, safe.right),
          y: clamp(snap.y, safe.top, safe.bottom),
        }
        : raw;

      shape.points[mode].x = next.x;
      shape.points[mode].y = next.y;
      showSnapMarker(snap ? next : null);
    } else if (shape.type === 'circle') {
      const limit = Math.max(1, Math.min(
        shape.cx - safe.left,
        safe.right - shape.cx,
        shape.cy - safe.top,
        safe.bottom - shape.cy,
      ));
      const radius = clamp(
        Math.hypot(raw.x - shape.cx, raw.y - shape.cy),
        Math.min(MIN_HALF, limit),
        limit,
      );
      shape.rx = radius;
      shape.ry = radius;
      showSnapMarker(null);
    } else if (shape.type === 'ellipse') {
      if (mode === 'E' || mode === 'W') {
        const limit = Math.max(1, Math.min(shape.cx - safe.left, safe.right - shape.cx));
        shape.rx = clamp(Math.abs(raw.x - shape.cx), Math.min(MIN_HALF, limit), limit);
      } else {
        const limit = Math.max(1, Math.min(shape.cy - safe.top, safe.bottom - shape.cy));
        shape.ry = clamp(Math.abs(raw.y - shape.cy), Math.min(MIN_HALF, limit), limit);
      }
      showSnapMarker(null);
    } else {
      const snap = findSnapTarget(shape, raw, false);
      const next = snap
        ? {
          x: clamp(snap.x, safe.left, safe.right),
          y: clamp(snap.y, safe.top, safe.bottom),
        }
        : raw;
      resizeRectFromHandle(shape, mode, next);
      showSnapMarker(snap ? next : null);
    }

    render();
  }

  function finishDrag(event) {
    if (event && activePointer !== null && event.pointerId !== activePointer) return;

    const pointerId = activePointer;
    const panClick = mode === 'pan' && drag && !drag.moved && event && event.type === 'pointerup';
    activePointer = null;
    mode = null;
    drag = null;

    handlesEl.querySelectorAll('.vertex.is-active').forEach((el) => el.classList.remove('is-active'));
    stage.classList.remove('is-dragging', 'is-panning');
    showSnapMarker(null);

    if (
      pointerId !== null
      && typeof stage.hasPointerCapture === 'function'
      && stage.hasPointerCapture(pointerId)
    ) {
      try {
        stage.releasePointerCapture(pointerId);
      } catch (error) {
        /* Ігноруємо: захоплення вже могло бути втрачене. */
      }
    }

    if (panClick) {
      stage.classList.add('is-pointer-focus');
      stage.focus({ preventScroll: true });
      if (selectedId !== null) selectShape(null);
    }

    if (pointerId !== null) render();
  }

  /* ---------- Клавіатура ---------- */

  function isEditableTarget(target) {
    return Boolean(
      target
      && target.closest('input, textarea, select, [contenteditable="true"]'),
    );
  }

  function onKeyDown(event) {
    if (!initialized) return;
    stage.classList.remove('is-pointer-focus');

    const target = event.target instanceof Element ? event.target : null;

    if (event.key === 'Escape') {
      if (paletteOpen) {
        event.preventDefault();
        const controller = activePalette;
        closePalette();
        if (controller) controller.openBtn.focus();
        return;
      }
      if (fullscreenActive) {
        event.preventDefault();
        setFullscreen(false);
        fullscreenBtn.focus();
        return;
      }
      if (isEditableTarget(target)) return;
      if (selectedId !== null) {
        finishDrag();
        selectShape(null);
      }
      return;
    }

    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (isEditableTarget(target)) return;

    if (event.key === 'Delete' || event.key === 'Backspace') {
      const selected = selectedShape();
      if (selected) {
        event.preventDefault();
        deleteSelected();
      }
      return;
    }

    const vector = ARROW_VECTORS[event.key];
    if (!vector) return;

    const selected = selectedShape();
    if (!selected) return;

    event.preventDefault();
    const step = event.shiftKey ? ARROW_STEP_FINE : ARROW_STEP;
    translateShapeClamped(selected, vector[0] * step, vector[1] * step);
    render();
  }

  /* ---------- Події ---------- */

  function bindEvents() {
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);
    stage.addEventListener('lostpointercapture', finishDrag);
    stage.addEventListener('dragstart', (event) => event.preventDefault());
    window.addEventListener('blur', () => finishDrag());
    document.addEventListener('keydown', onKeyDown);

    document.addEventListener('pointerdown', (event) => {
      if (!paletteOpen) return;
      const target = event.target instanceof Element ? event.target : null;
      const insideActive = Boolean(
        target && activePalette && target.closest('.color-block') === activePalette.block,
      );
      if (insideActive) return;
      closePalette();
    });

    colorOpenBtn.addEventListener('click', () => togglePalette(fillPalette));
    strokeOpenBtn.addEventListener('click', () => togglePalette(strokePalette));
    paletteControllers.forEach((controller) => {
      controller.pickerEl.addEventListener('input', () => {
        applyPaletteColor(controller, controller.pickerEl.value, { remember: false });
      });
      controller.pickerEl.addEventListener('change', () => {
        applyPaletteColor(controller, controller.pickerEl.value, { remember: true });
      });
    });

    bgTransparentBtn.addEventListener('click', () => setBackgroundFilled(false));
    bgFillBtn.addEventListener('click', () => setBackgroundFilled(true));
    bgColorPicker.addEventListener('input', () => setBackgroundColor(bgColorPicker.value));
    bgColorPicker.addEventListener('change', () => setBackgroundColor(bgColorPicker.value));
    if (canvasSizeSelect) {
      canvasSizeSelect.addEventListener('change', () => setCanvasSize(canvasSizeSelect.value));
    }

    resetBtn.addEventListener('click', resetAll);
    exportBtn.addEventListener('click', exportPng);
    exportXmlBtn.addEventListener('click', exportXml);
    importXmlBtn.addEventListener('click', () => {
      if (!initialized) return;
      importXmlInput.value = '';
      importXmlInput.click();
    });
    importXmlInput.addEventListener('change', () => {
      const file = importXmlInput.files && importXmlInput.files[0];
      importXmlInput.value = '';
      if (file) handleImportXmlFile(file);
    });
    fullscreenBtn.addEventListener('click', () => setFullscreen(!fullscreenActive));
    exitFullscreenBtn.addEventListener('click', () => {
      setFullscreen(false);
      fullscreenBtn.focus();
    });
    zoomOutBtn.addEventListener('click', () => setZoom(zoomPercent - ZOOM_STEP));
    zoomResetBtn.addEventListener('click', () => setZoom(ZOOM_DEFAULT));
    zoomInBtn.addEventListener('click', () => setZoom(zoomPercent + ZOOM_STEP));

    addTriangleBtn.addEventListener('click', addTriangle);
    addTrapezoidBtn.addEventListener('click', addTrapezoid);
    addLineBtn.addEventListener('click', addLine);
    addCircleBtn.addEventListener('click', addCircle);
    addEllipseBtn.addEventListener('click', addEllipse);
    addRectBtn.addEventListener('click', addRect);
    deleteBtn.addEventListener('click', deleteSelected);
    zUpBtn.addEventListener('click', () => moveLayer(1));
    zDownBtn.addEventListener('click', () => moveLayer(-1));
    opacityRange.addEventListener('input', () => setOpacity(opacityRange.value));
    thicknessRange.addEventListener('input', () => setStrokeWidth(thicknessRange.value));
  }

  function observeResize() {
    const onResize = () => handleResize();
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(onResize);
      observer.observe(stage);
      window.addEventListener('resize', onResize);
    } else {
      window.addEventListener('resize', onResize);
    }
  }

  /* ---------- Старт ---------- */

  paletteControllers.forEach(buildBaseSwatches);
  buildRecentSwatches();
  bindEvents();
  syncCanvasSizeControl();
  syncZoomControl();
  measureStage(true);
  initialized = true;
  shapes = [];
  selectedId = null;
  syncScene();
  render();
  observeResize();
})();
