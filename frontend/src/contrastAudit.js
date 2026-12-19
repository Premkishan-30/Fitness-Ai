const parseColor = (value) => {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (match) {
    const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [parts[0], parts[1], parts[2], parts[3] ?? 1];
  }
  const colorFunction = value.match(/color\(srgb\s+([^)]+)\)/);
  if (colorFunction) {
    const parts = colorFunction[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [
      parts[0] * 255,
      parts[1] * 255,
      parts[2] * 255,
      parts[3] ?? 1,
    ];
  }
  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (!hex) return null;
  const digits = hex[1];
  if (digits.length === 3 || digits.length === 4) {
    return [
      parseInt(digits[0] + digits[0], 16),
      parseInt(digits[1] + digits[1], 16),
      parseInt(digits[2] + digits[2], 16),
      digits.length === 4 ? parseInt(digits[3] + digits[3], 16) / 255 : 1,
    ];
  }
  return [
    parseInt(digits.slice(0, 2), 16),
    parseInt(digits.slice(2, 4), 16),
    parseInt(digits.slice(4, 6), 16),
    digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1,
  ];
};

const composite = (foreground, background) => foreground.map((channel, index) => (
  index === 3 ? 1 : channel * foreground[3] + background[index] * (1 - foreground[3])
));

const luminance = ([red, green, blue]) => {
  const linear = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};

const contrastRatio = (first, second) => {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

function findBackground(element) {
  const layers = [];
  for (let node = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    const color = parseColor(style.backgroundColor);
    if (color && color[3] > 0) layers.push({ color, source: style.backgroundColor });

    if (style.backgroundImage !== 'none') {
      const gradientColor = style.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i)?.[0];
      const parsed = gradientColor && parseColor(gradientColor);
      if (parsed && parsed[3] > 0) layers.push({ color: parsed, source: gradientColor });
    }
  }
  let color = [255, 255, 255, 1];
  for (const layer of layers.reverse()) color = composite(layer.color, color);
  return { color, source: layers.map((layer) => layer.source).join(' over ') || 'default white' };
}

function selectorFor(element) {
  const id = element.id ? `#${element.id}` : '';
  const classes = Array.from(element.classList || []).slice(0, 3).map((name) => `.${name}`).join('');
  return `${element.tagName.toLowerCase()}${id}${classes}`;
}

export function runContrastAudit() {
  const failures = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;

  while ((node = walker.nextNode())) {
    if (!node.textContent.trim()) continue;
    const element = node.parentElement;
    if (!element || element.closest('[aria-hidden="true"], script, style, svg')) continue;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (
      !rect.width
      || !rect.height
      || rect.bottom <= 0
      || rect.top >= window.innerHeight
      || rect.right <= 0
      || rect.left >= window.innerWidth
      || style.visibility === 'hidden'
      || Number(style.opacity) < 0.1
    ) continue;

    const background = findBackground(element);
    let textColor = parseColor(style.color);
    if (!textColor) continue;
    if (textColor[3] < 1) textColor = composite(textColor, background.color);

    const ratio = contrastRatio(textColor, background.color);
    const fontSize = Number.parseFloat(style.fontSize);
    const largeText = fontSize >= 24 || (fontSize >= 18.66 && Number.parseInt(style.fontWeight, 10) >= 700);
    const threshold = largeText ? 3 : 4.5;
    if (ratio < threshold) {
      failures.push({
        selector: selectorFor(element),
        text: node.textContent.trim().slice(0, 70),
        color: style.color,
        background: background.source,
        ratio: Number(ratio.toFixed(2)),
        required: threshold,
      });
    }
  }

  console.table(failures);
  return failures;
}

if (import.meta.env.DEV) {
  window.runContrastAudit = runContrastAudit;
}
