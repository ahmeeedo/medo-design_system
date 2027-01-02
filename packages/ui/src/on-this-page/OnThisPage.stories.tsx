import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { OnThisPage, type OnThisPageItem } from './OnThisPage';
import { interactionTest, resizeViewport } from '../story-helpers';

const sections = (prefix: string): OnThisPageItem[] =>
  ['Overview', 'Anatomy', 'Usage', 'Content', 'Accessibility'].map((label) => ({ id: `${prefix}-${label.toLowerCase()}`, label }));

/** A long page with the sections the component links to. */
function Page({ prefix, children }: { prefix: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-section)' }}>
      {children}
      {sections(prefix).map((s) => (
        <section key={s.id} style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
          <h3 id={s.id} className="medo-text-heading-md" style={{ margin: 0 }}>
            {s.label}
          </h3>
          <p style={{ margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-secondary)' }}>
            Section text. On a real page this is several paragraphs, so the list has something to follow while you scroll.
          </p>
        </section>
      ))}
    </div>
  );
}

const meta = {
  title: 'Components/Navigation/On This Page',
  component: OnThisPage,
  tags: ['autodocs', 'status:experimental'],
  args: { items: sections('playground'), variant: 'rail' },
  argTypes: {
    items: { control: false, description: 'Sections in page order: `{ id, label }`. The id is the target element on the page.' },
    variant: { control: 'inline-radio', options: ['rail', 'disclosure'], description: 'rail: desktop, next to the content. disclosure: mobile, below the page header.' },
    label: { control: 'text', description: 'Title and name of the navigation region. Default: “On this page”.' },
  },
  parameters: {
    medo: {
      figma: '670:1120',
      subtitle: 'Links to the sections of a long page and shows where you are.',
      usage: {
        when: ['Long pages with three or more sections.'],
        whenNot: ['Pages that fit on one or two screens.', 'Going to another page: use the side navigation.'],
        do: [
          'Use the exact words of the headings.',
          'Show it next to the content on wide screens, and behind a button on small ones.',
          'List only one level of headings.',
        ],
        dont: ['Show both forms at the same time.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the list of sections with the next element.', 'Its title with “navigation”, a list with 5 items, then the first section as a link.'],
            ['Go through the links.', 'Exactly one of them with “current location” or “current”.'],
            ['Set Variant to “disclosure” (`variant`), then go to the button and activate it.', 'The title with “button, collapsed”, then “expanded”. The next elements are the links.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves through the links (and the disclosure button).'],
          ['Enter', 'Jumps to the section and moves focus there. In the disclosure, also closes it.'],
          ['Space', 'Opens and closes the disclosure.'],
        ],
        notes: [
          'A navigation region named “On this page” with an ordered list of links.',
          'The rail marks the section in view with `aria-current="location"`.',
          'Links are plain `#id` anchors, so they work without JavaScript and open in a new tab.',
          'After a jump, focus moves to the target, so the next Tab continues in that section.',
          'The jump is smooth unless reduced motion is on.',
        ],
      },
      styling: {
        classes: [
          ['medo-on-this-page', 'Navigation; `--rail` or `--disclosure`.'],
          ['medo-on-this-page__title', 'Rail title.'],
          ['medo-on-this-page__list, __link', 'Ordered list and its links.'],
          ['medo-on-this-page__disclosure, __trigger, __panel', 'Disclosure box, its button and the panel.'],
          ['medo-on-this-page__chevron', 'Chevron of the disclosure button.'],
        ],
        states: ['data-current', 'data-expanded', 'data-hovered', 'data-pressed', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'Use “On this page” to jump between the sections of a long page. The rail stays next to the content and follows the scroll position; the disclosure is the same list behind a button for small screens.',
      },
    },
  },
} satisfies Meta<typeof OnThisPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) var(--medo-size-width-2xs)', gap: 'var(--medo-space-8)', alignItems: 'start' }}>
      <Page prefix="playground">{null}</Page>
      <div style={{ position: 'sticky', insetBlockStart: 0 }}>
        <OnThisPage {...args} />
      </div>
    </div>
  ),
};

export const Disclosure: Story = {
  name: 'Disclosure',
  args: { items: sections('disclosure'), variant: 'disclosure' },
  parameters: { docs: { description: { story: 'Below 640 px: the same links behind a button under the page header. It closes after a jump.' } } },
  render: (args) => (
    <Page prefix="disclosure">
      <OnThisPage {...args} />
    </Page>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  args: { items: sections('test'), variant: 'disclosure' },
  render: (args) => (
    <Page prefix="test">
      <OnThisPage {...args} />
      <OnThisPage items={args.items} variant="rail" label="Sections" />
    </Page>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'On this page' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    // A jump closes the disclosure and moves focus to the section heading.
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    await userEvent.click(nav.querySelector('a[href="#test-usage"]') as HTMLElement);
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(document.activeElement?.id).toBe('test-usage'));

    // The rail marks exactly one section as the current one; the disclosure marks none.
    const rail = canvas.getByRole('navigation', { name: 'Sections' });
    await userEvent.click(rail.querySelector('a[href="#test-content"]') as HTMLElement);
    await waitFor(() => expect(rail.querySelectorAll('[aria-current="location"]')).toHaveLength(1));
    await expect(nav.querySelectorAll('[aria-current]')).toHaveLength(0);

    // One bar for the rail sits on the current link, so it slides there instead of jumping; the disclosure has none.
    const list = rail.querySelector('ol') as HTMLElement;
    await waitFor(() => expect(list).toHaveAttribute('data-bar'));
    // The disclosure is still closing, which makes the page shorter and can move the mark: look it up on every try.
    const current = () => rail.querySelector('[aria-current="location"]') as HTMLElement;
    const offset = () => current().getBoundingClientRect().top - list.getBoundingClientRect().top;
    await waitFor(() => expect(Math.abs(parseFloat(list.style.getPropertyValue('--_bar-y')) - offset())).toBeLessThan(1));
    const currentLink = current();
    await expect(parseFloat(list.style.getPropertyValue('--_bar-size'))).toBe(currentLink.offsetHeight);
    // The link's own bar steps back: its border no longer has the color of the current link.
    await expect(getComputedStyle(currentLink).borderInlineStartColor).not.toBe(getComputedStyle(currentLink).color);
    await expect(nav.querySelector('ol')).not.toHaveAttribute('data-bar');
  },
};

export const EndOfPage: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: end of the page',
  args: { items: sections('end'), variant: 'rail' },
  render: (args) => (
    <Page prefix="end">
      <div style={{ position: 'fixed', insetBlockStart: 0, insetInlineEnd: 0 }}>
        <OnThisPage {...args} />
      </div>
    </Page>
  ),
  play: async ({ canvas, userEvent }) => {
    await resizeViewport(800, 420);
    try {
      const rail = canvas.getByRole('navigation', { name: 'On this page' });
      const current = () => rail.querySelector('[aria-current="location"]')?.textContent;
      await waitFor(() => expect(current()).toBe('Overview'));
      // The last section is short: it never gets to the upper third, but at the end of the page it is the current one.
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      await waitFor(() => expect(current()).toBe('Accessibility'));
      // A section chosen from the list stays marked, although the page cannot scroll up to it.
      await userEvent.click(rail.querySelector('a[href="#end-content"]') as HTMLElement);
      await new Promise((resolve) => setTimeout(resolve, 600));
      await expect(current()).toBe('Content');
    } finally {
      window.scrollTo({ top: 0, behavior: 'instant' });
      await resizeViewport(1280, 720);
    }
  },
};
