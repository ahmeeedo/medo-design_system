import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Divider } from './Divider';
import { Button } from '../button/Button';
import { Stack } from '../layout/Layout';
import { interactionTest } from '../story-helpers';

const meta = {
  title: 'Components/Layout/Divider',
  component: Divider,
  tags: ['autodocs', 'status:beta'],
  args: { orientation: 'horizontal', isDecorative: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    isDecorative: { control: false, table: { category: 'Semantics (no visual change)' } },
  },
  parameters: {
    medo: {
      subtitle: 'A thin line between two areas.',
      usage: {
        when: [
          'Two areas of a page or a panel need a clearer end than space alone gives.',
          'Groups of values or actions stand side by side in one row.',
        ],
        whenNot: [
          'Space or a heading already separates the areas.',
          'Items of a list or rows of a table: they bring their own lines.',
          'A block needs a frame of its own: use a Card.',
        ],
        do: ['Try more space first, and add the line only when that is not enough.', 'Keep the same distance on both sides.'],
        dont: ['Put a line between every two elements.', 'Use a line as decoration below a heading.'],
      },
      a11y: {
        notes: [
          'The line is a separator, and most screen readers say so.',
          'Set `isDecorative` when the areas have headings of their own. Screen readers then skip the line.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then through the text with the next element.', 'The text above the line, “separator”, then the text below it. VoiceOver on an iPhone may skip the line.'],
            ['Set Orientation to “vertical” (`orientation`), then go through the items again.', 'The items in the order you see them, with “separator” between them.'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-divider medo-divider--{orientation}', 'The line; `horizontal`, `vertical`. Without a margin.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Use a divider to separate two areas when space alone is not enough. It has no margin: the gap of the `Stack` or `Grid` around it is the distance on both sides. Styles: `medo-divider`.',
      },
    },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };
const width = { inlineSize: 'var(--medo-size-width-xl)', maxInlineSize: '100%' };

export const Playground: Story = {
  render: (args) =>
    args.orientation === 'vertical' ? (
      <Stack direction="horizontal" gap="content" align="center">
        <p style={text}>12 projects</p>
        <Divider {...args} />
        <p style={text}>48 people</p>
      </Stack>
    ) : (
      <Stack style={width}>
        <p style={text}>Your plan renews on March 1.</p>
        <Divider {...args} />
        <p style={text}>You can cancel at any time.</p>
      </Stack>
    ),
};

export const Areas: Story = {
  name: 'Between areas',
  parameters: { docs: { description: { story: 'The gap of the Stack is the distance on both sides, here the rule `group`.' } } },
  render: () => (
    <Stack gap="group" style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
      {[
        ['Notifications', 'Choose what we send you, and how often.'],
        ['Delete account', 'All projects and files are removed for good.'],
      ].flatMap(([title, body], i) => [
        i > 0 && <Divider key="line" isDecorative />,
        <Stack key={title} gap="inline">
          <h3 style={{ margin: 0, font: 'var(--medo-typography-heading-sm)' }}>{title}</h3>
          <p style={{ ...text, color: 'var(--medo-color-text-secondary)' }}>{body}</p>
        </Stack>,
      ])}
    </Stack>
  ),
};

export const InRow: Story = {
  name: 'In a row',
  parameters: { docs: { description: { story: 'Between groups of actions that belong to different things. It takes the height of the row.' } } },
  render: () => (
    <Stack direction="horizontal" gap="content">
      <Stack direction="horizontal">
        <Button variant="secondary">Export</Button>
        <Button variant="secondary">Print</Button>
      </Stack>
      <Divider orientation="vertical" />
      <Button variant="ghost">Settings</Button>
    </Stack>
  ),
};

export const SizeTest: Story = {
  ...interactionTest,
  name: 'Interaction test: length and roles',
  tags: ['!autodocs'],
  render: () => (
    <div>
      <Stack align="start" style={width}>
        <p style={text}>Above</p>
        <Divider />
        <p style={text}>Below</p>
      </Stack>
      <Stack direction="horizontal" align="center">
        <Button variant="secondary">Export</Button>
        <Divider orientation="vertical" />
        <Button variant="secondary">Print</Button>
      </Stack>
      <Divider isDecorative />
    </div>
  ),
  play: async ({ canvas }) => {
    // The third line is decoration: not a separator.
    const [horizontal, vertical, ...others] = canvas.getAllByRole('separator');
    await expect(others).toHaveLength(0);
    await expect(vertical).toHaveAttribute('aria-orientation', 'vertical');
    // Full length, also in a Stack that aligns its items to the start or the middle.
    const box = (el: Element) => el.getBoundingClientRect();
    await expect(box(horizontal).width).toBe(box(horizontal.parentElement!).width);
    await expect(box(horizontal).height).toBe(1);
    await expect(box(vertical).height).toBe(box(vertical.parentElement!).height);
    await expect(box(vertical).width).toBe(1);
  },
};
