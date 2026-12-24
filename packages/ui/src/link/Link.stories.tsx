import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from './Link';
import { expect, fn } from 'storybook/test';
import { interactionTest, row, semantic } from '../story-helpers';

const text: React.CSSProperties = { font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)', margin: 0 };

const meta = {
  title: 'Components/Actions/Link',
  component: Link,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'View all projects', href: '/projects', variant: 'standalone', size: 'md', arrow: true },
  argTypes: {
    variant: { control: 'inline-radio', options: ['inline', 'standalone'] },
    /* Size and arrow only apply to standalone links; inline links take the size of the text. */
    size: { control: 'inline-radio', options: ['sm', 'md'], if: { arg: 'variant', eq: 'standalone' } },
    arrow: { control: 'boolean', if: { arg: 'variant', eq: 'standalone' } },
    newTabLabel: semantic,
    href: semantic,
    children: { control: 'text' },
  },
  parameters: {
    medo: {
      figma: '472:30',
      subtitle: 'Navigates to a page, a place on the page or a file. Actions are buttons.',
      usage: {
        when: ['Go to another page, a place on the page or a file.', 'References inside running text.'],
        whenNot: [
          'Start an action (save, delete, open a dialog): use a Button.',
          'The main step of a page, such as “Request a quote”: use a Button with `href`.',
          'Navigation menus and side navigation: use the Navigation items.',
        ],
        do: [
          'Name the target: “View all projects”, not “Click here”.',
          'Use `external` for other sites: it shows the icon. Add `target="_blank"` only when the link must open a new tab; the hidden text for screen readers comes with it.',
          'Use standalone links on their own line, for example below a list.',
        ],
        dont: [
          'Remove the underline from inline links.',
          'Use a link to start an action.',
          'Open internal pages in a new tab.',
        ],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the link with the next element.', '“View all projects, link”. The arrow is not read.'],
            ['Set Variant to “inline” (`variant`), then go back to the link.', 'The same words.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves the focus to the link.'],
          ['Enter', 'Follows the link.'],
        ],
        notes: [
          'A real `<a href>`: opening in a new tab, copying and the context menu keep working.',
          'Inline links are always underlined, so they never rely on color (WCAG 1.4.1).',
          'With `target="_blank"` a hidden “(opens in a new tab)” is added.',
          'Works with any router through `RouterProvider`.',
        ],
      },
      styling: {
        classes: [
          ['medo-link', 'Inline link in running text.'],
          ['medo-link--standalone', 'Link on its own line, underline on hover.'],
          ['medo-link--{size}', '`sm` or `md` for standalone links.'],
          ['medo-link__icon', 'Arrow or external icon.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'A real `<a href>` on React Aria Link. **Inline** links sit in running text and are always underlined, so they do not rely on color. ' +
          '**Standalone** links stand on their own line and show the underline on hover. ' +
          'Styles: `medo-link`, `medo-link--standalone medo-link--md`.',
      },
    },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Inline: Story = {
  parameters: { docs: { description: { story: 'Takes the size of the surrounding text. The link text says where it goes.' } } },
  render: () => (
    <p style={text}>
      By continuing you accept our <Link href="/terms">terms of use</Link> and the <Link href="/privacy">privacy policy</Link>. Questions? Read the{' '}
      <Link href="https://example.com" target="_blank" external>
        help center
      </Link>
      .
    </p>
  ),
};

export const Standalone: Story = {
  parameters: { docs: { description: { story: 'For “View all”, “Back to overview” or links in lists. Arrow for moving forward, external icon for other websites.' } } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', justifyItems: 'start' }}>
      <div style={row}>
        <Link variant="standalone" href="/projects" arrow>
          View all projects
        </Link>
        <Link variant="standalone" size="sm" href="/projects" arrow>
          View all projects
        </Link>
      </div>
      <div style={row}>
        <Link variant="standalone" href="https://example.com" target="_blank" external>
          Documentation
        </Link>
        <Link variant="standalone" size="sm" href="https://example.com" target="_blank" external>
          Documentation
        </Link>
      </div>
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  args: { onPress: fn() },
  render: (args) => (
    <div style={row}>
      <Link {...args} />
      <Link variant="standalone" href="https://example.com" target="_blank" external>
        Documentation
      </Link>
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    // A real link: click and Enter follow it (the app router takes internal paths).
    const link = canvas.getByRole('link', { name: 'View all projects' });
    await expect(link).toHaveAttribute('href', '/projects');
    await userEvent.click(link);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    link.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    // Space scrolls the page on a link – it does not follow it.
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    // New tab: screen readers hear it, and the new page gets no access to this one.
    const external = canvas.getByRole('link', { name: 'Documentation (opens in a new tab)' });
    await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  },
};
