import { Button, Card, Pill, ProgressBar } from './ui';

const palette = [
  { name: 'navy', role: 'Primary brand', hex: '#14248A' },
  { name: 'deep-navy', role: 'Primary text', hex: '#0C1757' },
  { name: 'sky', role: 'Accent', hex: '#1B98E0' },
  { name: 'light', role: 'Light surface', hex: '#E8F1F2' },
  { name: 'white', role: 'White surface', hex: '#FFFFFF' },
  { name: 'navy-hover', role: 'Interactive hover', hex: '#0F1C6E' },
];
const colors = Object.fromEntries(palette.map((color) => [color.name, color.hex]));
const contrastPairs = [
  { label: 'Deep navy on white', foreground: colors['deep-navy'], background: colors.white, foregroundToken: 'deep-navy', backgroundToken: 'white' },
  { label: 'Deep navy on light', foreground: colors['deep-navy'], background: colors.light, foregroundToken: 'deep-navy', backgroundToken: 'light' },
  { label: 'Navy on light', foreground: colors.navy, background: colors.light, foregroundToken: 'navy', backgroundToken: 'light' },
  { label: 'White on navy', foreground: colors.white, background: colors.navy, foregroundToken: 'white', backgroundToken: 'navy' },
  { label: 'Deep navy on sky (CTA)', foreground: colors['deep-navy'], background: colors.sky, foregroundToken: 'deep-navy', backgroundToken: 'sky' },
];

function luminance(hex) {
  const channels = hex.match(/[a-f\d]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
  const [red, green, blue] = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

export default function Styleguide() {
  return (
    <main className="mv-styleguide">
      <header className="mv-styleguide__header">
        <Pill tone="primary">DEV ONLY</Pill>
        <h1>FitnessAI design system</h1>
        <p>Color, type, motion and reusable building blocks in one place.</p>
      </header>

      <section aria-labelledby="styleguide-primitives">
        <h2 id="styleguide-primitives">Primitives</h2>
        <div className="mv-styleguide__primitives">
          <Card className="mv-styleguide__sample-card">
            <Pill tone="selected">SELECTED</Pill>
            <h3>A card with clear hierarchy</h3>
            <p>Roomy spacing and color that never hides the message.</p>
            <ProgressBar label="Example progress" value={68} />
          </Card>
          <div className="mv-styleguide__buttons">
            <Button>Primary button</Button>
            <Button variant="secondary">Secondary button</Button>
            <Button variant="outline">Outline button</Button>
            <Button size="small">Small button</Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="styleguide-palette">
        <h2 id="styleguide-palette">Palette & contrast</h2>
        <div className="mv-styleguide__palette">
          {palette.map(({ name, role, hex }) => (
            <div className="mv-styleguide__swatch" key={name}>
              <span style={{ backgroundColor: `var(--color-${name})` }} aria-hidden="true" />
              <strong>{name}</strong>
              <small>{role}</small>
              <code>{hex}</code>
            </div>
          ))}
        </div>
        <p className="mv-styleguide__note">Contrast ratios use WCAG relative luminance; normal text passes AA at 4.5:1 or above.</p>
        <div className="mv-styleguide__contrast">
          {contrastPairs.map(({ label, foreground, background, foregroundToken, backgroundToken }) => {
            const ratio = contrastRatio(foreground, background);
            return (
              <div className="mv-styleguide__contrast-row" key={label}>
                <span>{label}</span>
                <span className="mv-styleguide__contrast-sample" style={{ backgroundColor: `var(--color-${backgroundToken})`, color: `var(--color-${foregroundToken})` }}>Aa</span>
                <strong data-pass={ratio >= 4.5}>{ratio.toFixed(2)}:1</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="styleguide-motion">
        <h2 id="styleguide-motion">Motion tokens</h2>
        <dl className="mv-styleguide__motion">
          <dt>Spring curve</dt><dd><code>--mv-ease-spring</code></dd>
          <dt>Standard curve</dt><dd><code>--mv-ease-standard</code></dd>
          <dt>Fast / normal / slow</dt><dd><code>160 / 280 / 520ms</code></dd>
          <dt>Reduced motion</dt><dd>Transform and transition effects are toned down.</dd>
        </dl>
      </section>
    </main>
  );
}
