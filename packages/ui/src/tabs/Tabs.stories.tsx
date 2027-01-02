import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { expect, fn } from 'storybook/test';
import { Activity, LayoutGrid, Settings, Users } from 'lucide-react';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';
import { TextField } from '../text-field/TextField';
import { interactionTest, Examples, focusOutlines, semantic, Example, caption, withForcedColors } from '../story-helpers';

const panel: React.CSSProperties = { margin: 0, font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' };

/** Example: a project page. The Settings panel has a field – its input survives switching tabs. */
function ProjectTabs({ icons = false, count = true, ...props }: React.ComponentProps<typeof Tabs> & { icons?: boolean; count?: boolean }) {
  return (
    <Tabs {...props}>
      <TabList aria-label="Project">
        <Tab id="overview" icon={icons ? <LayoutGrid /> : undefined}>
          Overview
        </Tab>
        <Tab id="activity" icon={icons ? <Activity /> : undefined} count={count ? 3 : undefined} countLabel="3 new">
          Activity
        </Tab>
        <Tab id="members" icon={icons ? <Users /> : undefined}>
          Members
        </Tab>
        <Tab id="settings" icon={icons ? <Settings /> : undefined}>
          Settings
        </Tab>
      </TabList>
      <TabPanel id="overview">
        <p style={panel}>24 open tasks, 7 due this week, 12 members.</p>
      </TabPanel>
      <TabPanel id="activity">
        <p style={panel}>3 new comments since your last visit.</p>
      </TabPanel>
      <TabPanel id="members">
        <p style={panel}>12 members, 2 pending invites.</p>
      </TabPanel>
      <TabPanel id="settings">
        <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
          <TextField label="Project name" defaultValue="Website relaunch" description="Type something, switch tabs and come back: the input is kept." />
        </div>
      </TabPanel>
    </Tabs>
  );
}

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  tags: ['autodocs', 'status:beta'],
  args: { size: 'md', fullWidth: false, defaultSelectedKey: 'overview', onSelectionChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'], description: 'Below 640 px tabs are always lg.' },
    fullWidth: { control: 'boolean' },
    disabledKeys: { control: 'check', options: ['overview', 'activity', 'members', 'settings'] },
    keyboardActivation: semantic,
    defaultSelectedKey: { control: false },
    selectedKey: { control: false },
    onSelectionChange: { control: false },
    isDisabled: { control: 'boolean' },
    children: { control: false },
  },
  parameters: {
    medo: {
      figma: '216:284',
      subtitle: 'Switch between views of the same context: one panel visible at a time.',
      usage: {
        when: ['Two to six views of the same thing.', 'Content that people switch between and don’t compare.'],
        whenNot: [
          'Another look of the same content, such as list or grid: use a Toggle Button Group.',
          'Other pages: use Navigation.',
          'Steps of a task: use a Stepper.',
        ],
        do: ['Use short nouns.', 'Give every tab an icon, or none.', 'Let people come back to the same tab with a link.'],
        dont: ['Put Tabs into Tabs.', 'Use more than six.'],
      },
      a11y: {
        keyboard: [
          ['Tab', 'Moves to the selected tab, then into the panel.'],
          ['Left arrow / Right arrow', 'Moves to the next tab and selects it.'],
          ['Home / End', 'First or last tab.'],
        ],
        notes: [
          'tablist, tab and tabpanel; only the selected tab is in the Tab order.',
          '`keyboardActivation="manual"` for slow panels: arrows move, Enter selects.',
          'Counts are read with the tab name.',
          'Panels stay mounted, so input is never lost.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the first tab.', '“Overview, tab, selected, 1 of 4” (position where the screen reader says it).'],
            ['Move to the next tab (arrow right; on the phone swipe right) and activate it if it is not selected yet.', '“Activity, 3 new, tab”, and selected.'],
            ['Move into the panel (Tab, or next element after the tabs).', '“3 new comments since your last visit.”'],
            ['Turn on Disabled (`isDisabled`), then go to the tabs with the next element.', 'The tabs with “dimmed” or “disabled”. Tab skips them.'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-tabs', 'Wrapper; `--md` or `--lg`, `--full`.'],
          ['medo-tabs__list', 'Track with the tabs.'],
          ['medo-tab', 'One tab.'],
          ['medo-tab__thumb, __icon', 'Selected thumb and icon.'],
          ['medo-tabs__panel', 'Panel.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled', 'data-scroll-start', 'data-scroll-end'],
      },
    },
    docs: {
      description: {
        component: 'Use tabs to switch between views of the same context, one panel at a time. Built on React Aria Tabs; panels stay mounted, so input is never lost.',
      },
    },
  },
  render: (args) => <ProjectTabs {...args} />,
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'md (tab 32, track 40) on desktop. lg (40 / 48) for touch: automatic below 640 px.' } } },
  render: () => (
    <Examples>
      <Example label="md">
        <ProjectTabs size="md" />
      </Example>
      <Example label="lg, fullWidth">
        <Tabs size="lg" fullWidth defaultSelectedKey="overview">
          <TabList aria-label="Project">
            <Tab id="overview">Overview</Tab>
            <Tab id="activity" count={3} countLabel="3 new">
              Activity
            </Tab>
            <Tab id="settings">Settings</Tab>
          </TabList>
          <TabPanel id="overview">
            <p style={panel}>24 open tasks, 7 due this week.</p>
          </TabPanel>
          <TabPanel id="activity">
            <p style={panel}>3 new comments.</p>
          </TabPanel>
          <TabPanel id="settings">
            <p style={panel}>Name, members and access.</p>
          </TabPanel>
        </Tabs>
      </Example>
    </Examples>
  ),
};

export const Content: Story = {
  name: 'Icons and counts',
  parameters: { docs: { description: { story: 'An icon helps when tabs are scanned often, then all tabs get one. The count shows items waiting in the tab.' } } },
  render: () => <ProjectTabs icons defaultSelectedKey="activity" />,
};

export const Disabled: Story = {
  parameters: { docs: { description: { story: 'A disabled tab stays visible but cannot be selected. Prefer hiding a tab the user can never use.' } } },
  render: () => <ProjectTabs defaultSelectedKey="overview" disabledKeys={['members']} />,
};

export const Overflow: Story = {
  name: 'Not enough space',
  parameters: { docs: { description: { story: 'When the track does not fit it scrolls horizontally, with a fade at the edge that still has tabs. Tabs never wrap.' } } },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <ProjectTabs defaultSelectedKey="overview" icons />
    </div>
  ),
};

export const UrlSync: Story = {
  name: 'Tab in the URL',
  parameters: {
    docs: {
      description: {
        story:
          'Keep the selected tab in the URL so reload, links and the back button work: `selectedKey={params.get("tab") ?? "overview"}` and ' +
          '`onSelectionChange={(key) => setParams({ tab: key })}` with your router. Here the URL is simulated below the tabs.',
      },
    },
  },
  render: function Render() {
    const [tab, setTab] = useState<Key>('overview');
    return (
      <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
        <ProjectTabs selectedKey={tab} onSelectionChange={setTab} />
        <span style={caption}>/projects/website-relaunch?tab={String(tab)}</span>
      </div>
    );
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    // findBy: wait until React Aria has rendered the collection.
    const overview = await canvas.findByRole('tab', { name: 'Overview' });
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    // Arrow keys move and select; the panel follows.
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: /Activity/ })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('3 new comments');
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true');
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith('settings');
  },
};

export const HighContrastTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'One focus ring in high contrast mode',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await canvas.findByRole('tab', { name: 'Overview' });
    await withForcedColors(async () => {
      // React Aria marks the whole component while the focus is somewhere inside it.
      await userEvent.tab();
      await expect(focusOutlines(canvasElement)).toEqual(['medo-tab::after']);
      await userEvent.tab();
      await expect(focusOutlines(canvasElement)).toEqual(['medo-tabs__panel']);
    });
  },
};
