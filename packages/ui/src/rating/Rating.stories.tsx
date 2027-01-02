import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { Rating, RatingField } from './Rating';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Form } from '../form/Form';
import { TextField } from '../text-field/TextField';
import { Example, Examples, interactionTest, resizeViewport, tokenColor } from '../story-helpers';

const onChange = fn();

const meta = {
  title: 'Components/Data display/Rating',
  component: Rating,
  tags: ['autodocs', 'status:beta'],
  args: { value: 4.5, size: 'md', showValue: false, isCompact: false, children: '' },
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 5, step: 0.1 } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    showValue: { control: 'boolean', if: { arg: 'isCompact', truthy: false } },
    isCompact: { control: 'boolean' },
    children: { control: 'text', description: 'Text after the number, such as how many people rated.' },
    'aria-label': { control: false },
  },
  parameters: {
    medo: {
      figma: '828:184',
      subtitle: 'A value from 0 to 5 as stars, and a field that asks for one.',
      usage: {
        when: ['`Rating` shows how something was rated: a product in a list, the average above the reviews.', '`RatingField` asks people for their own rating in a form.'],
        whenNot: [
          'For a share of a whole or a progress: use a Meter or a Progress Bar.',
          'For a scale with names, such as “poor” to “excellent”: use a Radio Group, so every step can be read.',
          'For a yes or no, such as “Was this helpful?”: use two buttons.',
        ],
        do: [
          'Show the number beside the stars of an average, so nobody has to count.',
          'Say how many people rated when you show an average.',
          'Give a Rating Field a question as its label, and say what one star and five stars mean.',
          'Use one star and the number where a row is tight.',
        ],
        dont: ['Use the small size for a Rating Field. Stars of 16 px are for showing a value.', 'Ask for a rating and show the average with the same stars side by side.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', '“4.5 of 5 stars, image”.'],
            ['Go to the heading “Asking for a rating”, then to the first star.', '“How was your visit?, radio group”, then “1 star, radio button, not checked, 1 of 5”.'],
            ['Press the Right arrow key twice.', '“3 stars, radio button, checked, 3 of 5”.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the chosen star, or to the first one when nothing is chosen.'],
          ['Right arrow / Down arrow', 'Chooses one star more.'],
          ['Left arrow / Up arrow', 'Chooses one star less.'],
        ],
        notes: [
          'A Rating is one picture with the value as its name. The number shown beside it is hidden from screen readers, because the name says it already.',
          'A Rating Field is a radio group, as the W3C describes it for a rating. Its five stars are named “1 star” to “5 stars”. A choice cannot be taken back.',
          'The stars under the pointer fill up to the pointer. The focus ring stands on the chosen star.',
          'Filled stars have a contrast of 3 : 1 or more against every content surface, and so has the outline of an empty star. Filled and empty also differ by their shape, never by color alone.',
          'On a phone the stars of a Rating Field are 32 px with 12 px between them. On every touch screen each star has an area of 44 px.',
        ],
      },
      styling: {
        classes: [
          ['medo-rating', 'The stars with the number and the text after it.'],
          ['medo-rating--sm, --md, --lg', 'Stars of 16, 24 or 32 px.'],
          ['medo-rating__stars', 'The picture: five stars, or one in the compact form.'],
          ['medo-rating__star', 'One star. `data-fill` says `full`, `half` or `empty`.'],
          ['medo-rating__value, medo-rating__meta', 'The number and the text after it.'],
          ['medo-rating-field', 'The field: label, stars, helper text or error.'],
          ['medo-rating--field', 'The row of stars to choose from.'],
          ['medo-rating__option', 'One star to choose.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled', 'data-invalid'],
      },
    },
    docs: {
      description: {
        component:
          'A Rating shows a value from 0 to 5 as stars, to the nearest half star. A `RatingField` asks for a rating of one to five whole stars; it is a field with a label, helper text and an error, and works in a form. Styles: `medo-rating`.',
      },
    },
  },
  render: ({ children, ...args }) => <Rating {...args}>{children || undefined}</Rating>,
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--medo-layout-gap-group)' } as const;
const column = { display: 'grid', gap: 'var(--medo-layout-gap-fields)', inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' } as const;
const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };
const small = { margin: 0, font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' };

export const Playground: Story = {};

export const Values: Story = {
  parameters: { docs: { description: { story: 'The stars show a value to the nearest half star: 3.5, 4.3 as four and a half, 2 and 0.' } } },
  render: () => (
    <div style={row}>
      <Rating value={3.5} />
      <Rating value={4.3} />
      <Rating value={2} />
      <Rating value={0} />
    </div>
  ),
};

export const WithNumber: Story = {
  name: 'With the number',
  parameters: { docs: { description: { story: 'An average stands with its number, written the way the language of the page writes it, and with how many people rated.' } } },
  render: () => (
    <Examples>
      <Example label="With the number">
        <Rating value={4.5} showValue />
      </Example>
      <Example label="With the number of ratings">
        <Rating value={4.5} showValue>
          (128)
        </Rating>
      </Example>
      <Example label="One star and the number">
        <Rating value={4.6} isCompact>
          (128)
        </Rating>
      </Example>
    </Examples>
  ),
};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Small, 16 px, to show a value in a list. Medium, 24 px, is the default. Large, 32 px, for roomy places.' } } },
  render: () => (
    <Examples>
      <Example label="Small, 16 px">
        <Rating size="sm" value={3.5} showValue>
          (42)
        </Rating>
      </Example>
      <Example label="Medium, 24 px">
        <Rating value={3.5} showValue>
          (42)
        </Rating>
      </Example>
      <Example label="Large, 32 px">
        <Rating size="lg" value={3.5} showValue>
          (42)
        </Rating>
      </Example>
    </Examples>
  ),
};

export const Field: Story = {
  name: 'Asking for a rating',
  parameters: { docs: { description: { story: 'A `RatingField` has a question as its label. People choose whole stars, with the pointer, a finger or the arrow keys.' } } },
  render: () => (
    <div style={column}>
      <RatingField label="How was your visit?" description="One star is poor, five stars are excellent." />
    </div>
  ),
};

export const FieldStates: Story = {
  name: 'States of the field',
  parameters: { docs: { description: { story: 'Chosen, large, disabled, and with an error that says what is missing.' } } },
  render: () => (
    <Examples>
      <Example label="Chosen">
        <RatingField label="Your rating" defaultValue={4} />
      </Example>
      <Example label="Large">
        <RatingField label="Your rating" size="lg" defaultValue={3} />
      </Example>
      <Example label="Disabled">
        <RatingField label="Your rating" defaultValue={3} isDisabled />
      </Example>
      <Example label="Error">
        <RatingField label="Your rating" isRequired isInvalid errorMessage="Choose a rating." />
      </Example>
    </Examples>
  ),
};

function ReviewForm() {
  const [sent, setSent] = useState<number | null>(null);
  return (
    <Card title="Rate your visit">
      <Form className="medo-stack medo-gap-fields" onSave={(data) => setSent(Number(data.get('rating')))}>
        <RatingField name="rating" label="How was your visit?" description="One star is poor, five stars are excellent." errorMessage="Choose a rating." isRequired />
        <TextField multiline name="comment" label="Your comment (optional)" placeholder="What stood out?" />
        <div>
          <Button type="submit">Send rating</Button>
        </div>
        {sent != null && (
          <p style={small} role="status">
            Thank you. You gave {sent === 1 ? '1 star' : `${sent} stars`}.
          </p>
        )}
      </Form>
    </Card>
  );
}

const product = { display: 'grid', gap: 'var(--medo-space-1)', inlineSize: 'var(--medo-size-width-lg)', maxInlineSize: '100%' } as const;
const summary = { display: 'flex', alignItems: 'center', gap: 'var(--medo-space-4)' } as const;
const figure = { margin: 0, font: 'var(--medo-typography-display-md)', color: 'var(--medo-color-text-primary)' };

export const InUse: Story = {
  parameters: { docs: { description: { story: 'A form that asks for a rating, a product in a list, and the summary above the reviews.' } } },
  render: () => (
    <Examples>
      <Example label="A form" style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
        <ReviewForm />
      </Example>
      <Example label="A product in a list">
        <div style={product}>
          <p style={{ ...text, font: 'var(--medo-typography-label-md-strong)' }}>Desk lamp Lumen</p>
          <Rating size="sm" value={4.5} showValue>
            (128)
          </Rating>
          <p style={text}>€89.00</p>
        </div>
      </Example>
      <Example label="The summary of all ratings">
        <div style={summary}>
          <p style={figure} aria-hidden="true">
            4.6
          </p>
          <div style={{ display: 'grid', gap: 'var(--medo-space-1)' }}>
            <Rating value={4.6} />
            <p style={small}>Based on 128 ratings</p>
          </div>
        </div>
      </Example>
    </Examples>
  ),
};

const fills = (root: Element) => [...root.querySelectorAll('.medo-rating__star')].map((star) => star.getAttribute('data-fill'));

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-space-4)', justifyItems: 'start' }}>
      <span data-testid="half">
        <Rating value={4.5} showValue>
          (128)
        </Rating>
      </span>
      <span data-testid="rounded">
        <Rating value={4.3} />
        <Rating value={4.2} />
        <Rating value={7} />
        <Rating value={-1} />
      </span>
      <span data-testid="compact">
        <Rating value={4.6} isCompact />
      </span>
      <span data-testid="sizes">
        <Rating size="sm" value={3} />
        <Rating value={3} />
        <Rating size="lg" value={3} />
      </span>
      <I18nProvider locale="de-DE">
        <span data-testid="german">
          <Rating value={4.5} showValue />
        </span>
      </I18nProvider>
      <form data-testid="form">
        <RatingField name="rating" label="How was your visit?" description="One star is poor, five stars are excellent." onChange={onChange} />
      </form>
      <span data-testid="disabled">
        <RatingField aria-label="Your rating" defaultValue={2} isDisabled />
      </span>
      <span data-testid="error">
        <RatingField label="Your rating" isInvalid errorMessage="Choose a rating." />
      </span>
      <I18nProvider locale="de-DE">
        <span data-testid="german-field">
          <RatingField label="Wie war Ihr Besuch?" />
        </span>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const part = (id: string) => canvas.getByTestId(id);
    onChange.mockClear();

    await step('a rating is one picture named by its value; the number beside it is not read twice', async () => {
      const picture = within(part('half')).getByRole('img', { name: '4.5 of 5 stars' });
      await expect(fills(picture)).toEqual(['full', 'full', 'full', 'full', 'half']);
      await expect(within(part('half')).getByText('4.5')).toHaveAttribute('aria-hidden', 'true');
      await expect(within(part('half')).getByText('(128)')).not.toHaveAttribute('aria-hidden');
    });

    await step('the stars show the nearest half; the value stays between 0 and 5', async () => {
      const [up, down, high, low] = within(part('rounded')).getAllByRole('img');
      await expect(up).toHaveAccessibleName('4.3 of 5 stars');
      await expect(fills(up)).toEqual(['full', 'full', 'full', 'full', 'half']);
      await expect(fills(down)).toEqual(['full', 'full', 'full', 'full', 'empty']);
      await expect(high).toHaveAccessibleName('5 of 5 stars');
      await expect(fills(high)).toEqual(['full', 'full', 'full', 'full', 'full']);
      await expect(low).toHaveAccessibleName('0 of 5 stars');
      await expect(fills(low)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
    });

    await step('half a star: the first half of the filled star, in the color for ratings, on the outline', async () => {
      const star = part('half').querySelectorAll('.medo-rating__star')[4];
      const fill = star.querySelector('.medo-rating__fill')!;
      const outline = star.querySelector('.medo-rating__outline')!;
      await expect(getComputedStyle(fill).clipPath).toBe('inset(0px 50% 0px 0px)');
      await expect(getComputedStyle(fill).color).toBe(tokenColor('--medo-color-data-rating', canvasElement));
      await expect(getComputedStyle(fill).fill).toBe(tokenColor('--medo-color-data-rating', canvasElement));
      await expect(getComputedStyle(outline).color).toBe(tokenColor('--medo-color-border-strong', canvasElement));
      await expect(getComputedStyle(outline).fill).toBe('none');
      await expect(part('rounded').querySelector('[data-fill="empty"] .medo-rating__fill')).toBeNull();
    });

    await step('compact: one star and the number', async () => {
      const picture = within(part('compact')).getByRole('img', { name: '4.6 of 5 stars' });
      await expect(fills(picture)).toEqual(['full']);
      await expect(part('compact')).toHaveTextContent('4.6');
    });

    await step('three sizes', async () => {
      const sizes = [...part('sizes').querySelectorAll('.medo-rating')].map((rating) => rating.querySelector('.medo-rating__star')!.getBoundingClientRect().width);
      await expect(sizes).toEqual([16, 24, 32]);
    });

    await step('German: the name and the number as German writes them', async () => {
      await expect(within(part('german')).getByRole('img', { name: '4,5 von 5 Sternen' })).toBeInTheDocument();
      await expect(part('german')).toHaveTextContent('4,5');
    });

    const group = within(part('form')).getByRole('radiogroup', { name: 'How was your visit?' });
    const stars = within(group).getAllByRole('radio');

    await step('the field is a radio group of five stars, described by its helper text', async () => {
      await expect(stars.map((star) => star.getAttribute('aria-label'))).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars']);
      await expect(group).toHaveAccessibleDescription('One star is poor, five stars are excellent.');
      await expect(fills(group)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
    });

    await step('a press chooses; the stars fill up to the chosen one', async () => {
      await userEvent.click(stars[2]);
      await expect(onChange).toHaveBeenLastCalledWith(3);
      await expect(stars[2]).toBeChecked();
      await waitFor(() => expect(fills(group)).toEqual(['full', 'full', 'full', 'empty', 'empty']));
      await expect(new FormData(part('form') as HTMLFormElement).get('rating')).toBe('3');
    });

    await step('under the pointer the stars fill up to the pointer, then go back to the choice', async () => {
      const options = [...group.querySelectorAll('.medo-rating__option')];
      await userEvent.hover(options[4]);
      await waitFor(() => expect(fills(group)).toEqual(['full', 'full', 'full', 'full', 'full']));
      await userEvent.hover(options[0]);
      await waitFor(() => expect(fills(group)).toEqual(['full', 'empty', 'empty', 'empty', 'empty']));
      await userEvent.unhover(options[0]);
      await waitFor(() => expect(fills(group)).toEqual(['full', 'full', 'full', 'empty', 'empty']));
      // The options touch, so the pointer never stands between two stars.
      await expect(Math.abs(options[1].getBoundingClientRect().left - options[0].getBoundingClientRect().right)).toBeLessThan(0.5);
      // The first star starts where the label starts.
      const label = part('form').querySelector('.medo-field__label')!;
      await expect(Math.abs(options[0].querySelector('.medo-rating__star')!.getBoundingClientRect().left - label.getBoundingClientRect().left)).toBeLessThan(0.5);
    });

    await step('arrow keys choose one star more or less; the focus ring stands on the chosen star', async () => {
      stars[2].focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(onChange).toHaveBeenLastCalledWith(4);
      await expect(stars[3]).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      await expect(onChange).toHaveBeenLastCalledWith(2);
      await waitFor(() => expect(fills(group)).toEqual(['full', 'full', 'empty', 'empty', 'empty']));
      const star = stars[1].closest('.medo-rating__option')!.querySelector('.medo-rating__star')!;
      await waitFor(() => expect(getComputedStyle(star).boxShadow).not.toBe('none'));
      (document.activeElement as HTMLElement).blur();
    });

    await step('a disabled field keeps its choice', async () => {
      const disabled = within(part('disabled')).getByRole('radiogroup', { name: 'Your rating' });
      const [first, , , , last] = within(disabled).getAllByRole('radio');
      await expect(first).toBeDisabled();
      last.click();
      await expect(fills(disabled)).toEqual(['full', 'full', 'empty', 'empty', 'empty']);
      await expect(parseFloat(getComputedStyle(disabled.querySelector('.medo-rating__star')!).opacity)).toBeLessThan(1);
    });

    await step('an error says what is missing', async () => {
      const invalid = within(part('error')).getByRole('radiogroup', { name: 'Your rating' });
      await expect(invalid).toHaveAttribute('aria-invalid', 'true');
      await expect(invalid).toHaveAccessibleDescription('Choose a rating.');
    });

    await step('German: the names of the stars', async () => {
      const names = within(part('german-field'))
        .getAllByRole('radio')
        .map((star) => star.getAttribute('aria-label'));
      await expect(names).toEqual(['1 Stern', '2 Sterne', '3 Sterne', '4 Sterne', '5 Sterne']);
    });

    await step('on a phone the stars to choose are 32 px and stand 44 px apart; a rating that is shown keeps its size', async () => {
      try {
        if (!(await resizeViewport(390))) return;
        const options = [...group.querySelectorAll('.medo-rating__option')];
        await expect(options[0].querySelector('.medo-rating__star')!.getBoundingClientRect().width).toBe(32);
        await expect(options[1].getBoundingClientRect().left - options[0].getBoundingClientRect().left).toBe(44);
        await expect(parseFloat(getComputedStyle(options[0], '::before').blockSize)).toBe(44);
        await expect(part('sizes').querySelector('.medo-rating--sm .medo-rating__star')!.getBoundingClientRect().width).toBe(16);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        await resizeViewport(1200);
      }
    });
  },
};

export const RoundTest: Story = {
  ...interactionTest,
  name: 'Interaction test: a value between two stars',
  tags: ['!autodocs'],
  render: () => (
    <form>
      <RatingField name="average" label="Your last rating" defaultValue={4.5} isRequired />
      <RatingField name="held" label="Held by the app" value={3.2} />
      <RatingField name="high" label="Too high" defaultValue={9} />
      <RatingField name="none" label="None yet" value={0.4} />
    </form>
  ),
  play: async ({ canvas, canvasElement }) => {
    // The field shows and sends the same whole number.
    await expect(within(canvas.getByRole('radiogroup', { name: 'Your last rating' })).getByRole('radio', { name: '5 stars' })).toBeChecked();
    await expect(fills(canvas.getByRole('radiogroup', { name: 'Your last rating' }))).toEqual(['full', 'full', 'full', 'full', 'full']);
    await expect(fills(canvas.getByRole('radiogroup', { name: 'Held by the app' }))).toEqual(['full', 'full', 'full', 'empty', 'empty']);
    await expect(fills(canvas.getByRole('radiogroup', { name: 'None yet' }))).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
    await expect(Object.fromEntries(new FormData(canvasElement.querySelector('form')!))).toEqual({ average: '5', held: '3', high: '5' });
  },
};
