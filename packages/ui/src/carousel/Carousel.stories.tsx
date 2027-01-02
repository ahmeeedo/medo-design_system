import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, fireEvent, spyOn, waitFor, within } from 'storybook/test';
import { Carousel } from './Carousel';
import { Card } from '../card/Card';
import { Container } from '../layout/Layout';
import { Image } from '../media/Image';
import { interactionTest, samplePhoto } from '../story-helpers';

const FEATURES = ['Getting started', 'Team workspace', 'Reports & insights', 'Integrations', 'Security', 'Mobile apps'];
const EDITORIAL = [
  ['Design that adapts', 'Light and dark themes from one set of tokens.'],
  ['Built for teams', 'Share components and keep every product in sync.'],
  ['Accessible by default', 'WCAG AA contrast, focus and touch targets.'],
  ['Fast to ship', 'React, Tailwind v4 and Storybook out of the box.'],
  ['Open source', 'Free to use, fork and extend.'],
];
const PHOTOS = [
  ['Evening light', 'Landscapes, 12 photos'],
  ['Green hills', 'Nature, 8 photos'],
  ['Blue hour', 'City, 15 photos'],
  ['Morning mist', 'Landscapes, 6 photos'],
  ['Coastline', 'Travel, 10 photos'],
  ['Mountains', 'Nature, 9 photos'],
];

/** Cards: Card with an image, a title link and one line of text. */
const featureCards = (variant: 'outlined' | 'filled' = 'outlined') =>
  FEATURES.map((title, i) => (
    <Card key={title} title={title} variant={variant} href={`#${i}`} media={<Image src={samplePhoto(i)} alt="" ratio="16:9" />}>
      Learn how it works
    </Card>
  ));

/** Media: one 16:9 image per slide. */
const slides = (count: number) =>
  Array.from({ length: count }, (_, i) => <Image key={i} src={samplePhoto(i)} alt={`Landscape ${i + 1}`} ratio="16:9" />);

/** The same with the text on the picture, for the aesthetic style. */
const pictures = (count = PHOTOS.length) =>
  PHOTOS.slice(0, count).map(([title, meta], i) => <Image key={title} src={samplePhoto(i, { width: 1200, height: 1200 })} alt="" ratio="16:9" overlay={{ title, meta }} />);

const meta = {
  title: 'Components/Data display/Carousel',
  component: Carousel,
  tags: ['autodocs', 'status:experimental'],
  args: { title: 'Explore features', layout: 'row', variant: 'base', autoplay: false, children: featureCards() },
  argTypes: {
    title: { control: 'text' },
    layout: { control: 'inline-radio', options: ['single', 'row'] },
    variant: { control: 'inline-radio', options: ['base', 'aesthetic'] },
    itemSize: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    autoplay: { control: 'boolean' },
    bleed: { control: false },
    children: { control: false },
    viewAll: { control: false },
    headingLevel: { control: false },
  },
  parameters: {
    medo: {
      figma: '370:161',
      subtitle: 'Shows a set of slides or cards in one row: browse by swipe, arrows or dots.',
      usage: {
        when: ['A few things of one kind to look at: photos, features.', 'A place where a grid takes too much room.'],
        whenNot: [
          'Anything important. Most people never see the second item.',
          'Things people compare or look for again: use a Grid, a List or a Table.',
        ],
        do: [
          'Give it a title.',
          'Show only one kind of item, all in one size.',
          'Let it move by itself only at the top of a marketing page.',
        ],
        dont: ['Put buttons on the pictures.', 'Start again at the end.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the carousel with the next element.', 'Its title with “carousel”, then “Previous slide, button, unavailable” and “Next slide, button”.'],
            ['Activate “Next slide”.', 'The new position, such as “2 of 9”. The focus stays on the button.'],
            ['Move into the slides.', '“Slide, 1 of 9” or the position of the slide, then its content.'],
            ['Turn on Autoplay (`autoplay`), then wait 10 seconds without moving.', 'Nothing: slides that move on by themselves are not announced.'],
            ['Go to the button that controls the slides.', '“Pause the slides, button”. With reduced motion “Play the slides, button”.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves through the controls and the items in view; items out of view are skipped.'],
          ['Enter / Space', 'Previous, Next, a dot or Pause.'],
          ['Arrow keys', 'Scroll the slides when they hold no links or buttons (the slide area takes the focus).'],
        ],
        notes: [
          'A region announced as “carousel” with its title; each item as “slide, 3 of 5”.',
          'Previous and Next are buttons, disabled at the ends. There is no loop.',
          'A change by Previous, Next or a dot is announced; slides that move on by themselves are not.',
          'Autoplay pauses on hover, on focus and in a hidden tab and stops on the last slide. With reduced motion it waits for Play, and the slides then change without animation.',
          'Touch screens get no arrows: swipe; dots stay, with a hit area of 24 × 24 px (the current dot 32 × 24). A mouse drags and throws the row; a drag does not open the card under it.',
          'Arrows, dots and a thrown row move with an ease-out of 300 to 600 ms; with reduced motion they jump.',
        ],
      },
      styling: {
        classes: [
          ['medo-carousel', 'The region; `--base` or `--aesthetic`, `--single` or `--row`, `--stage` for both `--aesthetic` and `--single`, `--sm`, `--md`, `--lg` (item width), `--bleed`.'],
          ['medo-carousel__header, __title', 'Title, View all and, for base rows, the arrows.'],
          ['medo-carousel__viewport', 'The scrolling row with scroll snapping.'],
          ['medo-carousel__item', 'One slide or card.'],
          ['medo-carousel__footer, __controls', 'Indicator and arrows below the items; `__footer--center` is the bar of aesthetic single slides.'],
          ['medo-carousel__track', 'The line of an aesthetic row: how much of it is in view, and where.'],
          ['medo-carousel__dots, __dot, __counter', 'The indicator: dots up to 7, a counter “3 / 12” above.'],
        ],
        states: ['aria-current (active dot)', 'inert (items out of view)', 'data-draggable, data-dragging (the viewport under a mouse)', 'data-animating (the viewport on its way to an item)'],
      },
    },
    docs: {
      description: {
        component:
          'One carousel for every type in Figma: `layout="single"` shows one slide at a time (Media), `layout="row"` a row of items with the next one peeking in (Cards, Editorial, Portrait). Native scroll snapping, so touch and trackpads scroll as usual. Pass the items as children.',
      },
    },
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

// itemSize: the default of the base variant, so the control starts on what the carousel shows.
export const Playground: Story = { args: { itemSize: 'md' } };

export const Media: Story = {
  parameters: {
    docs: {
      description: {
        story: 'One slide at a time, 16:9. Dots up to 7 slides, a counter above. The controls sit below the content, never on it.',
      },
    },
  },
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', children: slides(5) },
};

export const MediaAesthetic: Story = {
  name: 'Media aesthetic',
  parameters: {
    docs: { description: { story: '`variant="aesthetic"`, a stage: the slide in the middle between its smaller neighbors, arrows and dots in one bar. The pictures are 16:9, on a phone 4:5.' } },
  },
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', variant: 'aesthetic', children: pictures(5) },
};

export const Counter: Story = {
  parameters: { docs: { description: { story: 'More than 7 slides: a counter “1 / 12” instead of dots.' } } },
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', children: slides(12) },
};

export const Cards: Story = {
  parameters: {
    docs: {
      description: {
        story: 'A row of Cards. Base: title, View all and the arrows in the header. Each card is one link; cards out of view are skipped by Tab.',
      },
    },
  },
  args: { viewAll: { href: '#all' } },
};

export const CardsAesthetic: Story = {
  name: 'Cards aesthetic',
  parameters: {
    docs: { description: { story: 'Large title, Filled cards, a line for the progress and round arrows below.' } },
  },
  args: { variant: 'aesthetic', children: featureCards('filled') },
};

export const Editorial: Story = {
  parameters: {
    docs: { description: { story: 'Card `variant="plain"`: image, title and text without a frame.' } },
  },
  args: {
    variant: 'aesthetic',
    itemSize: 'md',
    children: EDITORIAL.map(([title, text], i) => (
      <Card key={title} title={title} variant="plain" media={<Image src={samplePhoto(i)} alt="" ratio="16:9" />}>
        {text}
      </Card>
    )),
  },
};

export const Portrait: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`variant="aesthetic"` for a row, a gallery: pictures 3:4 with the text on a dark layer (`overlay`), a large title, a line for the progress and round arrows. For navigation, wrap each tile in one link: no extra buttons inside.',
      },
    },
  },
  args: {
    title: 'Collections',
    variant: 'aesthetic',
    children: pictures(),
  },
};

export const Bleed: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'On a page, the row can run to the edge of the screen: `bleed` in a full-width area with the page margin as its padding (`Container size="full"`). The screen cuts the cards, the header keeps the page container width.',
      },
    },
  },
  args: { bleed: true, viewAll: { href: '#all' } },
  render: (args) => (
    <Container size="full" style={{ paddingBlock: 'var(--medo-space-8)' }}>
      <Carousel {...args} />
    </Container>
  ),
};

export const Autoplay: Story = {
  // Moves on by itself: no screenshot.
  tags: ['!visual'],
  parameters: {
    docs: {
      description: {
        story:
          'Only for marketing heroes: `autoplay` (6 s, or a number of ms ≥ 5000) adds Pause. It pauses on hover and focus and stops on the last slide; Play there starts again from the first. With reduced motion it starts only when Play is pressed.',
      },
    },
  },
  args: { title: undefined, 'aria-label': 'Highlights', layout: 'single', variant: 'aesthetic', autoplay: true, children: pictures(4) },
};

export const InteractionTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', children: slides(4) },
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole('region', { name: 'Landscapes' });
    await expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    const previous = canvas.getByRole('button', { name: 'Previous slide' });
    const next = canvas.getByRole('button', { name: 'Next slide' });
    // No loop: Previous is disabled on the first slide.
    await expect(previous).toBeDisabled();
    const slidesInView = () => within(region).getAllByRole('group').filter((g) => g.getAttribute('aria-roledescription') === 'slide' && !g.inert);
    await expect(slidesInView().map((s) => s.getAttribute('aria-label'))).toEqual(['1 of 4']);
    await userEvent.click(next);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Slide 2 of 4' })).toHaveAttribute('aria-current', 'true'));
    await expect(previous).toBeEnabled();
    // A dot jumps to its slide; the last one disables Next.
    await userEvent.click(canvas.getByRole('button', { name: 'Slide 4 of 4' }));
    await waitFor(() => expect(next).toBeDisabled());
    await expect(slidesInView().map((s) => s.getAttribute('aria-label'))).toEqual(['4 of 4']);
    // A mouse drags the row: from the last slide a drag to the right lands on the one before it.
    const viewport = region.querySelector('.medo-carousel__viewport') as HTMLElement;
    const box = viewport.getBoundingClientRect();
    const at = (x: number) => ({ clientX: box.left + x, clientY: box.top + box.height / 2, pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true });
    viewport.dispatchEvent(new PointerEvent('pointerdown', at(100)));
    viewport.dispatchEvent(new PointerEvent('pointermove', at(200)));
    viewport.dispatchEvent(new PointerEvent('pointermove', at(100 + box.width * 0.6)));
    await waitFor(() => expect(viewport).toHaveAttribute('data-dragging', 'true'));
    // A pause before letting go: no throw, the row settles on the nearest item.
    await new Promise((resolve) => setTimeout(resolve, 150));
    viewport.dispatchEvent(new PointerEvent('pointerup', at(100 + box.width * 0.6)));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Slide 3 of 4' })).toHaveAttribute('aria-current', 'true'));
    await expect(viewport).not.toHaveAttribute('data-dragging');
  },
};

/** The item an edge cuts fades out there, never the one in full view beside it, and only where something is cut. */
export const EdgeTest: Story = {
  ...interactionTest,
  name: 'Interaction test: soft edges',
  tags: ['!autodocs'],
  args: { title: 'Cards', itemSize: 'md', children: featureCards() },
  decorators: [(Story) => <div style={{ inlineSize: 'var(--medo-size-width-4xl)' }}><Story /></div>],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const viewport = canvasElement.querySelector<HTMLElement>('.medo-carousel__viewport')!;
    const items = [...viewport.children] as HTMLElement[];
    const cut = (side: 'start' | 'end') => parseFloat(viewport.style.getPropertyValue(`--_cut-${side}`));
    /** How much of the item stands inside the row. */
    const inside = (el: Element) => {
      const [a, b] = [el.getBoundingClientRect(), viewport.getBoundingClientRect()];
      return Math.min(a.right, b.right) - Math.max(a.left, b.left);
    };
    // At the start: nothing is cut on the left, the second card is on the right.
    const last = items.find((item) => item.getBoundingClientRect().right > viewport.getBoundingClientRect().right + 1)!;
    await waitFor(() => expect(cut('end')).toBeGreaterThan(0));
    await expect(cut('end')).toBeLessThanOrEqual(inside(last) + 1);
    await expect(cut('start')).toBe(0);
    await expect(getComputedStyle(viewport).maskImage).toContain('linear-gradient');
    // At the end the other way around.
    const next = canvas.getByRole('button', { name: 'Next slide' });
    for (let i = 0; i < items.length && !next.hasAttribute('disabled'); i += 1) {
      const before = viewport.scrollLeft;
      await userEvent.click(next);
      await waitFor(() => expect(viewport.scrollLeft).toBeGreaterThan(before));
      await waitFor(() => expect(viewport).not.toHaveAttribute('data-animating'));
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await waitFor(() => expect(cut('end')).toBe(0));
    await expect(cut('start')).toBeGreaterThan(0);
  },
};

/** The stage: the slide stands in the middle, its neighbors are smaller and out of reach, and the arrows move by one. */
export const StageTest: Story = {
  ...interactionTest,
  name: 'Interaction test: stage',
  tags: ['!autodocs'],
  args: { title: undefined, 'aria-label': 'Photos', layout: 'single', variant: 'aesthetic', children: pictures(4) },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const viewport = canvasElement.querySelector('.medo-carousel__viewport')!;
    const items = [...viewport.children] as HTMLElement[];
    const offCenter = (el: Element) => {
      const [a, b] = [el.getBoundingClientRect(), viewport.getBoundingClientRect()];
      return Math.abs(a.left + a.width / 2 - b.left - b.width / 2);
    };
    const width = (el: Element) => el.getBoundingClientRect().width;
    await waitFor(() => expect(offCenter(items[0])).toBeLessThan(2));
    await expect(canvas.getByRole('button', { name: 'Previous slide' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Next slide' }));
    await waitFor(() => expect(offCenter(items[1])).toBeLessThan(2));
    await waitFor(() => expect(width(items[1])).toBeGreaterThan(width(items[0]) * 1.1));
    await waitFor(() => expect(items.map((item) => item.inert)).toEqual([true, false, true, true]));
    // A press on the neighbor on the right brings it to the middle.
    const box = viewport.getBoundingClientRect();
    await fireEvent.click(viewport, { clientX: box.right - 10, clientY: box.top + box.height / 2 });
    await waitFor(() => expect(offCenter(items[2])).toBeLessThan(2));
    await userEvent.click(canvas.getByRole('button', { name: 'Slide 4 of 4' }));
    await waitFor(() => expect(offCenter(items[3])).toBeLessThan(2));
    // The arrow follows one frame after the move has landed.
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Next slide' })).toBeDisabled());
  },
};

export const ServerTest: Story = {
  ...interactionTest,
  name: 'Interaction test: keyboard reach before hydration',
  tags: ['!autodocs'],
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', children: slides(3) },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div data-testid="server" />
      <Carousel {...args} />
      <Carousel title="Explore features">{featureCards()}</Carousel>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // The server HTML alone, before scripts run: the row is a named group with a tab stop, so it can be scrolled.
    const server = canvas.getByTestId('server');
    server.innerHTML = renderToString(<Carousel aria-label="Server carousel">{slides(3)}</Carousel>);
    await expect(server.querySelector('.medo-carousel__viewport')).toHaveAttribute('tabindex', '0');
    await expect(within(server).getByRole('group', { name: 'Slides' })).toHaveClass('medo-carousel__viewport');
    // Measured in the browser: images only keep the tab stop, a row of card links gives it up (the links are reachable).
    const [images, cards] = Array.from(canvasElement.querySelectorAll<HTMLElement>('.medo-carousel:not([aria-label="Server carousel"]) .medo-carousel__viewport'));
    await expect(images).toHaveAttribute('tabindex', '0');
    await waitFor(() => expect(cards).not.toHaveAttribute('tabindex'));
    await expect(cards).not.toHaveAttribute('role');
  },
};

export const ReducedMotionTest: Story = {
  ...interactionTest,
  name: 'Interaction test: autoplay with reduced motion',
  tags: ['!autodocs'],
  args: { title: undefined, 'aria-label': 'Highlights', layout: 'single', autoplay: 5000, children: slides(3) },
  // “Reduce motion” in the system settings, before the carousel mounts.
  beforeEach: () => {
    const original = window.matchMedia.bind(window);
    const reduce = { matches: true, media: '(prefers-reduced-motion: reduce)', onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false };
    const spy = spyOn(window, 'matchMedia').mockImplementation((query) => (query === reduce.media ? (reduce as MediaQueryList) : original(query)));
    return () => spy.mockRestore();
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const live = canvasElement.querySelector('.medo-carousel > [aria-live]') as HTMLElement;
    // It does not start by itself …
    const play = await canvas.findByRole('button', { name: 'Play the slides' });
    await expect(live).toHaveAttribute('aria-live', 'polite');
    // … but Play starts it: the button turns into Pause, and once focus leaves the carousel the slides move on.
    play.focus();
    await userEvent.keyboard('{Enter}');
    const pause = await canvas.findByRole('button', { name: 'Pause the slides' });
    pause.blur();
    await waitFor(() => expect(live).toHaveAttribute('aria-live', 'off'));
    // Pause, go to the last slide: Play there starts again from the first.
    pause.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Slide 3 of 3' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Slide 3 of 3' })).toHaveAttribute('aria-current', 'true'));
    await userEvent.click(canvas.getByRole('button', { name: 'Play the slides' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Slide 1 of 3' })).toHaveAttribute('aria-current', 'true'));
    await expect(canvas.getByRole('button', { name: 'Pause the slides' })).toBeInTheDocument();
  },
};

export const PressTwiceTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Next pressed again on the way',
  args: { title: undefined, 'aria-label': 'Landscapes', layout: 'single', children: slides(5) },
  play: async ({ canvas }) => {
    const next = canvas.getByRole('button', { name: 'Next slide' });
    const viewport = canvas.getByRole('region').querySelector('.medo-carousel__viewport') as HTMLElement;
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const positions: number[] = [];
    let watching = true;
    const watch = () => {
      positions.push(viewport.scrollLeft);
      if (watching) requestAnimationFrame(watch);
    };
    next.click();
    await wait(120);
    watch();
    // The second press counts from where the first one goes, and the row goes on from where it is.
    next.click();
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Slide 3 of 5' })).toHaveAttribute('aria-current', 'true'));
    await waitFor(() => expect(viewport.dataset.animating).toBeUndefined());
    watching = false;
    const back = positions.slice(1).some((left, i) => left < positions[i] - 1);
    await expect(back ? positions.map(Math.round) : []).toEqual([]);
    await expect(Math.round(viewport.scrollLeft / viewport.clientWidth)).toBe(2);
    // Stopped by the wheel, the row stays where it is, then eases to a slide.
    next.click();
    await wait(80);
    fireEvent.wheel(viewport);
    await wait(30);
    await expect(viewport.dataset.animating).toBe('true');
    await waitFor(() => expect(viewport.dataset.animating).toBeUndefined());
    const away = Array.from(viewport.children, (slide) => Math.abs((slide as HTMLElement).offsetLeft - viewport.scrollLeft));
    await expect(Math.min(...away)).toBeLessThan(1);
  },
};
