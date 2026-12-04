import { Button, Card, Pill, ProgressBar } from './ui';

const palette = [
  { name: 'Navy', token: '--mv-navy', value: '#14248A', foreground: '#FFFFFF' },
  { name: 'Electric lime', token: '--mv-lime', value: '#D8FF3E', foreground: '#17182A' },
  { name: 'Hot pink', token: '--mv-pink', value: '#FF4FA3', foreground: '#17182A' },
  { name: 'Sunny yellow', token: '--mv-yellow', value: '#FFD83D', foreground: '#17182A' },
  { name: 'Sky blue', token: '--mv-sky', value: '#77D8FF', foreground: '#17182A' },
  { name: 'Soft lilac', token: '--mv-lilac', value: '#C7A6FF', foreground: '#17182A' },
];

const contrastPairs = [
  { label: 'Ink on white surface', foreground: '#17182A', background: '#FFFFFF' },
  { label: 'Muted text on white surface', foreground: '#55596D', background: '#FFFFFF' },
  { label: 'Ink on paper', foreground: '#17182A', background: '#F7F6F1' },
  { label: 'Muted text on paper', foreground: '#55596D', background: '#F7F6F1' },
  { label: 'Ink on page', foreground: '#17182A', background: '#F1F1F8' },
  { label: 'Muted text on page', foreground: '#55596D', background: '#F1F1F8' },
  { label: 'White text on navy', foreground: '#FFFFFF', background: '#14248A' },
  { label: 'Navy text on lime button', foreground: '#14248A', background: '#D8FF3E' },
  ...palette.slice(1).map(({ name, value, foreground }) => ({
    label: `On-color text on ${name.toLowerCase()}`,
    foreground,
    background: value,
  })),
  { label: 'Dark text on dark surface', foreground: '#F7F6F1', background: '#20233A' },
  { label: 'Muted text on dark surface', foreground: '#C3C6D8', background: '#20233A' },
  { label: 'Dark text on dark page', foreground: '#F7F6F1', background: '#101222' },
  { label: 'Muted text on dark page', foreground: '#C3C6D8', background: '#101222' },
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
        <Pill tone="lime">DEV ONLY</Pill>
        <h1>Movenetics design system</h1>
        <p>Color, type, motion and reusable building blocks in one place.</p>
      </header>

      <section aria-labelledby="styleguide-primitives">
        <h2 id="styleguide-primitives">Primitives</h2>
        <div className="mv-styleguide__primitives">
          <Card className="mv-styleguide__sample-card" tone="lilac">
            <Pill tone="navy">LEVEL UP</Pill>
            <h3>A card with a little personality</h3>
            <p>Clear labels, roomy spacing, and color that never hides the message.</p>
            <ProgressBar label="Example progress" value={68} />
          </Card>
          <div className="mv-styleguide__buttons">
            <Button>Primary button</Button>
            <Button variant="lime">Lime button</Button>
            <Button variant="outline">Outline button</Button>
            <Button size="small">Small button</Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="styleguide-palette">
        <h2 id="styleguide-palette">Palette & contrast</h2>
        <div className="mv-styleguide__palette">
          {palette.map(({ name, token, value, foreground }) => (
            <div className="mv-styleguide__swatch" key={token}>
              <span style={{ backgroundColor: value, color: foreground }}>{name}</span>
              <code>{token}</code>
              <small>{value}</small>
            </div>
          ))}
        </div>
        <p className="mv-styleguide__note">Contrast ratios below use WCAG relative luminance; normal text passes AA at 4.5:1 or above.</p>
        <div className="mv-styleguide__contrast">
          {contrastPairs.map(({ label, foreground, background }) => {
            const ratio = contrastRatio(foreground, background);
            return (
              <div className="mv-styleguide__contrast-row" key={label}>
                <span>{label}</span>
                <span className="mv-styleguide__contrast-sample" style={{ backgroundColor: background, color: foreground }}>Aa</span>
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
