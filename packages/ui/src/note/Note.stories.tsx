import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Note } from './Note';
import { Alert } from '../alert/Alert';
import { Link } from '../link/Link';
import { Shortcut } from '../key/Key';
import { Example, Examples, interactionTest, resizeViewport, tokenColor } from '../story-helpers';

const meta = {
  title: 'Components/Data display/Note',
  component: Note,
  tags: ['autodocs', 'status:beta'],
  args: { kind: 'note', title: '', hideTitle: false, children: 'Dates follow the language of the page. A German page shows 31.12.2026.' },
  argTypes: {
    kind: { control: 'inline-radio', options: ['note', 'tip', 'warning', 'caution'] },
    title: { control: 'text' },
    children: { control: 'text' },
  },
  parameters: {
    medo: {
      figma: '827:119',
      subtitle: 'A tip or a warning inside running text.',
      usage: {
        when: ['To set a fact, a tip or a warning apart from the running text of a page: in docs, help texts and long forms.'],
        whenNot: [
          'For a state of the app, such as a failed save or a trial that ends: use an Alert.',
          'For the answer to an action: use a Toast.',
          'For something every reader needs: write it into the text.',
        ],
        do: [
          'Choose the kind by what the reader should do: know it (note), do it better (tip), take care (warning), stop and think (caution).',
          'Keep it to a few sentences.',
          'Give a warning a title that names the moment, such as “Before you update”.',
        ],
        dont: ['Put buttons into a note.', 'Stack several notes. A page rarely needs more than two.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', '“Note”, then the text. Some screen readers say “note” as the kind of the area first.'],
            ['Go to the heading “A title of your own”.', '“Warning: Before you update”, then the text.'],
          ],
        },
        notes: [
          'A note is an area with the role `note`, named by its title. It is not a landmark and is read in its place.',
          'It is not announced when the page loads: it is part of the content.',
          'The kind is always said in words: as the title, or before a title of your own for screen readers. Color and icon are never the only sign.',
        ],
      },
      styling: {
        classes: [
          ['medo-note', 'The note: a quiet surface with a line at the start.'],
          ['medo-note--note, --tip, --warning, --caution', 'The kind. It sets the color of line, icon and title.'],
          ['medo-note__icon', 'The icon of the kind.'],
          ['medo-note__title', 'The title.'],
          ['medo-note__text', 'The text. Paragraphs and lists inside it stand 8 px apart.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Note sets a few sentences apart from the text around them. It belongs to the content: it is always there, cannot be closed and has no buttons. Four kinds say what the reader should do with it. A message about the state of the app is an Alert. Styles: `medo-note`.',
      },
    },
  },
  render: ({ title, ...args }) => <Note {...args} title={title || undefined} />,
} satisfies Meta<typeof Note>;

export default meta;
type Story = StoryObj<typeof meta>;

const column = { display: 'grid', gap: 'var(--medo-layout-gap-content)', inlineSize: 'var(--medo-size-width-4xl)', maxInlineSize: '100%' } as const;
const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };

export const Playground: Story = { decorators: [(Story) => <div style={column}>{Story()}</div>] };

export const Kinds: Story = {
  parameters: { docs: { description: { story: 'Note for a fact worth knowing, Tip for a better way, Warning for something that can go wrong, Caution for a step that cannot be undone.' } } },
  render: () => (
    <div style={column}>
      <Note>Dates follow the language of the page. A German page shows 31.12.2026.</Note>
      <Note kind="tip">
        Press <Shortcut keys="Mod+K" size="sm" /> to open the search from every page.
      </Note>
      <Note kind="warning">The old import path stops working with the next major release.</Note>
      <Note kind="caution">Deleting a workspace removes its files for all members. This cannot be undone.</Note>
    </div>
  ),
};

export const OwnTitle: Story = {
  name: 'A title of your own',
  parameters: { docs: { description: { story: 'A title names the moment the note is for. Without a title the icon stands beside the text; screen readers still hear the kind.' } } },
  render: () => (
    <div style={column}>
      <Note kind="warning" title="Before you update">
        This release renames the group of validation texts. Change your own texts before you install it.
      </Note>
      <Note kind="tip" hideTitle>
        Press <Shortcut keys="Mod+K" size="sm" /> to open the search from every page.
      </Note>
    </div>
  ),
};

export const Content: Story = {
  name: 'What it holds',
  parameters: { docs: { description: { story: 'Text, and what text can hold: a link, code, a short list.' } } },
  render: () => (
    <div style={column}>
      <Note>
        Fields are 48 px high on a phone. The page <Link href="#mobile">Mobile</Link> lists every rule.
      </Note>
      <Note kind="tip">
        Set <code className="medo-code">size="lg"</code> on the group instead of on every option.
      </Note>
      <Note kind="warning" title="Before you publish">
        <p>Check three things:</p>
        <ul>
          <li>the version number</li>
          <li>the changelog entry</li>
          <li>the screenshots</li>
        </ul>
      </Note>
    </div>
  ),
};

export const NoteOrAlert: Story = {
  name: 'Note or Alert',
  parameters: { docs: { description: { story: 'An Alert reports a state of the app: it appears, can have actions and can be closed. A Note belongs to the text.' } } },
  render: () => (
    <div style={column}>
      <Examples>
        <Example label="Alert: a state of the app">
          <Alert title="Your trial ends in 3 days" onDismiss={() => {}}>
            Add a payment method to keep your workspace.
          </Alert>
        </Example>
        <Example label="Note: part of the content">
          <Note>A trial lasts 14 days. After that the workspace is read-only until a plan is chosen.</Note>
        </Example>
      </Examples>
    </div>
  ),
};

export const InText: Story = {
  name: 'In a text',
  parameters: { docs: { description: { story: 'A page of documentation with a warning before a step and a tip at the end.' } } },
  render: () => (
    <div style={column}>
      <p style={text}>Install both packages in the same version. The tokens package is a dependency of the components, so one command is enough.</p>
      <Note kind="warning" title="Before you update">
        This release renames the group of validation texts. Change your own texts before you install it.
      </Note>
      <p style={text}>After the install, run your tests once in Light and once in Dark. The release notes list every change that needs a look.</p>
      <Note kind="tip">The Updates page shows the last three releases in one sentence each.</Note>
    </div>
  ),
};

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={column}>
      <Note>A fact.</Note>
      <Note kind="warning" title="Before you update">
        Change your own texts first.
      </Note>
      <Note kind="tip" hideTitle>
        A tip without a title.
      </Note>
      <Note kind="caution">
        <p>First paragraph.</p>
        <ul>
          <li>One</li>
          <li>Two</li>
        </ul>
      </Note>
      <I18nProvider locale="de-DE">
        <div data-testid="german">
          <Note kind="caution">Ein Text.</Note>
        </div>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    await step('a note is named by its kind, and is no alert', async () => {
      const note = canvas.getByRole('note', { name: 'Note' });
      await expect(note).toHaveTextContent('A fact.');
      await expect(canvas.queryByRole('alert')).toBeNull();
      await expect(canvas.queryByRole('status')).toBeNull();
      await expect(note.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      await expect(note.querySelector('button')).toBeNull();
    });

    await step('a title of its own keeps the kind in words for screen readers', async () => {
      const note = canvas.getByRole('note', { name: 'Warning: Before you update' });
      const title = within(note).getByText('Before you update');
      await expect(getComputedStyle(title).color).toBe(tokenColor('--medo-color-feedback-warning-text', canvasElement));
      await expect(getComputedStyle(note).borderInlineStartColor).toBe(tokenColor('--medo-color-feedback-warning-text', canvasElement));
      await expect(parseFloat(getComputedStyle(note).borderInlineStartWidth)).toBe(2);
      await expect(getComputedStyle(note.querySelector('svg')!).color).toBe(tokenColor('--medo-color-feedback-warning-text', canvasElement));
    });

    await step('a hidden title is still the name', async () => {
      const note = canvas.getByRole('note', { name: 'Tip' });
      const title = within(note).getByText('Tip');
      await expect(title.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });

    await step('each kind has its own color', async () => {
      const colors = ['Note', 'Warning: Before you update', 'Tip', 'Caution'].map((name) => getComputedStyle(canvas.getByRole('note', { name })).borderInlineStartColor);
      await expect(new Set(colors).size).toBe(4);
    });

    await step('paragraphs and lists inside stand 8 px apart, without margins of their own at the edges', async () => {
      const note = canvas.getByRole('note', { name: 'Caution' });
      const [first, list] = [...note.querySelector('.medo-note__text')!.children] as HTMLElement[];
      await expect(parseFloat(getComputedStyle(first).marginBlockStart)).toBe(0);
      await expect(parseFloat(getComputedStyle(list).marginBlockStart)).toBe(8);
      await expect(parseFloat(getComputedStyle(list).marginBlockEnd)).toBe(0);
      // A reset of the page does not take the markers away.
      await expect(getComputedStyle(list).listStyleType).toBe('disc');
    });

    await step('German: the kind as the title', async () => {
      await expect(within(canvas.getByTestId('german')).getByRole('note', { name: 'Achtung' })).toBeInTheDocument();
    });

    await step('on a phone the note fits the screen', async () => {
      try {
        if (!(await resizeViewport(320))) return;
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        await resizeViewport(1200);
      }
    });
  },
};
