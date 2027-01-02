import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Bell, Building2, CreditCard, Mail, MessageSquare, Package, Truck, Zap } from 'lucide-react';
import { ChoiceCard } from './ChoiceCard';
import { Badge } from '../badge/Badge';
import { CheckboxGroup } from '../checkbox/Checkbox';
import { RadioGroup } from '../radio/Radio';
import { Example, Examples, StateGrid, focusOutlines, interactionTest, resizeViewport, spokenPhrases, tokenColor, transitionsEnded, withForcedColors } from '../story-helpers';

const column: CSSProperties = { maxInlineSize: 'var(--medo-size-width-xl)' };
const wide: CSSProperties = { maxInlineSize: 'var(--medo-size-width-6xl)' };

const onChange = fn();

const meta = {
  title: 'Components/Forms/Choice Card',
  component: ChoiceCard,
  tags: ['autodocs', 'status:beta'],
  args: {
    value: 'standard',
    children: 'Standard',
    description: 'Arrives in 3 to 5 working days.',
    trailing: 'Free',
    showControl: true,
    isDisabled: false,
  },
  argTypes: {
    value: { control: false },
    children: { control: 'text' },
    description: { control: 'text' },
    trailing: { control: 'text' },
    icon: { control: false },
    badge: { control: false },
  },
  parameters: {
    medo: {
      figma: '792:362',
      subtitle: 'A choice as a card, with room for an explanation, an icon or a price. One of the cards in a Radio Group, several in a Checkbox Group.',
      usage: {
        when: ['Two to six choices that need more than a label: a short explanation, a price, an icon.', 'A choice that carries the step, such as the delivery, the payment or the plan.'],
        whenNot: [
          'Short choices that need no explanation: use a Radio or a Checkbox.',
          'More than six choices: use a Select or a Combobox.',
          'To open a page or start an action: use a Card with a link, or a Button.',
          'One setting on or off: use a Switch.',
        ],
        do: [
          'Give the group a label that says what is chosen, and whether one or several.',
          'Keep the titles short and build every card of a group the same way.',
          'Put the cards in a row only when there are two to four with short texts. On a phone they always stand in one column.',
          'Choose the option most people need in advance, when one must be chosen.',
        ],
        dont: [
          'Put a Button, a link or a field inside a card. The whole card is one control.',
          'Hide the control on some cards of a group and show it on others.',
          'Hide the control when people could take the cards for links. The label of the group then has to say that they choose.',
        ],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the radio group.', '“Delivery, radio group”, then “Standard, radio button, checked, 1 of 3” with “Arrives in 3 to 5 working days. Free”.'],
            ['Go to “Express” and activate it.', '“Express, Fastest, radio button, checked” with “Arrives on the next working day. 4.90 €”. Standard is no longer checked.'],
            ['Turn off Show control (`showControl`), then go back to the radio group.', 'The same: “Standard, radio button, checked, 1 of 3”. The cards are still radio buttons.'],
            ['Go to the heading “One choice or several”, then to the group “Notify me by”.', '“Notify me by, group”, then “Email, checkbox, checked” and “SMS, checkbox, not checked”.'],
          ],
        },
        keyboard: [
          ['Tab', 'In a Radio Group: moves into the group, to the chosen card. In a Checkbox Group: moves from card to card.'],
          ['Arrow keys', 'In a Radio Group: move to the next card and choose it.'],
          ['Space', 'Chooses the card. In a Checkbox Group it also removes the choice again.'],
        ],
        notes: [
          'A card is a real radio button or checkbox. The title is its name, the description and the value at the end are read after it.',
          'The whole card is the area to press, so it is larger than 44 px on every side.',
          'A chosen card has a thicker edge in the action color, a tinted surface and a checked control. The edge has a contrast of 3 : 1 or more against the surface.',
          'Without the control the edge and the surface alone show the choice. Screen readers still hear radio buttons or checkboxes. The label of the group says whether one or several can be chosen.',
          'The focus ring stands around the whole card.',
          'The icon is decoration and is not read.',
        ],
      },
      styling: {
        classes: [
          ['medo-choice-card', 'The card. It also has `medo-choice` and `medo-radio` or `medo-checkbox`, which draw the control.'],
          ['medo-choice-card--plain', 'No control: the edge and the surface show the choice.'],
          ['medo-choice-card--icon', 'The card has an icon; the description starts below the title.'],
          ['medo-choice-card__button', 'The label with the control, the icon and the title. Its area covers the whole card.'],
          ['medo-choice-card__icon, medo-choice-card__title', 'The icon and the title with the Badge.'],
          ['medo-choice-card__description, medo-choice-card__trailing', 'The text below the title and the value at the end of the first line.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-invalid', 'data-disabled', 'data-readonly'],
      },
    },
    docs: {
      description: {
        component:
          'A Choice Card is a radio button or a checkbox with room: a title, a short explanation, an icon, a Badge and a value at the end. It stands inside a `RadioGroup`, where one card is chosen, or a `CheckboxGroup`, where several are. The group gives the label, the error message and the name in a form. Built on React Aria `RadioField` and `CheckboxField`.',
      },
    },
  },
  render: (args) => (
    <div style={column}>
      <RadioGroup label="Delivery" defaultValue="standard" onChange={onChange}>
        <ChoiceCard {...args} />
        <ChoiceCard value="express" description="Arrives on the next working day." trailing="4.90 €" badge={<Badge size="sm">Fastest</Badge>} showControl={args.showControl}>
          Express
        </ChoiceCard>
        <ChoiceCard value="pickup" description="Ready in two hours at a store near you." trailing="Free" showControl={args.showControl}>
          Pick-up
        </ChoiceCard>
      </RadioGroup>
    </div>
  ),
} satisfies Meta<typeof ChoiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const OneOrSeveral: Story = {
  name: 'One choice or several',
  parameters: {
    docs: {
      description: {
        story: 'In a `RadioGroup` one card is chosen and the cards show a circle. In a `CheckboxGroup` any number is chosen and they show a box.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="One: in a Radio Group">
        <div style={column}>
          <RadioGroup label="Plan" defaultValue="team">
            <ChoiceCard value="solo" description="For one person.">
              Solo
            </ChoiceCard>
            <ChoiceCard value="team" description="Up to ten people.">
              Team
            </ChoiceCard>
          </RadioGroup>
        </div>
      </Example>
      <Example label="Several: in a Checkbox Group">
        <div style={column}>
          <CheckboxGroup label="Notify me by" defaultValue={['email']}>
            <ChoiceCard value="email" description="To the address of your account.">
              Email
            </ChoiceCard>
            <ChoiceCard value="sms" description="Costs of your provider may apply.">
              SMS
            </ChoiceCard>
          </CheckboxGroup>
        </div>
      </Example>
    </Examples>
  ),
};

export const Contents: Story = {
  name: 'What a card holds',
  parameters: {
    docs: {
      description: {
        story: 'The title is always there. A description, an icon, a Badge and a value at the end are added as the choice needs them. Build every card of a group the same way.',
      },
    },
  },
  render: () => (
    <Examples>
      {(
        [
          ['Title', {}],
          ['With a description', { description: 'Arrives in 3 to 5 working days.' }],
          ['With an icon', { description: 'Arrives in 3 to 5 working days.', icon: <Truck /> }],
          [
            'With a Badge',
            {
              description: 'Arrives in 3 to 5 working days.',
              badge: <Badge size="sm">Popular</Badge>,
            },
          ],
          [
            'With a value at the end',
            {
              description: 'Arrives in 3 to 5 working days.',
              trailing: '2.90 €',
            },
          ],
          [
            'With all parts',
            {
              description: 'Arrives in 3 to 5 working days.',
              icon: <Truck />,
              badge: <Badge size="sm">Popular</Badge>,
              trailing: '2.90 €',
            },
          ],
        ] as [
          string,
          {
            description?: string;
            icon?: ReactNode;
            badge?: ReactNode;
            trailing?: string;
          },
        ][]
      ).map(([label, parts]) => (
        <Example key={label} label={label}>
          <div style={column}>
            <RadioGroup aria-label={label}>
              <ChoiceCard value="standard" {...parts}>
                Standard
              </ChoiceCard>
            </RadioGroup>
          </div>
        </Example>
      ))}
    </Examples>
  ),
};

export const Row: Story = {
  name: 'In a row',
  parameters: {
    docs: {
      description: {
        story:
          'With `orientation="horizontal"` on the group the cards stand side by side in columns of equal width. Use it for two to four cards with short texts. On a phone they always stand in one column.',
      },
    },
  },
  render: () => (
    <div style={wide}>
      <RadioGroup label="Plan" orientation="horizontal" defaultValue="team">
        <ChoiceCard value="solo" description="For one person." trailing="0 €">
          Solo
        </ChoiceCard>
        <ChoiceCard value="team" description="Up to ten people." trailing="29 €">
          Team
        </ChoiceCard>
        <ChoiceCard value="company" description="Any number of people." trailing="99 €">
          Company
        </ChoiceCard>
      </RadioGroup>
    </div>
  ),
};

export const WithoutControl: Story = {
  name: 'Without the control',
  parameters: {
    docs: {
      description: {
        story:
          'With `showControl={false}` the edge and the surface alone show the choice. It suits a few cards that carry a step, such as a plan. The label of the group says whether one or several can be chosen, because the cards no longer show it.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="One of them">
        <div style={wide}>
          <RadioGroup label="Choose one plan" orientation="horizontal" defaultValue="team">
            <ChoiceCard value="solo" description="For one person." icon={<Package />} showControl={false}>
              Solo
            </ChoiceCard>
            <ChoiceCard value="team" description="Up to ten people." icon={<Building2 />} showControl={false}>
              Team
            </ChoiceCard>
          </RadioGroup>
        </div>
      </Example>
      <Example label="Several of them">
        <div style={column}>
          <CheckboxGroup label="Choose all that you want" defaultValue={['email', 'push']}>
            <ChoiceCard value="email" icon={<Mail />} showControl={false}>
              Email
            </ChoiceCard>
            <ChoiceCard value="sms" icon={<MessageSquare />} showControl={false}>
              SMS
            </ChoiceCard>
            <ChoiceCard value="push" icon={<Bell />} showControl={false}>
              Push
            </ChoiceCard>
          </CheckboxGroup>
        </div>
      </Example>
    </Examples>
  ),
};

/** The card as plain HTML with the state attributes, as React Aria sets them. */
function card(kind: 'radio' | 'checkbox', state: Record<string, string>, plain = false) {
  const { 'data-hovered': hovered, 'data-focus-visible': focused, ...onCard } = state;
  const onButton = { 'data-hovered': hovered, 'data-focus-visible': focused };
  return (
    <div className={`medo-choice medo-${kind} medo-choice--md medo-choice-card${plain ? ' medo-choice-card--plain' : ''}`} style={{ inlineSize: 'var(--medo-size-width-md)' }} {...onCard}>
      <span className="medo-choice-card__button" {...onButton}>
        {!plain && (
          <span className="medo-choice__control">
            {kind === 'checkbox' && 'data-selected' in state && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            )}
          </span>
        )}
        <span className="medo-choice-card__title">Standard</span>
      </span>
      <div className="medo-choice-card__details">
        <span className="medo-choice-card__description">3 to 5 working days</span>
      </div>
    </div>
  );
}

export const States: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Under the pointer the edge gets darker. A chosen card has a thicker edge in the action color and a tinted surface. The focus ring stands around the whole card. A card that cannot be chosen has a gray surface and a gray title; its description stays readable, so it can say why. When it is chosen and disabled, its edge stays thicker.',
      },
    },
  },
  render: () => (
    <StateGrid
      states={(
        [
          ['Default', {}],
          ['Hover', { 'data-hovered': '' }],
          ['Chosen', { 'data-selected': '' }],
          ['Focus', { 'data-focus-visible': '' }],
          ['Chosen and focus', { 'data-selected': '', 'data-focus-visible': '' }],
          ['Disabled', { 'data-disabled': '' }],
          ['Chosen and disabled', { 'data-selected': '', 'data-disabled': '' }],
          ['Error', { 'data-invalid': '' }],
        ] as [string, Record<string, string>][]
      ).map(([label, state]) => [
        label,
        <>
          {card('radio', state)}
          {card('checkbox', state)}
          {card('radio', state, true)}
        </>,
      ])}
    />
  ),
};

export const Invalid: Story = {
  name: 'With an error',
  parameters: {
    docs: {
      description: {
        story: 'The group shows the message below the cards and says how to fix it. The cards get a red edge until one is chosen.',
      },
    },
  },
  render: () => (
    <div style={column}>
      <RadioGroup label="Delivery" isRequired isInvalid errorMessage="Choose how you want to get your order.">
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" description="Arrives on the next working day." trailing="4.90 €">
          Express
        </ChoiceCard>
      </RadioGroup>
    </div>
  ),
};

export const InUse: Story = {
  name: 'In a checkout',
  parameters: {
    docs: {
      description: {
        story: 'Two steps of a checkout: how the order arrives and how it is paid. Each group has one chosen card from the start, and an option that is not offered says why.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--medo-layout-gap-fields)',
        maxInlineSize: 'var(--medo-size-width-2xl)',
      }}
    >
      <RadioGroup label="Delivery" name="delivery" defaultValue="standard">
        <ChoiceCard value="standard" icon={<Truck />} description="Arrives in 3 to 5 working days." trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" icon={<Zap />} description="Arrives on the next working day." trailing="4.90 €" badge={<Badge size="sm">Fastest</Badge>}>
          Express
        </ChoiceCard>
        <ChoiceCard value="pickup" icon={<Package />} description="Not offered for this order: one item ships from the maker." trailing="Free" isDisabled>
          Pick-up
        </ChoiceCard>
      </RadioGroup>
      <RadioGroup label="Payment" name="payment" defaultValue="card">
        <ChoiceCard value="card" icon={<CreditCard />} description="Visa, Mastercard or American Express.">
          Card
        </ChoiceCard>
        <ChoiceCard value="invoice" icon={<Mail />} description="Pay within 14 days after delivery.">
          Invoice
        </ChoiceCard>
      </RadioGroup>
    </div>
  ),
};

/* ---------- Tests ---------- */

const edgeOf = (el: Element) => getComputedStyle(el, '::before');

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-fields)' }}>
      <div style={column}>
        <RadioGroup label="Delivery" defaultValue="standard" onChange={onChange}>
          <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free">
            Standard
          </ChoiceCard>
          <ChoiceCard value="express" description="Arrives on the next working day." trailing="4.90 €" badge={<Badge size="sm">Fastest</Badge>} icon={<Zap />}>
            Express
          </ChoiceCard>
          <ChoiceCard value="pickup" description="Not offered for this order." isDisabled>
            Pick-up
          </ChoiceCard>
        </RadioGroup>
      </div>
      <div style={column}>
        <CheckboxGroup label="Notify me by" defaultValue={['email']}>
          <ChoiceCard value="email" showControl={false}>
            Email
          </ChoiceCard>
          <ChoiceCard value="sms" showControl={false}>
            SMS
          </ChoiceCard>
        </CheckboxGroup>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const standard = canvas.getByRole('radio', { name: 'Standard' });
    const express = canvas.getByRole('radio', { name: 'Express Fastest' });
    const pickup = canvas.getByRole('radio', { name: 'Pick-up' });
    const cardOf = (input: Element) => input.closest('.medo-choice-card')!;
    const primary = tokenColor('--medo-color-action-control', canvasElement);
    const thick = getComputedStyle(canvasElement).getPropertyValue('--medo-border-width-thick').trim();

    await step('a card is a radio button; description and value are read after its name', async () => {
      await expect(standard).toBeChecked();
      await expect(express).toHaveAccessibleDescription('Arrives on the next working day. 4.90 €');
      // The description and the value are two parts of one text: a space keeps them apart in every browser.
      await expect(cardOf(express).querySelector('.medo-choice-card__details')).toHaveTextContent('Arrives on the next working day. 4.90 €', { normalizeWhitespace: false });
      await expect(pickup).toBeDisabled();
      // The icon is decoration.
      await expect(cardOf(express).querySelector('.medo-choice-card__icon')).toHaveAttribute('aria-hidden', 'true');
    });

    await step('a press anywhere on the card chooses it, also on the description and on the edge', async () => {
      // What the pointer meets at a place of the card: always the label, whose area covers the card.
      const at = (el: Element, fromEnd = false) => {
        const box = el.getBoundingClientRect();
        const hit = fromEnd ? document.elementFromPoint(box.right - 8, box.bottom - 8)! : document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)!;
        expect(hit.closest('.medo-choice-card__button')).not.toBeNull();
        return hit;
      };
      await userEvent.click(at(canvas.getByText('Arrives on the next working day.')));
      await expect(express).toBeChecked();
      await expect(onChange).toHaveBeenLastCalledWith('express');
      // In the corner at the end: in the padding, far from the title.
      await userEvent.click(at(cardOf(standard), true));
      await expect(standard).toBeChecked();
      // A card that is not offered does not react.
      await userEvent.click(at(canvas.getByText('Not offered for this order.')));
      await expect(pickup).not.toBeChecked();
    });

    await step('the chosen card has a thick edge in the action color and a tinted surface', async () => {
      const chosen = cardOf(standard);
      // Under the pointer the edge of a chosen card is one step darker, not gray as on a card that is not chosen.
      const darker = tokenColor('--medo-color-action-control-hover', canvasElement);
      await userEvent.hover(chosen.querySelector('.medo-choice-card__button')!);
      await waitFor(() => expect(edgeOf(chosen).borderTopColor).toBe(darker));
      await userEvent.hover(canvas.getByText('Notify me by'));
      await transitionsEnded(chosen);
      await waitFor(() => expect(edgeOf(chosen).borderTopColor).toBe(primary));
      await expect(edgeOf(chosen).borderTopWidth).toBe(thick);
      await expect(getComputedStyle(chosen).backgroundColor).toBe(tokenColor('--medo-color-surface-brand-subtle', canvasElement));
      // The thicker edge moves nothing: both cards keep the same size of their content box.
      await expect(getComputedStyle(chosen).paddingTop).toBe(getComputedStyle(cardOf(express)).paddingTop);
      await expect(edgeOf(cardOf(express)).borderTopWidth).toBe(getComputedStyle(canvasElement).getPropertyValue('--medo-border-width-thin').trim());
    });

    await step('keyboard: Tab enters on the chosen card, the arrows move and choose, the ring is around the card', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.tab();
      await expect(standard).toHaveFocus();
      await expect(getComputedStyle(cardOf(standard)).boxShadow).not.toBe('none');
      await userEvent.keyboard('{ArrowDown}');
      await expect(express).toBeChecked();
      await expect(express).toHaveFocus();
      // The disabled card is skipped: the next arrow goes back to the first.
      await userEvent.keyboard('{ArrowDown}');
      await expect(standard).toBeChecked();
    });

    await step('in a Checkbox Group several cards are chosen, and a card without its control is still a checkbox', async () => {
      const email = canvas.getByRole('checkbox', { name: 'Email' });
      const sms = canvas.getByRole('checkbox', { name: 'SMS' });
      await expect(email).toBeChecked();
      await expect(cardOf(email).querySelector('.medo-choice__control')).toBeNull();
      await userEvent.click(canvas.getByText('SMS'));
      await expect(sms).toBeChecked();
      await expect(email).toBeChecked();
      await userEvent.hover(canvas.getByText('Delivery'));
      await waitFor(() => expect(edgeOf(cardOf(sms)).borderTopColor).toBe(primary));
      await userEvent.click(canvas.getByText('Email'));
      await expect(email).not.toBeChecked();
    });
  },
};

export const InvalidHoverTest: Story = {
  ...interactionTest,
  name: 'Interaction test: error on hover',
  tags: ['!autodocs'],
  render: Invalid.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    // A card with an error keeps its red edge under the pointer.
    const card = canvas.getByRole('radio', { name: 'Express' }).closest('.medo-choice-card')!;
    const danger = tokenColor('--medo-color-border-danger', canvasElement);
    await transitionsEnded(card);
    await expect(edgeOf(card).borderTopColor).toBe(danger);
    await userEvent.hover(card.querySelector('.medo-choice-card__button')!);
    await waitFor(() => expect(card.querySelector('[data-hovered]')).not.toBeNull());
    // The edge is a pseudo-element: wait for its transition too.
    await Promise.allSettled(card.getAnimations({ subtree: true }).map((animation) => animation.finished));
    await expect(edgeOf(card).borderTopColor).toBe(danger);
  },
};

export const RowTest: Story = {
  ...interactionTest,
  name: 'Interaction test: row and phone',
  tags: ['!autodocs'],
  render: Row.render,
  play: async ({ canvas }) => {
    const cards = () => canvas.getAllByRole('radio').map((input) => input.closest('.medo-choice-card')!.getBoundingClientRect());
    try {
      if (await resizeViewport(1200)) {
        const [a, b, c] = cards();
        // Side by side, in columns of equal width.
        await expect(a.top).toBe(b.top);
        await expect(Math.abs(a.width - b.width)).toBeLessThan(1);
        await expect(Math.abs(b.width - c.width)).toBeLessThan(1);
        await expect(b.left).toBeGreaterThan(a.right);
      }
      if (!(await resizeViewport(390))) return;
      const [a, b] = cards();
      // On a phone one column, each card as wide as the group, and high enough for a finger.
      await expect(b.top).toBeGreaterThan(a.bottom);
      await expect(Math.abs(a.left - b.left)).toBeLessThan(1);
      await expect(a.height).toBeGreaterThanOrEqual(44);
      await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    } finally {
      await resizeViewport(1200);
    }
  },
};

const CARD_PHRASES = [
  'radiogroup, Delivery, orientated vertically',
  'radio, Standard, Arrives in 3 to 5 working days. Free, checked, position 1, set size 2',
  'radio, Express Fastest, Arrives on the next working day., not checked, position 2, set size 2',
  'end of radiogroup, Delivery, orientated vertically',
];

export const ScreenReaderTest: Story = {
  ...interactionTest,
  name: 'Screen reader test',
  tags: ['!autodocs'],
  render: () => (
    <div style={column}>
      <RadioGroup label="Delivery" defaultValue="standard">
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free" icon={<Truck />}>
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" description="Arrives on the next working day." badge={<Badge size="sm">Fastest</Badge>}>
          Express
        </ChoiceCard>
      </RadioGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(await spokenPhrases(canvasElement)).toEqual(CARD_PHRASES);
  },
};

export const HighContrastTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'One focus ring in high contrast mode',
  play: async ({ canvasElement, userEvent }) => {
    await withForcedColors(async () => {
      await userEvent.tab();
      await expect(focusOutlines(canvasElement)).toHaveLength(1);
    });
  },
};
