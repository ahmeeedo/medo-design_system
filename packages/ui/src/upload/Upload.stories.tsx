import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Dropzone, FileItem, FileTile, FileTrigger, UploadField, type UploadFile } from './Upload';
import { interactionTest, Examples, resizeViewport, samplePhoto, semantic } from '../story-helpers';

/* Sample thumbnails (shared story images, inline SVG, no network). */
const photo = samplePhoto(0, { width: 400, height: 400 });
const photo2 = samplePhoto(1, { width: 400, height: 400 });

const MB = 1_000_000;
const pdf = 'application/pdf';
const network = 'Upload interrupted. Check your connection and retry.';

const stack: React.CSSProperties = { display: 'grid', gap: 'var(--medo-space-2)' };
const tiles: React.CSSProperties = { display: 'flex', gap: 'var(--medo-layout-gap-items)', flexWrap: 'wrap' };
const actions = { onRemove: fn(), onCancel: fn(), onRetry: fn() };

/** Simulated uploads: progress every 300 ms; names containing “offline” fail. */
function useFakeUploads(initial: UploadFile[] = []) {
  const [files, setFiles] = useState<UploadFile[]>(initial);
  const timer = useRef<number>(undefined);
  useEffect(() => {
    timer.current = window.setInterval(() => {
      setFiles((all) =>
        all.some((f) => f.status === 'uploading')
          ? all.map((f) => {
              if (f.status !== 'uploading' || f.loaded == null) return f;
              const loaded = Math.min(f.size, f.loaded + f.size / 6);
              if (/offline/i.test(f.name) && loaded > f.size / 2) return { ...f, status: 'error', error: network };
              return loaded >= f.size ? { ...f, loaded, status: 'done' } : { ...f, loaded };
            })
          : all,
      );
    }, 300);
    return () => window.clearInterval(timer.current);
  }, []);

  return {
    files,
    onAdd: (picked: File[]) =>
      setFiles((all) => [
        ...all,
        ...picked.map<UploadFile>((f) => ({
          id: crypto.randomUUID(),
          name: f.name,
          size: f.size,
          type: f.type,
          status: 'uploading',
          loaded: 0,
          previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined,
        })),
      ]),
    onRemove: (id: string) => setFiles((all) => all.filter((f) => f.id !== id)),
    onRetry: (id: string) =>
      setFiles((all) => all.map((f) => (f.id === id ? { ...f, status: 'uploading', loaded: 0, error: undefined, name: f.name.replace(/offline/i, 'online') } : f))),
  };
}

const sampleList: UploadFile[] = [
  { id: '1', name: 'Invoice_2026-10_final.pdf', size: 2.4 * MB, type: pdf, status: 'done' },
  { id: '2', name: 'Site-photo_entrance.jpg', size: 2.4 * MB, type: 'image/jpeg', status: 'done', previewUrl: photo },
  { id: '3', name: 'Offer_Campus-Docs_v3.pdf', size: 2.4 * MB, type: pdf, status: 'uploading', loaded: 1.6 * MB },
  { id: '4', name: 'Contract_scan_offline.pdf', size: 3.2 * MB, type: pdf, status: 'error', error: network },
];

const sampleGrid: UploadFile[] = [
  { id: 'a', name: 'Team-offsite.jpg', size: 3.1 * MB, type: 'image/jpeg', status: 'uploading', loaded: 2 * MB, previewUrl: photo },
  { id: 'b', name: 'Team-offsite-valley.jpg', size: 2.8 * MB, type: 'image/jpeg', status: 'done', previewUrl: photo2 },
];

type PlaygroundArgs = React.ComponentProps<typeof UploadField>;

function Demo(args: Partial<PlaygroundArgs> & { initial?: UploadFile[] }) {
  const { initial, ...rest } = args;
  const uploads = useFakeUploads(initial);
  return <UploadField {...rest} {...uploads} />;
}

const meta = {
  title: 'Components/Forms/Upload',
  component: UploadField,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:beta'],
  args: {
    label: 'Documents and photos',
    layout: 'auto',
    acceptedFileTypes: ['.pdf', '.jpg', '.jpeg', '.png'],
    typesLabel: 'PDF, JPG or PNG',
    maxSize: 10 * MB,
    maxFiles: 5,
    isRequired: false,
    isDisabled: false,
    errorMessage: '',
    files: [],
    onAdd: fn(),
    onRemove: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    layout: {
      control: 'inline-radio',
      options: ['auto', 'list', 'compact', 'grid'],
      description: 'auto: Dropzone and list, on a phone and in a narrow place the File trigger. grid: images only.',
    },
    maxFiles: { control: { type: 'number', min: 1, max: 10 }, description: '1: single file picker (“Choose file”).' },
    maxSize: { control: false },
    acceptedFileTypes: { control: false },
    typesLabel: { control: 'text' },
    errorMessage: { control: 'text', description: 'Field error from the app, for example “Add at least one file.” on submit.' },
    isRequired: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    hint: { control: 'text', description: 'Default: types and max size.' },
    defaultCamera: semantic,
    texts: semantic,
    'aria-label': semantic,
    files: { control: false },
    onAdd: { control: false },
    onRemove: { control: false },
    onCancel: { control: false },
    onRetry: { control: false },
  },
  parameters: {
    medo: {
      figma: '303:26',
      subtitle: 'Add files by drag and drop or by choosing them, with clear limits, progress and fixable errors.',
      usage: {
        when: ['Add documents or pictures to a form or a record.', 'Several files at once.'],
        whenNot: [
          'A picture for a profile that people crop: use a page of its own.',
          'Very large or very many files: use a page of its own.',
        ],
        do: [
          'Say which types, which size and how many files are possible, before people choose.',
          'Start right away and show how far each file is.',
          'Show an error at its file, with a way to try again.',
        ],
        dont: ['Offer only drag and drop.', 'Remove a file for good without asking or Undo.'],
      },
      a11y: {
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the drop area.', '“DropZone, Drag and drop files here, Documents and photos, button”.'],
            ['Next element.', '“Choose files, button” and “PDF, JPG or PNG, max. 10 MB each”.'],
            ['Go on to the list.', '“Uploaded files, list, 4 items”; each file with its name and size, then “Remove …, button”.'],
            ['In the list, go to the file that is uploading.', 'Its name, its progress (“… of … MB, …%”), “Uploading …, progress bar” with the percentage and “Cancel upload of …, button”.'],
            ['Go to the last file.', 'Its name, why it failed and “Retry …, button”.'],
            ['Set Layout to “compact” (`layout`), then go to the field.', '“Documents and photos, Choose files, button” and the hint. There is no drop area.'],
            ['Set Layout to “auto” and turn on Disabled (`isDisabled`). Go to the drop area with the next element (not Tab).', 'The drop area and “Choose files” with “unavailable”, “dimmed” or “disabled”. Tab skips them.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the button and the file actions.'],
          ['Enter / Space', 'Opens the system file picker.'],
          ['Ctrl + V / ⌘ + V', 'Pastes files into the focused drop zone.'],
        ],
        notes: [
          'The button always opens the picker; drag and drop is a shortcut (WCAG 2.5.7).',
          'Results and errors are announced politely.',
          'Icon buttons name the file: “Remove invoice.pdf”.',
          'After a remove the focus moves to the file at the same place, else to the button.',
        ],
      },
      styling: {
        classes: [
          ['medo-upload', 'Wrapper; `--compact` for forms and mobile.'],
          ['medo-dropzone', 'Drop zone; `--invalid` with an error.'],
          ['medo-upload__list, --grid', 'List or grid of files.'],
          ['medo-file-item', 'One file in a list; `--error`.'],
          ['medo-file-tile', 'One image in a grid; `--error`.'],
          ['medo-file-name', 'Name truncated in the middle.'],
        ],
        states: ['data-drop-target', 'data-hovered', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          "Use these components to add files by drag and drop or by choosing them. `UploadField` is controlled: your app holds `files`, uploads in `onAdd` and updates each file's status. Built on React Aria DropZone and FileTrigger.",
      },
    },
  },
  render: (args) => (
    <div style={args.layout === 'compact' ? { maxInlineSize: 'var(--medo-size-width-xl)' } : undefined}>
      <Demo
        key={`${args.layout}-${args.maxFiles}`}
        {...args}
        errorMessage={args.errorMessage || undefined}
        hint={args.hint || undefined}
        initial={args.layout === 'grid' ? sampleGrid : sampleList}
      />
    </div>
  ),
} satisfies Meta<typeof UploadField>;

export default meta;
type Story = StoryObj<typeof meta>;

// Simulated uploads move every 300 ms, so no two screenshots match: left out of the visual check.
export const Playground: Story = { tags: ['!visual'] };

export const Layouts: Story = {
  name: 'Layouts',
  tags: ['!visual'],
  parameters: {
    docs: {
      description: {
        story:
          'List for documents and mixed uploads: images show their thumbnail, other files the type icon. Grid only when nothing but images is allowed. Compact for forms and mobile. Try a file named “…offline….pdf” to see the network error and Retry.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <Demo
        label="Documents and photos"
        layout="list"
        acceptedFileTypes={['.pdf', '.jpg', '.jpeg', '.png']}
        typesLabel="PDF, JPG or PNG"
        maxSize={10 * MB}
        initial={sampleList}
      />
      <Demo
        label="Photos"
        layout="grid"
        acceptedFileTypes={['image/jpeg', 'image/png']}
        typesLabel="JPG or PNG"
        maxSize={10 * MB}
        texts={{ title: 'Drag and drop photos here' }}
        initial={sampleGrid}
      />
      <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <Demo
          label="Attachments"
          layout="compact"
          maxFiles={1}
          acceptedFileTypes={['.pdf', '.jpg', '.jpeg']}
          typesLabel="PDF or JPG"
          maxSize={10 * MB}
          initial={[{ id: 'cv', name: 'CV_Alex_2026.pdf', size: 1.1 * MB, type: pdf, status: 'done' }]}
        />
      </div>
    </div>
  ),
};

export const DropzoneStates: Story = {
  name: 'Dropzone',
  parameters: {
    docs: {
      description: {
        story:
          'Dashed border = “drop here”. Dragging files over it turns the border solid action/primary on surface/brand-subtle and changes the text (“Drop files to upload”). Focus (Tab) shows the focus ring: paste works then. Error: dashed border/danger + message. Disabled: dashed border/default, texts in text/disabled.',
      },
    },
  },
  render: () => (
    <Examples>
      <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
        <Dropzone hint="PDF, JPG or PNG, max. 10 MB each" onSelect={fn()} />
        <Dropzone hint="PDF, JPG or PNG, max. 10 MB each" errorMessage="“Contract.docx” is not allowed. Use PDF, JPG or PNG." onSelect={fn()} />
        <Dropzone hint="PDF, JPG or PNG, max. 10 MB each" isDisabled onSelect={fn()} />
      </div>
    </Examples>
  ),
};

export const Files: Story = {
  name: 'File states',
  parameters: {
    docs: {
      description: {
        story:
          'Each file is its own row (or tile for images). Progress per file, not one bar for all. Errors stay at the file that caused them, with Retry and Remove. Without `onRetry` (or `canRetry: false`) only Remove.',
      },
    },
  },
  render: () => (
    <Examples>
      <div style={stack}>
        <FileItem {...actions} file={{ id: '1', name: 'Invoice_2026-10_final.pdf', size: 2.4 * MB, type: pdf, status: 'uploading', loaded: 1.6 * MB }} />
        <FileItem {...actions} file={{ id: '2', name: 'Invoice_2026-10_final.pdf', size: 2.4 * MB, type: pdf, status: 'done' }} />
        <FileItem
          {...actions}
          file={{ id: '3', name: 'Invoice_2026-10_final.pdf', size: 14 * MB, type: pdf, status: 'error', error: 'File is 14 MB, max. 10 MB allowed', canRetry: false }}
        />
        <FileItem
          {...actions}
          file={{ id: '4', name: 'Team-offsite-valley.jpg', size: 2.4 * MB, type: 'image/jpeg', status: 'uploading', loaded: 0.6 * MB, previewUrl: photo }}
        />
        <FileItem {...actions} file={{ id: '5', name: 'Team-offsite-valley.jpg', size: 2.4 * MB, type: 'image/jpeg', status: 'done', previewUrl: photo }} />
        <FileItem
          {...actions}
          file={{ id: '6', name: 'Team-offsite-valley.jpg', size: 2.4 * MB, type: 'image/jpeg', status: 'error', error: network, previewUrl: photo }}
        />
      </div>
      <div style={tiles}>
        <FileTile {...actions} file={{ id: 'a', name: 'Team-offsite.jpg', size: 3 * MB, status: 'uploading', loaded: 1.92 * MB, previewUrl: photo }} />
        <FileTile {...actions} file={{ id: 'b', name: 'Team-offsite.jpg', size: 3 * MB, status: 'done', previewUrl: photo2 }} />
        <FileTile {...actions} file={{ id: 'c', name: 'Team-offsite.jpg', size: 14 * MB, status: 'error', error: 'Too large, 14 MB', previewUrl: photo }} />
      </div>
    </Examples>
  ),
};

export const LongNames: Story = {
  name: 'Long file names',
  parameters: {
    docs: {
      description: {
        story:
          'Names truncate in the middle, so the start and the extension stay visible. Always one line; the meta line never truncates. The full name is the hover title and part of the accessible names (“Remove Quarterly-report_…_final-v3.pdf”), shown in the button tooltips.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div style={stack}>
        <FileItem
          {...actions}
          file={{ id: '1', name: 'Quarterly-report_Campus-Lingo_October-2026_reviewed-by-legal_final-v3.pdf', size: 2.4 * MB, type: pdf, status: 'done' }}
        />
        <FileItem
          {...actions}
          file={{
            id: '2',
            name: 'Quarterly-report_Campus-Lingo_October-2026_reviewed-by-legal_final-v3.pdf',
            size: 14 * MB,
            type: pdf,
            status: 'error',
            error: 'File is 14 MB, max. 10 MB allowed',
          }}
        />
      </div>
      <div style={tiles}>
        <FileTile {...actions} file={{ id: 'a', name: 'IMG_20261012_093215_entrance.jpg', size: 3 * MB, status: 'done', previewUrl: photo2 }} />
      </div>
    </div>
  ),
};

export const Compact: Story = {
  name: 'File trigger',
  parameters: {
    docs: {
      description: {
        story:
          'Forms and mobile: no drag and drop on touch. The system picker offers camera, photos and files on its own; `acceptedFileTypes={["image/*"]}` shows the camera first. Required: check on submit and pass `errorMessage` (“Add at least one file.”).',
      },
    },
  },
  render: () => (
    <Examples>
      <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
        <FileTrigger label="Attachments" hint="PDF or JPG, max. 10 MB" allowsMultiple={false} onSelect={fn()} />
        <FileTrigger label="Attachments" isRequired hint="PDF or JPG, max. 10 MB" errorMessage="Add at least one file." allowsMultiple={false} onSelect={fn()} />
      </div>
    </Examples>
  ),
};

export const Validation: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Checked in the browser before upload: only PDF, max. 1 MB, max. 2 files. Wrong types and too many files show at the Dropzone, too large files as an error row. Every message says what happened and how to fix it.',
      },
    },
  },
  render: () => (
    <div>
      <Demo label="Contracts" layout="list" acceptedFileTypes={['.pdf']} typesLabel="PDF" maxSize={1 * MB} maxFiles={2} />
    </div>
  ),
};

/** Puts files into the hidden file input as the system picker would. */
function pick(root: HTMLElement, files: File[]) {
  const input = root.querySelector<HTMLInputElement>('input[type=file]')!;
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

export const InteractionTest: Story = {
  ...interactionTest,
  // Checks the English messages word for word – the German run covers the other stories.
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div>
      <Demo label="Contracts" layout="list" acceptedFileTypes={['.pdf']} typesLabel="PDF" maxSize={1 * MB} maxFiles={2} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Wrong type: the message names the file and the allowed types, nothing is uploaded.
    pick(canvasElement, [new File(['x'], 'Contract.docx', { type: 'application/msword' })]);
    // Shown at the field and announced in the live region.
    await expect((await canvas.findAllByText('“Contract.docx” is not allowed. Use PDF.')).some((el) => el.checkVisibility())).toBe(true);
    // Too large: an error row at the file.
    pick(canvasElement, [new File([new Uint8Array(1_400_000)], 'Big.pdf', { type: 'application/pdf' })]);
    await expect((await canvas.findAllByText('File is 1.4 MB, max. 1 MB allowed')).some((el) => el.checkVisibility())).toBe(true);
    // Valid: uploads with its own progress, then “uploaded” is announced.
    pick(canvasElement, [new File([new Uint8Array(400_000)], 'Offer.pdf', { type: 'application/pdf' })]);
    await expect(await canvas.findByRole('progressbar', { name: 'Uploading Offer.pdf' })).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Offer.pdf uploaded'), { timeout: 4000 });
  },
};

/** The room decides: a sidebar gets the button, a form next to it the drop zone. */
export const NarrowTest: Story = {
  ...interactionTest,
  name: 'Narrow test',
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--medo-layout-gap-group)' }}>
      <div data-testid="sidebar" style={{ inlineSize: 'var(--medo-size-width-lg)', flex: 'none' }}>
        <Demo label="Attachments" />
      </div>
      <div data-testid="form" style={{ inlineSize: 'var(--medo-size-width-2xl)', flex: 'none' }}>
        <Demo label="Documents" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    if (!(await resizeViewport(1280, 720))) return;
    await waitFor(() => expect(canvas.getByTestId('sidebar').querySelector('.medo-dropzone')).toBeNull());
    await expect(canvas.getByTestId('sidebar').querySelector('.medo-upload__choose')).toBeInTheDocument();
    await expect(canvas.getByTestId('form').querySelector('.medo-dropzone')).toBeInTheDocument();
  },
};

export const RetryTest: Story = {
  ...interactionTest,
  name: 'Interaction test: error, retry, remove',
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div>
      <Demo label="Contracts" layout="list" acceptedFileTypes={['.pdf']} typesLabel="PDF" maxSize={10 * MB} maxFiles={3} />
    </div>
  ),
  // The whole flow: the connection drops → the error names the cause → retry uploads it → remove it again.
  play: async ({ canvas, canvasElement, userEvent }) => {
    pick(canvasElement, [new File([new Uint8Array(400_000)], 'Offline-contract.pdf', { type: 'application/pdf' })]);
    await expect((await canvas.findAllByText(network, {}, { timeout: 4000 })).some((el) => el.checkVisibility())).toBe(true);
    // Retry at the file itself: uploads again and is announced when done.
    await userEvent.click(canvas.getByRole('button', { name: /^Retry / }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent(/uploaded/), { timeout: 4000 });
    await expect(canvas.queryByText(network)).toBeNull();
    // Remove: the file is gone, the focus stays in the field (not lost at the top of the page).
    await userEvent.click(canvas.getByRole('button', { name: /^Remove / }));
    await waitFor(() => expect(canvas.queryByRole('button', { name: /^Remove / })).toBeNull());
    await waitFor(() => expect(canvasElement.contains(document.activeElement)).toBe(true));
  },
};

export const RequiredTest: Story = {
  ...interactionTest,
  name: 'Interaction test: required, name and one file',
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-fields)' }}>
      <Demo label="Contracts" layout="list" isRequired />
      <Demo label="Proof of insurance" layout="compact" isRequired maxFiles={1} />
      <Demo aria-label="Receipts" layout="compact" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Required reaches screen readers in both layouts, not only as the hidden asterisk.
    await expect(canvas.getAllByRole('button', { name: 'Choose files' })[0]).toHaveAccessibleDescription(/^required/);
    await expect(canvas.getByRole('button', { name: /Proof of insurance/ })).toHaveAccessibleDescription(/^required/);
    // Compact without a visible label keeps its aria-label.
    await expect(canvas.getByRole('group', { name: 'Receipts' })).toBeInTheDocument();
    // One file at most: the message uses the singular.
    const single = canvasElement.querySelectorAll<HTMLElement>('.medo-upload')[1];
    pick(single, [new File(['a'], 'A.pdf', { type: pdf }), new File(['b'], 'B.pdf', { type: pdf })]);
    await expect((await canvas.findAllByText('You can add up to 1 file. Remove one to add another.')).some((el) => el.checkVisibility())).toBe(true);
  },
};

export const ProgressTextTest: Story = {
  ...interactionTest,
  name: 'Interaction test: progress in the format of the locale',
  // Literal, so the story index (and the tag filters of the test projects) see it too. Runs in German as well.
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <FileItem {...actions} file={{ id: '1', name: 'Offer.pdf', size: 2.5 * MB, type: pdf, status: 'uploading', loaded: 1.6 * MB }} />
      <FileTile {...actions} file={{ id: 'a', name: 'Team-offsite.jpg', size: 2.5 * MB, status: 'uploading', loaded: 1.6 * MB, previewUrl: photo }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // The percent format of the locale: “64%” in English, “64 %” (no-break space) in German – never a space added by hand.
    const percent = document.documentElement.lang === 'de' ? '64\u00a0%' : '64%';
    const row = canvasElement.querySelector('.medo-file-item__meta')!.textContent;
    await expect(row).toBe(document.documentElement.lang === 'de' ? `1,6 von 2,5 MB (${percent})` : `1.6 of 2.5 MB (${percent})`);
    await expect(canvasElement.querySelector('.medo-file-tile__percent')!.textContent).toBe(percent);
  },
};
