import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Bell, CreditCard, Lock, User } from 'lucide-react';
import { Accordion, AccordionItem } from './Accordion';
import { Badge } from '../badge/Badge';
import { Link } from '../link/Link';
import { Switch } from '../switch/Switch';
import { interactionTest, Examples, semantic } from '../story-helpers';

const text: React.CSSProperties = { margin: 0, font: 'inherit', color: 'var(--medo-color-text-secondary)' };
const stack: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-content)' };

const answer = 'Answers stay short: two to four sentences. Link to a detail page instead of nesting another accordion.';
const faq = [
  { id: 'free', q: 'What does the free plan include?' },
  { id: 'cancel', q: 'Can I cancel at any time?' },
  { id: 'data', q: 'Where is my data stored?' },
  { id: 'nonprofit', q: 'Do you offer discounts for non-profits?' },
];

function Settings({ size = 'md' as 'md' | 'lg', single = false }) {
  return (
    <Accordion size={size} allowsMultipleExpanded={!single} defaultExpandedKeys={['notifications']} onExpandedChange={fn()}>
      <AccordionItem id="profile" icon={<User />} title="Profile" description="Name, photo and language">
        <p style={text}>Your name and photo are visible to your team.</p>
      </AccordionItem>
      <AccordionItem id="notifications" icon={<Bell />} title="Notifications" description="Email and push">
        <div style={stack}>
          <Switch labelPosition="start" description="Weekly summary and mentions" defaultSelected>
            Email notifications
          </Switch>
          <Switch labelPosition="start" description="Instant alerts on this device">
            Push notifications
          </Switch>
        </div>
      </AccordionItem>
      <AccordionItem
        id="billing"
        icon={<CreditCard />}
        title="Billing"
        description="Plan, invoices and payment method"
        badge={
          <Badge tone="danger" size="sm">
            Payment failed
          </Badge>
        }
      >
        <p style={text}>The last payment could not be collected. Update your payment method to keep your plan.</p>
      </AccordionItem>
      <AccordionItem id="security" icon={<Lock />} title="Security" description="Password and two-factor authentication">
        <p style={text}>Two-factor authentication is on.</p>
      </AccordionItem>
    </Accordion>
  );
}

function Faq({ size = 'lg' as 'md' | 'lg', count = 4 }) {
  const items = Array.from({ length: count }, (_, i) => faq[i % faq.length]).map((f, i) => ({ ...f, id: `${f.id}-${i}` }));
  return (
    <Accordion size={size} defaultExpandedKeys={[items[0].id]}>
      {items.map((f) => (
        <AccordionItem key={f.id} id={f.id} title={f.q}>
          <p style={text}>{answer}</p>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const meta = {
  title: 'Components/Data display/Accordion',
  component: Accordion,
  tags: ['autodocs', 'status:beta'],
  args: { size: 'md', allowsMultipleExpanded: true, children: null },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'], description: 'md: apps and settings; lg: websites and FAQs.' },
    allowsMultipleExpanded: { ...semantic, description: 'Several open at once (default). false: one at a time. See the story “One at a time”.' },
    headingLevel: semantic,
    expandAll: { control: false, description: 'Shown above groups with more than 6 sections.' },
    expandAllLabel: semantic,
    collapseAllLabel: semantic,
    children: { control: false },
  },
  parameters: {
    medo: {
      figma: '288:26',
      subtitle: 'Sections that open and close in place: settings groups in apps, FAQs on websites.',
      usage: {
        when: ['Settings groups and long forms in apps.', 'FAQs and details on websites that not everyone needs.'],
        whenNot: ['Content everyone needs: show it.', 'Switching between views: use Tabs.', 'A single “show more”: use a disclosure button.'],
        do: ['Write titles that say what is inside.', 'Open the most important sections by default.', 'Use “Expand all” from 7 sections.'],
        dont: ['Close sections people opened.', 'Put an accordion inside an accordion.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the first header with the next element.', '“Profile, button, collapsed”, as a heading of level 3. The order of the words differs between screen readers.'],
            ['Activate it.', '“Expanded”. The focus stays on the header.'],
            ['Move to the next element.', 'The content of the section, before the next header.'],
            ['Go to the header “Billing”.', '“Billing, Payment failed, button, collapsed”. The badge is read with the title.'],
            ['Go back to “Profile”, activate it again and move to the next element.', '“Collapsed”, then the header “Notifications”. Closed content is not read.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves between the headers and into open panels.'],
          ['Enter / Space', 'Opens or closes the section.'],
        ],
        notes: [
          'Each header is a button inside a real heading (`headingLevel`).',
          'Announced as expanded or collapsed; description and badge are read with the title.',
          'Closed panels stay findable by the browser search (`hidden="until-found"`).',
          'A link to an item’s `id` opens and scrolls to it.',
        ],
      },
      styling: {
        classes: [
          ['medo-accordion', 'Group; `--md` or `--lg`.'],
          ['medo-accordion__item', 'One section.'],
          ['medo-accordion__heading, __trigger', 'Heading and header button.'],
          ['medo-accordion__icon, __title, __description, __badge, __chevron', 'Parts of the header.'],
          ['medo-accordion__panel, __content', 'Panel.'],
        ],
        states: ['data-expanded', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use an accordion to show and hide sections in place, like settings groups or FAQs. Built on React Aria DisclosureGroup; each header is a button inside a real heading (`headingLevel`).',
      },
    },
  },
  render: (args) => (
    <div>
      <Settings size={args.size} single={!args.allowsMultipleExpanded} />
    </div>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  name: 'Sizes',
  parameters: { docs: { description: { story: 'md for apps and settings (icon, description, badge), lg for websites and FAQs (questions as titles).' } } },
  render: () => (
    <Examples>
      <Settings />
      <Faq />
    </Examples>
  ),
};

export const Single: Story = {
  name: 'One at a time',
  parameters: {
    docs: {
      description: {
        story:
          '`allowsMultipleExpanded={false}`: opening a section closes the other. Only for short, mutually exclusive steps, never for content users want to compare.',
      },
    },
  },
  render: () => (
    <div>
      <Settings single />
    </div>
  ),
};

export const Disabled: Story = {
  parameters: { docs: { description: { story: 'A disabled section shows its header in text/disabled and can’t be opened. Hover and pressed only color the header.' } } },
  render: () => (
    <div>
      <Accordion>
        <AccordionItem id="team" icon={<User />} title="Team" description="Members and roles">
          <p style={text}>Invite people and set their roles.</p>
        </AccordionItem>
        <AccordionItem id="sso" icon={<Lock />} title="Single sign-on" description="Available on the Enterprise plan" isDisabled>
          <p style={text}>Not available.</p>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

export const ExpandAll: Story = {
  name: 'More than 6 sections',
  parameters: { docs: { description: { story: 'Groups with more than 6 sections get “Expand all” / “Collapse all” above them (only when several may be open).' } } },
  render: () => (
    <div>
      <Faq count={8} />
    </div>
  ),
};

export const DeepLink: Story = {
  name: 'Deep link',
  parameters: { docs: { description: { story: 'A link to an item’s id opens it and scrolls to it, on load and on every hash change. Try the link below.' } } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
      <p style={{ margin: 0 }}>
        Something wrong with a payment? <Link href="#billing">Open billing</Link>
      </p>
      <Settings />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const profile = canvas.getByRole('button', { name: /Profile/ });
    await expect(profile).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(profile);
    await expect(profile).toHaveAttribute('aria-expanded', 'true');
    // Several open at once: Notifications stays open.
    await expect(canvas.getByRole('button', { name: /Notifications/ })).toHaveAttribute('aria-expanded', 'true');
    // Keyboard: Enter toggles the focused header.
    await userEvent.keyboard('{Enter}');
    await expect(profile).toHaveAttribute('aria-expanded', 'false');
    await expect(args.size).toBe('md');
  },
};

function OnRequest() {
  const [shown, setShown] = useState(false);
  return shown ? <Settings /> : <button onClick={() => setShown(true)}>Show</button>;
}

/** The address of the page: a stray % is no reason to fail, and the section of the link is open for everyone. */
export const HashTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: address with a hash',
  render: () => <OnRequest />,
  play: async ({ canvas, userEvent }) => {
    const address = window.location.href;
    const go = (hash: string) => {
      window.history.replaceState(null, '', hash);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    };
    try {
      window.history.replaceState(null, '', '#100%');
      await userEvent.click(canvas.getByRole('button', { name: 'Show' }));
      const billing = await canvas.findByRole('button', { name: /Billing/ });
      await expect(billing).toHaveAttribute('aria-expanded', 'false');
      go('#billing');
      await waitFor(() => expect(billing).toHaveAttribute('aria-expanded', 'true'));
      // One press closes it.
      await userEvent.click(billing);
      await expect(billing).toHaveAttribute('aria-expanded', 'false');
    } finally {
      window.history.replaceState(null, '', address);
    }
  },
};
