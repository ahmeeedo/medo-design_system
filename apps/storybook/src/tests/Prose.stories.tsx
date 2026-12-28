import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card } from '../../../../packages/ui/src/card/Card';
import { resizeViewport } from '../../../../packages/ui/src/story-helpers';

/**
 * Prose (`.medo-prose`): the heading scale and the rhythm between blocks, at desktop and at phone width, and words
 * that stay whole in narrow table cells. Tests only – hidden from the sidebar (`!dev`).
 */
const meta = {
  title: 'Tests/Prose',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const px = (value: string) => Math.round(parseFloat(value));
const box = (el: Element) => el.getBoundingClientRect();
/** Distance from the block before an element to the element, and from the element to the block after it. */
const gapAbove = (el: Element) => Math.round(box(el).top - box(el.previousElementSibling!).bottom);
const gapBelow = (el: Element) => Math.round(box(el.nextElementSibling!).top - box(el).bottom);
/** Number of lines a text takes. */
const lineCount = (el: Element) => {
  const text = document.createRange();
  text.selectNodeContents(el);
  return new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size;
};

export const HeadingScaleAndRhythm: Story = {
  name: 'Interaction test: heading scale and rhythm',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div className="medo-prose" data-testid="page">
        <h2 data-testid="h2">Install the packages</h2>
        <p>One command installs the components and the tokens.</p>
        <h3 data-testid="h3">Fonts</h3>
        <p>The packages contain no font files.</p>
        <h4 data-testid="h4">Weights</h4>
        <p>Four weights of the text face, one of the code face.</p>
        <h2 data-testid="second-h2">Import the styles</h2>
        <h3 data-testid="h3-after-h2">Order</h3>
        <p>Fonts, tokens, text styles, page base, components.</p>
      </div>
      <div className="medo-prose" data-testid="starts-with-h3">
        <h3 data-testid="first-child-h3">A part that starts with a subsection</h3>
        <p>Nothing stands above the heading.</p>
      </div>
      <div className="medo-prose">
        <h3 className="medo-text-heading-sm" data-testid="h3-with-class">
          A heading with its own text style
        </h3>
        <Card title="A card in running text" headingLevel={3} density="compact">
          Its title keeps the style of the card.
        </Card>
      </div>
      <div className="medo-prose" data-testid="headings-in-a-row">
        <p>Text before the headings.</p>
        <h3>Fonts</h3>
        <h4 data-testid="h4-after-h3">Weights</h4>
        <p>Four weights of the text face.</p>
        <h4>Styles</h4>
        <h3 data-testid="h3-after-h4">Loading</h3>
        <p>The app loads the fonts.</p>
        <h3 data-testid="last-child-h3">A heading that ends the container</h3>
      </div>
      <div className="medo-prose" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <table>
          <thead>
            <tr>
              <th data-testid="narrow-header">Size</th>
              <th>Header</th>
              <th>Use for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>md</td>
              <td>48 px high, 64 px with a description. 20 px icon.</td>
              <td>Apps: settings groups and long forms, with icon, description and badge.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const get = (id: string) => canvas.getByTestId(id);
    const size = (id: string) => px(getComputedStyle(get(id)).fontSize);
    // Desktop: section 30, subsection 20; a subsection sits closer to its own text than to the text before it.
    await expect(size('h2')).toBe(30);
    await expect(size('h3')).toBe(20);
    await expect(gapAbove(get('h3'))).toBe(40);
    await expect(gapBelow(get('h3'))).toBe(8);
    await expect(gapAbove(get('h4'))).toBe(24);
    await expect(gapBelow(get('h4'))).toBe(8);
    // A new section starts 64 px further down; a subsection right after its section heading keeps the content gap.
    await expect(gapAbove(get('second-h2'))).toBe(64);
    await expect(gapAbove(get('h3-after-h2'))).toBe(16);
    // A heading that starts the container has nothing above it and does not move out of it.
    await expect(Math.round(box(get('first-child-h3')).top)).toBe(Math.round(box(get('starts-with-h3')).top));
    // A heading right after a heading keeps the content gap; a higher one after a lower one keeps its own distance.
    await expect(gapAbove(get('h4-after-h3'))).toBe(16);
    await expect(gapAbove(get('h3-after-h4'))).toBe(40);
    // A heading that ends the container has nothing below it and does not pull the container's edge up.
    await expect(Math.round(box(get('last-child-h3')).bottom)).toBe(Math.round(box(get('headings-in-a-row')).bottom));
    // A heading with a class – a text style, or the title of a component – keeps its own look.
    await expect(size('h3-with-class')).toBe(18);
    await expect(px(getComputedStyle(canvas.getByRole('heading', { name: 'A card in running text' })).fontSize)).toBe(18);
    // Words stay whole in a narrow table cell.
    await expect(lineCount(get('narrow-header'))).toBe(1);
    // Phone: one step smaller, with the same distances.
    if (await resizeViewport(390)) {
      await expect(size('h2')).toBe(24);
      await expect(size('h3')).toBe(18);
      await expect(gapAbove(get('second-h2'))).toBe(64);
      await expect(gapAbove(get('h3'))).toBe(40);
      await resizeViewport(1200);
    }
  },
};

export const ContentFromACms: Story = {
  name: 'Interaction test: content from a CMS stays inside the column',
  render: () => (
    <div className="medo-prose" data-testid="column" style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
      <p>We moved the workshop. What changes for your order, and what stays the same:</p>
      <figure>
        <img alt="The new workshop" width="1200" height="800" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'/%3E" />
        <figcaption>The new workshop in Leipzig.</figcaption>
      </figure>
      <blockquote>
        <p>Every bike leaves the workshop after two test rides.</p>
      </blockquote>
      <hr />
      <pre tabIndex={0}>
        <code>https://example.com/orders/2026/december/status?order=A-20418&amp;language=en&amp;format=short</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Order</th>
            <th>Frame number</th>
            <th>Delivery address</th>
            <th>Expected delivery</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>A-20418</td>
            <td>WSBC602102P259337</td>
            <td>Karl-Liebknecht-Straße 12, Leipzig</td>
            <td>January 14</td>
          </tr>
        </tbody>
      </table>
      <iframe title="Map of the new address" srcDoc="<p>Map</p>" width="800" height="200" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const column = canvas.getByTestId('column');
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
    for (const el of canvasElement.querySelectorAll('img, iframe, pre, table, hr, blockquote')) {
      await expect(box(el).right).toBeLessThanOrEqual(box(column).right + 0.5);
    }
    // The picture keeps its proportions.
    const picture = box(canvas.getByRole('img'));
    await expect(Math.abs(picture.width / picture.height - 1.5)).toBeLessThan(0.02);
  },
};
