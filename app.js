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
    filled: false,
    color: '#EFEBE3',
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

  // Безпечні відступи полотна: зверху та знизу залишаємо місце під підписи інтерфейсу.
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
  const strokeColorPicker = document.getElementById('strokeColorPicker');
  const strokeSwatch = document.getElementById('strokeSwatch');
  const strokeHex = document.getElementById('strokeHex');

  const bgRow = document.getElementById('bgRow');
  const bgTransparentBtn = document.getElementById('bgTransparentBtn');
  const bgFillBtn = document.getElementById('bgFillBtn');
  const bgState = document.getElementById('bgState');
  const bgPick = document.getElementById('bgPick');
  const bgColorPicker = document.getElementById('bgColorPicker');
  const bgSwatch = document.getElementById('bgSwatch');

  const posXEl = document.getElementById('posX');
  const posYEl = document.getElementById('posY');
  const resetBtn = document.getElementById('resetBtn');
  const exportBtn = document.getElementById('exportBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const exitFullscreenBtn = document.getElementById('exitFullscreenBtn');
  const a11yStatus = document.getElementById('a11yStatus');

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

  const view = { w: 0, h: 0 };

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
  let fullscreenActive = false;
  // Камера повноекранного режиму: полотно масштабується без зміни логічного viewBox.
  let fsCamera = { scale: 1, x: 0, y: 0, w: 0, h: 0, viewW: 0, viewH: 0 };
  let initialized = false;
  let activePointer = null;
  let mode = null; // 'move' | ключ ручки ('A', 'B', 'C', 'E', 'W', 'N', 'S', 'NE', ...)
  let drag = null;
  let announceTimer = 0;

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

  function safeRect() {
    return {
      left: INSETS.left,
      top: INSETS.top,
      right: view.w - INSETS.right,
      bottom: view.h - INSETS.bottom,
      width: Math.max(1, view.w - INSETS.left - INSETS.right),
      height: Math.max(1, view.h - INSETS.top - INSETS.bottom),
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

  // Обмежує зсув так, щоб прямокутник навколо фігури залишався в безпечній зоні.
  function clampDelta(value, min, max) {
    return max >= min ? clamp(value, min, max) : (min + max) / 2;
  }

  function clampShapeToStage(shape) {
    const b = shapeBounds(shape);
    const dx = b.left < INSETS.left
      ? INSETS.left - b.left
      : b.right > view.w - INSETS.right
        ? view.w - INSETS.right - b.right
        : 0;
    const dy = b.top < INSETS.top
      ? INSETS.top - b.top
      : b.bottom > view.h - INSETS.bottom
        ? view.h - INSETS.bottom - b.bottom
        : 0;

    if (dx || dy) translateShape(shape, dx, dy);
  }

  function translateShapeClamped(shape, dx, dy) {
    const b = shapeBounds(shape);
    const tx = clampDelta(dx, INSETS.left - b.left, view.w - INSETS.right - b.right);
    const ty = clampDelta(dy, INSETS.top - b.top, view.h - INSETS.bottom - b.bottom);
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

  function normalizeHex(value) {
    let hex = String(value || '').trim().toUpperCase();
    if (!hex.startsWith('#')) hex = `#${hex}`;
    if (/^#[0-9A-F]{3}$/.test(hex)) {
      hex = `#${hex.slice(1).split('').map((char) => char + char).join('')}`;
    }
    return /^#[0-9A-F]{6}$/.test(hex) ? hex : BASE.color;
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

  /* ---------- Палітра ---------- */

  function makeSwatchButton(hex, name, isCustom) {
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
      applyColor(hex, { remember: false });
      closePalette();
    });
    return button;
  }

  function buildBaseSwatches() {
    const fragment = document.createDocumentFragment();
    BASE_COLORS.forEach((preset) => {
      fragment.appendChild(makeSwatchButton(preset.hex, preset.name, false));
    });
    baseSwatchesEl.appendChild(fragment);
  }

  function buildRecentSwatches() {
    recentSwatchesEl.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < CUSTOM_SLOTS; index += 1) {
      const hex = customColors[index];
      if (hex) {
        fragment.appendChild(makeSwatchButton(hex, `Власний колір ${hex}`, true));
      } else {
        const slot = document.createElement('span');
        slot.className = 'swatch-slot';
        slot.dataset.slot = String(index);
        slot.setAttribute('aria-hidden', 'true');
        fragment.appendChild(slot);
      }
    }
    recentSwatchesEl.appendChild(fragment);
  }

  function addRecentCustomColor(hex) {
    if (presetFor(hex)) return;
    customColors = [hex, ...customColors.filter((item) => item !== hex)].slice(0, CUSTOM_SLOTS);
    buildRecentSwatches();
  }

  function updateSwatchStates() {
    const selected = selectedShape();
    const activeColor = selected ? selected.color : null;

    [baseSwatchesEl, recentSwatchesEl].forEach((container) => {
      container.querySelectorAll('.swatch').forEach((button) => {
        button.disabled = !selected;
        const active = Boolean(activeColor && button.dataset.color === activeColor);
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    });

    colorPicker.disabled = !selected;
    customColor.classList.toggle('is-disabled', !selected);
    colorPicker.value = selected ? selected.color.toLowerCase() : '#ffffff';
  }

  function openPalette() {
    if (!selectedShape()) return;
    paletteOpen = true;
    paletteEl.hidden = false;
    colorOpenBtn.setAttribute('aria-expanded', 'true');
    colorBlock.classList.add('is-open');
  }

  function closePalette() {
    if (!paletteOpen) return;
    paletteOpen = false;
    paletteEl.hidden = true;
    colorOpenBtn.setAttribute('aria-expanded', 'false');
    colorBlock.classList.remove('is-open');
  }

  function togglePalette() {
    if (paletteOpen) closePalette();
    else openPalette();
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

  function setStrokeColor(value) {
    const selected = selectedShape();
    if (!selected || selected.type === 'line') return;
    selected.strokeColor = normalizeHex(value);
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
    strokeColorPicker.disabled = true;
    strokeSwatch.style.setProperty('--pill-color', STROKE_DEFAULTS.color);
    strokeHex.textContent = STROKE_DEFAULTS.color;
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

    posXEl.textContent = String(Math.round(clamp(center.x, 0, 999))).padStart(3, '0');
    posYEl.textContent = String(Math.round(clamp(center.y, 0, 999))).padStart(3, '0');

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
      strokeColorPicker.disabled = true;
    } else {
      const strokeColor = selected.strokeColor || STROKE_DEFAULTS.color;
      strokeRow.hidden = false;
      strokeColorPicker.disabled = false;
      strokeColorPicker.value = strokeColor.toLowerCase();
      strokeSwatch.style.setProperty('--pill-color', strokeColor);
      strokeHex.textContent = strokeColor;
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

  function onManualColorInput() {
    const selected = selectedShape();
    if (!selected) return;
    applyColor(colorPicker.value, { remember: false });
  }

  function onManualColorChange() {
    const selected = selectedShape();
    if (!selected) return;
    applyColor(colorPicker.value, { remember: true });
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
    const safe = safeRect();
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
    const safe = safeRect();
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
    const safe = safeRect();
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
    const safe = safeRect();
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
    const safe = safeRect();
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

  /* ---------- Повний екран ---------- */

  const FS_VARS = ['--fs-scale', '--fs-x', '--fs-y', '--fs-w', '--fs-h', '--fs-grid', '--fs-grid-x', '--fs-grid-y'];

  function writeFullscreenVars() {
    const gridSize = parseFloat(getComputedStyle(stage).getPropertyValue('--grid-size')) || 24;
    const gridOffset = parseFloat(getComputedStyle(stage).getPropertyValue('--grid-offset')) || 12;
    appEl.style.setProperty('--fs-scale', fsCamera.scale.toFixed(6));
    appEl.style.setProperty('--fs-x', `${fsCamera.x.toFixed(2)}px`);
    appEl.style.setProperty('--fs-y', `${fsCamera.y.toFixed(2)}px`);
    appEl.style.setProperty('--fs-w', `${fsCamera.w.toFixed(2)}px`);
    appEl.style.setProperty('--fs-h', `${fsCamera.h.toFixed(2)}px`);
    appEl.style.setProperty('--fs-grid', `${(gridSize * fsCamera.scale).toFixed(2)}px`);
    appEl.style.setProperty('--fs-grid-x', `${(fsCamera.x + gridOffset * fsCamera.scale).toFixed(2)}px`);
    appEl.style.setProperty('--fs-grid-y', `${(fsCamera.y + gridOffset * fsCamera.scale).toFixed(2)}px`);
  }

  function clearFullscreenVars() {
    FS_VARS.forEach((name) => appEl.style.removeProperty(name));
  }

  function clampPanAxis(offset, viewportSize, contentSize) {
    if (contentSize <= viewportSize + 0.5) return (viewportSize - contentSize) / 2;
    return clamp(offset, viewportSize - contentSize, 0);
  }

  // Логічний розмір полотна (view.w × view.h) у повноекранному режимі не змінюється:
  // змінюється лише масштаб та зсув перегляду, тож фігури не роз'їжджаються.
  function updateFullscreenCamera(resetPan = false) {
    if (!fullscreenActive) return;
    const viewW = Math.max(1, stage.clientWidth);
    const viewH = Math.max(1, stage.clientHeight);
    const baseW = Math.max(1, view.w);
    const baseH = Math.max(1, view.h);
    const scale = Math.max(viewW / baseW, viewH / baseH);
    const width = baseW * scale;
    const height = baseH * scale;
    const x = clampPanAxis(resetPan ? (viewW - width) / 2 : fsCamera.x, viewW, width);
    const y = clampPanAxis(resetPan ? (viewH - height) / 2 : fsCamera.y, viewH, height);
    fsCamera = { scale, x, y, w: width, h: height, viewW, viewH };
    writeFullscreenVars();
  }

  function setFullscreenPan(x, y) {
    if (!fullscreenActive) return;
    const nextX = clampPanAxis(x, fsCamera.viewW, fsCamera.w);
    const nextY = clampPanAxis(y, fsCamera.viewH, fsCamera.h);
    if (nextX === fsCamera.x && nextY === fsCamera.y) return;
    fsCamera.x = nextX;
    fsCamera.y = nextY;
    writeFullscreenVars();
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
      updateFullscreenCamera(true);
      announce('Полотно розгорнуто на весь екран. Перетягуйте порожнє місце, щоб переміщати полотно.');
    } else {
      clearFullscreenVars();
      fsCamera = { scale: 1, x: 0, y: 0, w: 0, h: 0, viewW: 0, viewH: 0 };
      handleResize();
      announce('Повернуто звичайний режим.');
    }
  }

  /* ---------- Полотно та адаптація ---------- */

  function measureStage() {
    const nextW = Math.max(1, stage.clientWidth);
    const nextH = Math.max(1, stage.clientHeight);
    view.w = nextW;
    view.h = nextH;
    canvas.setAttribute('viewBox', `0 0 ${nextW} ${nextH}`);
  }

  function handleResize() {
    if (fullscreenActive) {
      updateFullscreenCamera(false);
      return;
    }

    const prevW = view.w;
    const prevH = view.h;
    const prevRelative = initialized
      ? shapes.map((shape) => {
        const b = shapeBounds(shape);
        return {
          x: ((b.left + b.right) / 2) / prevW,
          y: ((b.top + b.bottom) / 2) / prevH,
        };
      })
      : null;

    measureStage();

    if (!initialized || prevW < 50 || prevH < 50) {
      initialized = true;
      finishDrag();
      shapes = [];
      selectedId = null;
      syncScene();
      render();
      return;
    }

    if (view.w === prevW && view.h === prevH) return;

    finishDrag();
    const safe = safeRect();

    shapes.forEach((shape, index) => {
      const b = shapeBounds(shape);
      const width = b.right - b.left;
      const height = b.bottom - b.top;
      let scale = 1;
      if (width > safe.width && width > 0) scale = Math.min(scale, safe.width / width);
      if (height > safe.height && height > 0) scale = Math.min(scale, safe.height / height);
      if (scale < 1) scaleShape(shape, scale, centroidOf(shape));

      const nextBounds = shapeBounds(shape);
      const centerX = (nextBounds.left + nextBounds.right) / 2;
      const centerY = (nextBounds.top + nextBounds.bottom) / 2;
      translateShape(
        shape,
        prevRelative[index].x * view.w - centerX,
        prevRelative[index].y * view.h - centerY,
      );
      clampShapeToStage(shape);
    });

    render();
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
    const safeL = INSETS.left;
    const safeR = view.w - INSETS.right;
    const safeT = INSETS.top;
    const safeB = view.h - INSETS.bottom;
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
    if (paletteOpen && !target.closest('#colorBlock')) {
      closePalette();
      return;
    }

    const vertexGroup = target.closest('.vertex');
    const body = target.closest('.shape-body, .line-hit');

    // Порожнє місце полотна: у повноекранному режимі перетягування панорамує
    // масштабоване полотно, а простий клік знімає вибір (як і в звичайному режимі).
    if (!vertexGroup && !body) {
      if (fullscreenActive && (fsCamera.w > fsCamera.viewW + 0.5 || fsCamera.h > fsCamera.viewH + 0.5)) {
        event.preventDefault();
        closePalette();
        activePointer = event.pointerId;
        mode = 'pan';
        drag = {
          startClientX: event.clientX,
          startClientY: event.clientY,
          startX: fsCamera.x,
          startY: fsCamera.y,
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
      setFullscreenPan(drag.startX + dx, drag.startY + dy);
      return;
    }

    const shape = getShape(drag.shapeId);
    if (!shape) return;

    event.preventDefault();
    const point = toStagePoint(event);

    if (mode === 'move') {
      const rawDx = point.x - drag.startPointer.x;
      const rawDy = point.y - drag.startPointer.y;
      const dx = clampDelta(rawDx, INSETS.left - drag.startBounds.left, view.w - INSETS.right - drag.startBounds.right);
      const dy = clampDelta(rawDy, INSETS.top - drag.startBounds.top, view.h - INSETS.bottom - drag.startBounds.bottom);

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
      x: clamp(point.x, INSETS.left, view.w - INSETS.right),
      y: clamp(point.y, INSETS.top, view.h - INSETS.bottom),
    };

    if (isPointsShape(shape)) {
      // Вершини трикутника й кінці лінії рухаються вільно; лінії та кути прямокутника
      // примагнічуються ще й до сторін інших трикутників і прямокутників.
      const snap = findSnapTarget(shape, raw, shape.type === 'line');
      const next = snap
        ? {
          x: clamp(snap.x, INSETS.left, view.w - INSETS.right),
          y: clamp(snap.y, INSETS.top, view.h - INSETS.bottom),
        }
        : raw;

      shape.points[mode].x = next.x;
      shape.points[mode].y = next.y;
      showSnapMarker(snap ? next : null);
    } else if (shape.type === 'circle') {
      const limit = Math.max(1, Math.min(
        shape.cx - INSETS.left,
        view.w - INSETS.right - shape.cx,
        shape.cy - INSETS.top,
        view.h - INSETS.bottom - shape.cy,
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
        const limit = Math.max(1, Math.min(shape.cx - INSETS.left, view.w - INSETS.right - shape.cx));
        shape.rx = clamp(Math.abs(raw.x - shape.cx), Math.min(MIN_HALF, limit), limit);
      } else {
        const limit = Math.max(1, Math.min(shape.cy - INSETS.top, view.h - INSETS.bottom - shape.cy));
        shape.ry = clamp(Math.abs(raw.y - shape.cy), Math.min(MIN_HALF, limit), limit);
      }
      showSnapMarker(null);
    } else {
      const snap = findSnapTarget(shape, raw, false);
      const next = snap
        ? {
          x: clamp(snap.x, INSETS.left, view.w - INSETS.right),
          y: clamp(snap.y, INSETS.top, view.h - INSETS.bottom),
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
        closePalette();
        colorOpenBtn.focus();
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
      if (target && target.closest('#colorBlock')) return;
      closePalette();
    });

    colorOpenBtn.addEventListener('click', togglePalette);
    colorPicker.addEventListener('input', onManualColorInput);
    colorPicker.addEventListener('change', onManualColorChange);
    strokeColorPicker.addEventListener('input', () => setStrokeColor(strokeColorPicker.value));
    strokeColorPicker.addEventListener('change', () => setStrokeColor(strokeColorPicker.value));

    bgTransparentBtn.addEventListener('click', () => setBackgroundFilled(false));
    bgFillBtn.addEventListener('click', () => setBackgroundFilled(true));
    bgColorPicker.addEventListener('input', () => setBackgroundColor(bgColorPicker.value));
    bgColorPicker.addEventListener('change', () => setBackgroundColor(bgColorPicker.value));

    resetBtn.addEventListener('click', resetAll);
    exportBtn.addEventListener('click', exportPng);
    fullscreenBtn.addEventListener('click', () => setFullscreen(!fullscreenActive));
    exitFullscreenBtn.addEventListener('click', () => {
      setFullscreen(false);
      fullscreenBtn.focus();
    });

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
    const onResize = () => {
      if (fullscreenActive) updateFullscreenCamera(false);
      else handleResize();
    };
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(onResize);
      observer.observe(stage);
      window.addEventListener('resize', onResize);
    } else {
      window.addEventListener('resize', onResize);
    }
  }

  /* ---------- Старт ---------- */

  buildBaseSwatches();
  buildRecentSwatches();
  bindEvents();
  measureStage();
  initialized = true;
  shapes = [];
  selectedId = null;
  syncScene();
  render();
  observeResize();
})();
