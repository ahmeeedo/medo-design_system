import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container, Grid, Stack } from './Layout';
import { Button } from '../button/Button';
import { Card } from '../card/Card';

const band = (label: string) => (
  <div
    style={{
      padding: 'var(--medo-space-4)',
      border: 'var(--medo-border-width-thin) dashed var(--medo-color-border-strong)',
      borderRadius: 'var(--medo-radius-md)',
      background: 'var(--medo-color-surface-subtle)',
      font: 'var(--medo-typography-label-md)',
    }}
  >
    {label}
  </div>
);

const meta = {
  title: 'Components/Layout/Container',
  component: Container,
  tags: ['autodocs', 'status:beta'],
  args: { size: 'xl', align: 'center' },
  argTypes: {
    size: { control: 'inline-radio', options: ['prose', 'md', 'lg', 'xl', 'full'] },
    align: { control: 'inline-radio', options: ['center', 'start'] },
    as: { control: false, table: { category: 'Semantics (no visual change)' } },
  },
  render: (args) => <Container {...args}>{band(`Content, ${args.size}`)}</Container>,
  parameters: {
    layout: 'fullscreen',
    medo: {
      figma: '169:40',
      subtitle: 'Limits the content width and adds the page margin, in the middle of the page or at its start.',
      usage: {
        when: ['The content area of every page.', 'Running text that should not get too wide: articles, help pages, legal texts.'],
        whenNot: ['Inside cards, dialogs or sidebars. They have their own padding.'],
        do: ['Use one container per page area and put sections inside it.', 'Give a band with its own background, such as a hero or a footer, the full width and put a container inside.'],
        dont: ['Put a container into a container. The page margin would be there twice.', 'Add your own space at the sides. The page margin is built in.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', 'The content only. The Container has no role and no name.'],
          ],
        },
        notes: ['Use `as="main"` for the main content of the page, once per page. It is the target of the skip link.'],
      },
      styling: {
        classes: [
          ['medo-container', 'Width xl (1280) plus the page margin.'],
          ['medo-container--{size}', '`prose` 680, `md` 768, `lg` 1024, `full`.'],
          ['medo-container--start', 'At the page margin instead of the middle.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Use a container for the content area of a page. It limits the width and adds the page margin of the layout mode, so content lines up on every page. Styles: `medo-container`.',
      },
    },
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Space above and below, so the examples do not touch the edge of the preview (the layout is fullscreen). */
const padded = (Story: () => React.JSX.Element) => <div style={{ paddingBlock: 'var(--medo-layout-gap-group)' }}>{Story()}</div>;

export const Playground: Story = { decorators: [padded] };

export const Sizes: Story = {
  decorators: [padded],
  parameters: { docs: { description: { story: 'Content widths. The page margin is added outside the width, so text keeps its measure.' } } },
  render: () => (
    <Stack gap="content">
      {(['prose', 'md', 'lg', 'xl', 'full'] as const).map((s) => (
        <Container key={s} size={s}>
          {band(s)}
        </Container>
      ))}
    </Stack>
  ),
};

export const Page: Story = {
  name: 'A page with the rules',
  parameters: {
    docs: {
      description: {
        story: 'Container, then sections (`section`), then the content of a section (`content`), then cards (`items`). No spacing value is chosen by hand.',
      },
    },
  },
  render: () => (
    <Container>
      <Stack gap="section" style={{ paddingBlock: 'var(--medo-layout-gap-section)' }}>
        <Stack as="section" aria-labelledby="page-intro">
          <h3 id="page-intro" style={{ margin: 0, font: 'var(--medo-typography-heading-lg)' }}>
            Projects
          </h3>
          <p style={{ margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-secondary)' }}>Everything your team is working on.</p>
          <Stack direction="horizontal">
            <Button variant="primary">New project</Button>
            <Button variant="secondary">Import</Button>
          </Stack>
        </Stack>
        <Stack as="section" aria-labelledby="page-active">
          <h3 id="page-active" style={{ margin: 0, font: 'var(--medo-typography-heading-md)' }}>
            Active
          </h3>
          <Grid>
            {['Roadmap 2027', 'Design review', 'Q4 budget'].map((t) => (
              <Card key={t} title={t} headingLevel={4} subtitle="Updated today">
                Shared with 4 people.
              </Card>
            ))}
          </Grid>
        </Stack>
      </Stack>
    </Container>
  ),
};
