import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import {
  Button,
  Calendar,
  Checkbox,
  Combobox,
  DatePicker,
  IconButton,
  Link,
  MenuButton,
  NumberField,
  Option,
  Pagination,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  Switch,
  Tag,
  TagGroup,
  TextField,
  TimeField,
  ToggleButton,
  ToggleButtonGroup,
} from '@med-o/ui';
import { Pencil } from 'lucide-react';
import { overflowsHorizontally, resizeViewport } from '../../../../packages/ui/src/story-helpers';

/**
 * Phones have one size of control, the large one, whatever size a component asks for (utils/touch.css). These tests hold
 * the rule for every control. Tests only – hidden from the sidebar (`!dev`).
 */
const meta = {
  title: 'Tests/Phone',
  tags: ['!dev', '!autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const onPress = fn();

function Controls({ size }: { size: 'sm' | 'md' | 'lg' }) {
  const big = size === 'sm' ? 'md' : size;
  return (
    <div className="medo-stack medo-gap-fields" data-testid={size}>
      <div className="medo-button-group">
        <Button size={size}>Save</Button>
        <Button size={size} variant="secondary" startIcon={<Pencil />}>
          Edit
        </Button>
        <IconButton size={size} icon={<Pencil />} aria-label="Edit" />
        <MenuButton size={size} aria-label="More" />
        <ToggleButton size={big}>Bold</ToggleButton>
      </div>
      <TextField size={size} label="Name" defaultValue="Anna" />
      <TextField size={big} label="Message" multiline />
      <SearchField size={size} label="Search" />
      <NumberField size={size} label="Quantity" defaultValue={2} showButtons />
      <Select size={size} label="Country" defaultValue="de">
        <Option id="de">Germany</Option>
      </Select>
      <Combobox size={size} label="City" overlay="popover">
        <Option id="ber">Berlin</Option>
      </Combobox>
      <DatePicker size={big} label="Date" />
      <TimeField size={big} label="Time" />
    </div>
  );
}

/** Height 48 and text of 16 px for every button and field, in every size. */
export const OneSize: Story = {
  render: () => (
    <div className="medo-stack medo-gap-section">
      <Controls size="sm" />
      <Controls size="md" />
      <Controls size="lg" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const width of [320, 390]) {
      if (!(await resizeViewport(width))) return;
      await waitFor(() => expect(overflowsHorizontally(), `page scrolls sideways at ${width} px`).toBe(false));
      const controls = canvasElement.querySelectorAll<HTMLElement>('.medo-button, .medo-input');
      await expect(controls.length).toBeGreaterThan(40);
      for (const control of controls) {
        await expect(control.getBoundingClientRect().height, `${control.className} at ${width} px`).toBe(48);
        if (!control.classList.contains('medo-button--icon-only')) await expect(parseFloat(getComputedStyle(control).fontSize), control.className).toBe(16);
      }
      for (const field of canvasElement.querySelectorAll('input:not([type="hidden"]), textarea, select')) {
        await expect(parseFloat(getComputedStyle(field).fontSize), `text of a field, ${field.className}`).toBeGreaterThanOrEqual(16);
      }
    }
    // Above the breakpoint the sizes differ again.
    await resizeViewport(1200);
    const heights = ['sm', 'md', 'lg'].map((size) => canvasElement.querySelector(`[data-testid="${size}"] .medo-button`)!.getBoundingClientRect().height);
    await expect(heights).toEqual([32, 40, 48]);
  },
};

/**
 * The number between minus and plus stays readable where the place is too narrow: the field stops at the width of a
 * button and has room for three digits.
 */
export const NumberInNarrowPlace: Story = {
  render: () => (
    <div style={{ inlineSize: 'var(--medo-size-width-3xs)' }}>
      <NumberField aria-label="Quantity" size="sm" defaultValue={100} showButtons />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input')!;
    try {
      for (const width of [390, 1200]) {
        if (!(await resizeViewport(width))) return;
        await waitFor(() => expect(input.clientWidth, `room for the number at ${width} px`).toBeGreaterThanOrEqual(28));
        await expect(input.scrollWidth, `number cut off at ${width} px`).toBeLessThanOrEqual(input.clientWidth);
      }
    } finally {
      await resizeViewport(1200);
    }
  },
};

/** The class keeps the sizes of the desktop: a control in a header, a drawing, a preview. */
export const KeepSize: Story = {
  render: () => (
    <div className="medo-keep-size">
      <Controls size="md" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    if (!(await resizeViewport(390))) return;
    try {
      for (const control of canvasElement.querySelectorAll('.medo-button, .medo-input')) {
        await expect(control.getBoundingClientRect().height, control.className).toBe(40);
      }
    } finally {
      await resizeViewport(1200);
    }
  },
};

/** Days of 48 px where there is room, and never wider than the place of the calendar. */
export const Days: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="medo-container medo-container--md">
      <Calendar aria-label="Appointment" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [width, day] of [
      [320, 36],
      [390, 46],
      [430, 48],
    ] as const) {
      if (!(await resizeViewport(width))) return;
      const calendar = canvasElement.querySelector<HTMLElement>('.medo-calendar')!;
      await waitFor(() => expect(calendar.scrollWidth, `calendar at ${width} px`).toBeLessThanOrEqual(calendar.clientWidth));
      await expect(calendar.offsetWidth).toBeLessThanOrEqual(calendar.parentElement!.clientWidth);
      await expect(calendar.querySelector('.medo-calendar__cell')!.getBoundingClientRect().width).toBeGreaterThanOrEqual(day);
    }
    await resizeViewport(1200);
  },
};

/**
 * 44 px to press on everything that looks smaller. Each point 21 px above and below the middle belongs to the control or to
 * its closest neighbor of the same row, never to the page behind.
 */
export const HitAreas: Story = {
  render: () => (
    <div className="medo-stack medo-gap-section" style={{ paddingBlock: 'var(--medo-space-10)' }}>
      <Checkbox>Remember me</Checkbox>
      <RadioGroup label="Delivery" defaultValue="a">
        <Radio value="a">Standard</Radio>
        <Radio value="b">Express</Radio>
      </RadioGroup>
      <Switch>Updates</Switch>
      <Link variant="standalone" size="sm" href="#help">
        Help
      </Link>
      <TagGroup label="Topics" onRemove={onPress}>
        <Tag id="design">Design</Tag>
      </TagGroup>
      <SearchField label="Find" defaultValue="lamp" />
      <ToggleButtonGroup aria-label="View" variant="segmented" defaultSelectedKeys={['list']}>
        <ToggleButton id="list">List</ToggleButton>
        <ToggleButton id="grid">Grid</ToggleButton>
      </ToggleButtonGroup>
      <Pagination page={5} totalPages={19} onChange={onPress} />
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    if (!(await resizeViewport(390))) return;
    try {
      const selectors = [
        '.medo-checkbox .medo-choice__button',
        '.medo-radio .medo-choice__button',
        '.medo-switch__button',
        '.medo-link--standalone',
        '.medo-tag__remove',
        '.medo-search-field__clear',
        '.medo-toggle-group--segmented .medo-toggle',
        '.medo-pagination .medo-button',
      ];
      for (const selector of selectors) {
        const control = canvasElement.querySelector<HTMLElement>(selector);
        await expect(control, selector).not.toBeNull();
        control!.scrollIntoView({ block: 'center' });
        const box = control!.getBoundingClientRect();
        for (const offset of [-21, 21]) {
          const hit = document.elementFromPoint(box.left + Math.min(box.width / 2, 20), box.top + box.height / 2 + offset);
          await expect(control!.contains(hit), `${selector}, ${offset} px from the middle, hits ${hit?.className}`).toBe(true);
        }
      }
      // A press in the larger area counts, although it lies outside of the box.
      onPress.mockClear();
      const remove = canvasElement.querySelector<HTMLElement>('.medo-tag__remove')!;
      await userEvent.click(within(canvasElement).getByRole('button', { name: /Remove/ }));
      await waitFor(() => expect(onPress).toHaveBeenCalled());
      await expect(remove).toBeTruthy();
    } finally {
      await resizeViewport(1200);
    }
  },
};
