import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card } from '../../../../packages/ui/src/card/Card';

/**
 * The font of headings (`font-family-heading`): headings follow the sans font until the token is set, then they take
 * their own font and body text keeps its own. Tests only – hidden from the sidebar (`!dev`).
 */
const meta = {
  title: 'Tests/Heading font',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const family = (el: Element) => getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"', '').trim();

export const HeadingsTakeTheirOwnFont: Story = {
  render: () => (
    <div className="medo-stack medo-gap-content">
      <p className="medo-text-display-md" data-testid="display">
        A display title
      </p>
      <h2 className="medo-text-heading-lg" data-testid="heading">
        A heading
      </h2>
      <p className="medo-text-body-md" data-testid="body">
        Body text keeps the sans font.
      </p>
      <p className="medo-text-label-md" data-testid="label">
        A label
      </p>
      <Card title="A card title">Text in the card.</Card>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.ownerDocument.documentElement;
    const title = canvasElement.querySelector('.medo-card__title')!;
    const headings = [canvas.getByTestId('display'), canvas.getByTestId('heading'), title];
    const texts = [canvas.getByTestId('body'), canvas.getByTestId('label')];
    // Not set: headings follow the sans font.
    for (const el of [...headings, ...texts]) await expect(family(el)).toBe('DM Sans');
    try {
      root.style.setProperty('--medo-font-family-heading', 'Georgia, serif');
      for (const el of headings) await expect(family(el)).toBe('Georgia');
      for (const el of texts) await expect(family(el)).toBe('DM Sans');
      // The sans font alone changes both, as before.
      root.style.removeProperty('--medo-font-family-heading');
      root.style.setProperty('--medo-font-family-sans', 'Verdana, sans-serif');
      for (const el of [...headings, ...texts]) await expect(family(el)).toBe('Verdana');
    } finally {
      root.style.removeProperty('--medo-font-family-heading');
      root.style.removeProperty('--medo-font-family-sans');
    }
  },
};
