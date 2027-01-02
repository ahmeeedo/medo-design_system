import type { Meta, StoryObj } from '@storybook/react-vite';
import { createElement, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect } from 'storybook/test';
import * as ui from '@med-o/ui';
import { interactionTest } from '../../../../packages/ui/src/story-helpers';

/**
 * `id`, `data-testid` and every other data attribute, and `ref` reach an element of each component (README, React
 * components). TypeScript says nothing about a data attribute a component does not know, so a dropped one is a
 * silent loss: this test goes through everything the package exports. A new component needs one line in EXAMPLES, or a
 * reason in WITHOUT. Tests only – hidden from the sidebar (`!dev`).
 */
const meta = {
  title: 'Tests/Attributes',
  tags: ['!dev', '!autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Props = Record<string, unknown>;
interface Example {
  /** The props the component needs to show itself. */
  props?: Props;
  /** What has to stand around it. */
  within?: (element: ReactElement) => ReactNode;
  /** Here `id` is the key of an item in its collection, or React Aria gives the element its own and the types take no other. */
  noId?: boolean;
  /** Runs before the component is there, and returns what takes it back. */
  before?: () => () => void;
}

const columns = [
  { id: 'a', label: 'Name' },
  { id: 'b', label: 'City' },
];
const item = <ui.MenuItem icon={<i />}>A</ui.MenuItem>;
/** A menu is a popover: it is there while its button has it open. */
const opened = (menu: ReactElement) => (
  <ui.MenuTrigger isOpen>
    <ui.MenuButton aria-label="More" />
    {menu}
  </ui.MenuTrigger>
);
const inMenu = (element: ReactElement) => opened(<ui.Menu aria-label="Menu">{element as never}</ui.Menu>);
const inTable = (row: ReactElement) => (
  <ui.Table aria-label="Table">
    <ui.TableHeader>
      <ui.Column isRowHeader>Name</ui.Column>
    </ui.TableHeader>
    <ui.TableBody>{row as never}</ui.TableBody>
  </ui.Table>
);
const inTabs = (element: ReactElement) => <ui.Tabs>{element}</ui.Tabs>;
const file = { id: '1', name: 'Plan.pdf', size: 1200, status: 'done' };
const open = { isOpen: true, onOpenChange: () => {} };
const page = { page: 1, totalPages: 5, onChange: () => {} };

/** The smallest use of each component. */
const EXAMPLES: Record<string, Example> = {
  Accordion: { props: { children: <ui.AccordionItem id="a" title="Title" children="Text" /> } },
  AccordionItem: { props: { title: 'Title', children: 'Text' }, within: (item) => <ui.Accordion>{item as never}</ui.Accordion>, noId: true },
  Alert: { props: { title: 'Saved' } },
  AlertDialog: { props: { title: 'Delete?', children: 'It is gone then.', actionLabel: 'Delete', ...open } },
  AppHeader: { props: { title: 'Patients' } },
  Avatar: { props: { name: 'Anna Berg' } },
  AvatarGroup: { props: { children: <ui.Avatar name="Anna Berg" />, 'aria-label': 'Team' } },
  Badge: { props: { children: 'New' } },
  BadgeCount: { props: { count: 3, label: '3 new' } },
  BadgeDot: {},
  BarList: { props: { items: [{ label: 'A', value: 1 }], 'aria-label': 'List' } },
  BottomSheet: { props: { title: 'Sheet', children: 'Text', ...open } },
  BottomTabBar: { props: { display: 'always', children: <ui.TabBarItem href="#a" icon={<i />} children="Home" /> } },
  Breadcrumbs: { props: { items: [{ label: 'Home', href: '#a' }, { label: 'Here' }] } },
  BulkActionBar: { props: { count: 2, onClear: () => {}, actions: [] } },
  Button: { props: { children: 'Save' } },
  ButtonGroup: { props: { children: <ui.Button>Save</ui.Button> } },
  Calendar: { props: { 'aria-label': 'Day' } },
  Card: { props: { title: 'Title' } },
  Carousel: { props: { 'aria-label': 'Pictures', children: [<p key="1">One</p>, <p key="2">Two</p>] } },
  CategoryBar: { props: { items: [{ label: 'A', value: 1 }], 'aria-label': 'Bar' } },
  Cell: { props: { children: 'Anna' }, within: (cell) => inTable(<ui.Row>{cell as never}</ui.Row>), noId: true },
  Checkbox: { props: { children: 'Yes' } },
  CheckboxGroup: { props: { label: 'Group', children: <ui.Checkbox value="a">A</ui.Checkbox> } },
  ChoiceCard: { props: { value: 'a', children: 'A' }, within: (element) => <ui.RadioGroup label="Group">{element}</ui.RadioGroup> },
  Code: { props: { children: 'a' } },
  CodeBlock: { props: { code: 'a' } },
  CodeBlockTabs: { props: { 'aria-label': 'Code', items: [{ id: 'a', label: 'A', code: 'a' }] } },
  CodeField: { props: { label: 'Code' } },
  ColorField: { props: { label: 'Color' } },
  ColorSwatch: { props: { color: 'red', colorName: 'Red' } },
  ColorSwatchPicker: { props: { label: 'Color', children: <ui.ColorSwatchPickerItem color="red" /> } },
  ColorSwatchPickerItem: { props: { color: 'red' }, within: (item) => <ui.ColorSwatchPicker label="Color">{item as never}</ui.ColorSwatchPicker>, noId: true },
  Column: {
    props: { isRowHeader: true, children: 'Name' },
    within: (column) => (
      <ui.Table aria-label="Table">
        <ui.TableHeader>{column as never}</ui.TableHeader>
        <ui.TableBody>{[]}</ui.TableBody>
      </ui.Table>
    ),
    noId: true,
  },
  ColumnsMenu: { props: { columns, visibleColumns: ['a'], onVisibleColumnsChange: () => {} } },
  Combobox: { props: { label: 'City', children: <ui.Option id="a">A</ui.Option> } },
  Container: {},
  CopyButton: { props: { value: 'a', children: 'Copy' } },
  CopyValue: { props: { value: 'a', children: 'a' } },
  DateField: { props: { label: 'Date' } },
  DatePicker: { props: { label: 'Date' } },
  DateRangePicker: { props: { label: 'Dates' } },
  DescriptionItem: { props: { term: 'Name', children: 'Anna' }, within: (item) => <ui.DescriptionList>{item}</ui.DescriptionList> },
  DescriptionList: { props: { children: <ui.DescriptionItem term="Name">Anna</ui.DescriptionItem> } },
  Dialog: { props: { title: 'Title', children: 'Text', ...open } },
  Divider: {},
  Drawer: { props: { title: 'Title', children: 'Text', ...open } },
  Dropzone: { props: { onSelect: () => {} } },
  EmbedConsent: { props: { provider: 'Video', title: 'Film', src: 'about:blank', privacyHref: '#a' } },
  EmptyState: { props: { title: 'Nothing here' } },
  FieldFooter: { props: { description: 'Help' } },
  FieldLabel: { props: { children: 'Label' } },
  Figure: { props: { children: 'Picture', caption: 'Caption' } },
  FileItem: { props: { file }, within: (item) => <ul>{item}</ul> },
  FileTile: { props: { file }, within: (item) => <ul>{item}</ul> },
  FileTrigger: { props: { label: 'Files', onSelect: () => {} } },
  FooterGroup: { props: { title: 'Group', children: <ui.FooterLink href="#a">A</ui.FooterLink> } },
  FooterLink: { props: { href: '#a', children: 'A' } },
  Form: { props: { children: 'Fields' } },
  Grid: {},
  GridItem: {},
  IconButton: { props: { icon: <i />, 'aria-label': 'Close' } },
  Image: { props: { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Picture' } },
  InputAction: { props: { icon: <i />, 'aria-label': 'Clear' } },
  Key: { props: { children: 'K' } },
  Link: { props: { href: '#a', children: 'A' } },
  List: { props: { children: <ui.ListItem>A</ui.ListItem> } },
  ListBox: { props: { 'aria-label': 'List', children: <ui.Option id="a">A</ui.Option> } },
  ListBoxMessage: { props: { children: 'Nothing found' } },
  ListBoxSection: { props: { title: 'Group', children: <ui.Option id="a">A</ui.Option> }, within: (section) => <ui.ListBox aria-label="List">{section as never}</ui.ListBox>, noId: true },
  ListCard: { props: { title: 'A' }, within: (row) => <ui.ListView aria-label="List">{row as never}</ui.ListView>, noId: true },
  ListItem: { props: { children: 'A' }, within: (item) => <ui.List>{item as never}</ui.List> },
  ListRow: { props: { title: 'A' }, within: (row) => <ui.ListView aria-label="List">{row as never}</ui.ListView>, noId: true },
  ListRowIcon: { props: { children: <i /> } },
  ListView: { props: { 'aria-label': 'List', children: <ui.ListRow title="A" /> } },
  MediaPlayButton: {},
  Menu: { props: { 'aria-label': 'Menu', children: item }, within: opened },
  MenuButton: { props: { 'aria-label': 'More' } },
  MenuItem: { props: { icon: <i />, children: 'A' }, within: inMenu, noId: true },
  MenuSection: { props: { title: 'Group', children: item }, within: inMenu, noId: true },
  Meter: { props: { label: 'Used', value: 3 } },
  NavGroup: { props: { label: 'Group', children: <ui.NavItem href="#a">A</ui.NavItem> }, within: (item) => <ui.NavList aria-label="Main">{item}</ui.NavList> },
  NavItem: { props: { href: '#a', children: 'A' }, within: (item) => <ui.NavList aria-label="Main">{item}</ui.NavList> },
  NavList: { props: { 'aria-label': 'Main', children: <ui.NavItem href="#a">A</ui.NavItem> } },
  NavSection: { props: { title: 'Group', children: <ui.NavItem href="#a">A</ui.NavItem> }, within: (item) => <ui.NavList aria-label="Main">{item}</ui.NavList> },
  Note: { props: { children: 'Text' } },
  NumberField: { props: { label: 'Number' } },
  OnThisPage: { props: { items: [{ id: 'a', label: 'A', level: 2 }, { id: 'b', label: 'B', level: 2 }] } },
  Option: { props: { children: 'A' }, within: (option) => <ui.ListBox aria-label="List">{option as never}</ui.ListBox>, noId: true },
  Pagination: { props: page },
  Person: { props: { name: 'Anna Berg' } },
  Popover: {
    props: { title: 'Title', children: 'Text' },
    within: (popover) => (
      <ui.PopoverTrigger isOpen>
        <ui.Button>Open</ui.Button>
        {popover}
      </ui.PopoverTrigger>
    ),
  },
  PreviousNext: { props: { previous: { title: 'A', href: '#a' }, next: { title: 'B', href: '#b' } } },
  ProgressBar: { props: { label: 'Loading', value: 3 } },
  QuickSearch: { props: { children: <ui.Option id="a">A</ui.Option>, ...open } },
  QuickSearchTrigger: {},
  Radio: { props: { value: 'a', children: 'A' }, within: (element) => <ui.RadioGroup label="Group">{element}</ui.RadioGroup> },
  RadioGroup: { props: { label: 'Group', children: <ui.Radio value="a">A</ui.Radio> } },
  RangeCalendar: { props: { 'aria-label': 'Days' } },
  Rating: { props: { value: 4 } },
  RatingField: { props: { label: 'Rating' } },
  Row: { props: { children: <ui.Cell>Anna</ui.Cell> }, within: inTable, noId: true },
  SearchField: { props: { label: 'Search' } },
  SearchResult: { props: { title: 'A', href: '#a' } },
  Select: { props: { label: 'City', children: <ui.Option id="a">A</ui.Option> } },
  Shortcut: { props: { keys: 'Mod+K' } },
  SideNav: { props: { logo: 'Logo', logoMark: 'L', children: <ui.NavItem href="#a">A</ui.NavItem> } },
  SiteFooter: { props: { copyright: '2026' } },
  SiteHeader: { props: { logo: 'Logo', children: <ui.NavItem href="#a">A</ui.NavItem> } },
  Skeleton: {},
  SkipLink: {},
  Slider: { props: { label: 'Slider' } },
  SliderField: { props: { label: 'Slider', value: 3, onChange: () => {} } },
  Sparkline: { props: { values: [1, 2], 'aria-label': 'Line' } },
  Spinner: {},
  Stack: {},
  Stat: { props: { label: 'Orders', value: '3' } },
  StatGroup: { props: { children: <ui.Stat label="Orders" value="3" /> } },
  StaticTable: { props: { caption: 'Table', children: <tbody /> } },
  Stepper: { props: { 'aria-label': 'Steps', current: 0, children: <ui.Step>A</ui.Step> } },
  Submenu: { props: { label: 'More', icon: <i />, children: item }, within: inMenu, noId: true },
  Switch: { props: { children: 'On' } },
  Tab: { props: { children: 'A' }, within: (tab) => inTabs(<ui.TabList aria-label="Tabs">{tab as never}</ui.TabList>), noId: true },
  TabBarButton: { props: { icon: <i />, children: 'A' } },
  TabBarItem: { props: { icon: <i />, href: '#a', children: 'A' } },
  TabBarMore: { props: { children: 'More' } },
  TabList: { props: { 'aria-label': 'Tabs', children: <ui.Tab id="a">A</ui.Tab> }, within: inTabs, noId: true },
  TabPanel: {
    props: { children: 'Text' },
    within: (panel) => (
      <ui.Tabs>
        <ui.TabList aria-label="Tabs">
          <ui.Tab id="same">A</ui.Tab>
        </ui.TabList>
        {panel}
      </ui.Tabs>
    ),
    noId: true,
  },
  Table: {
    props: {
      'aria-label': 'Table',
      children: [
        <ui.TableHeader key="h">
          <ui.Column isRowHeader>Name</ui.Column>
        </ui.TableHeader>,
        <ui.TableBody key="b">{[]}</ui.TableBody>,
      ],
    },
  },
  TableBody: {
    props: { children: [] },
    within: (body) => (
      <ui.Table aria-label="Table">
        <ui.TableHeader>
          <ui.Column isRowHeader>Name</ui.Column>
        </ui.TableHeader>
        {body}
      </ui.Table>
    ),
    noId: true,
  },
  TableHeader: {
    props: { children: <ui.Column isRowHeader>Name</ui.Column> },
    within: (header) => (
      <ui.Table aria-label="Table">
        {header}
        <ui.TableBody>{[]}</ui.TableBody>
      </ui.Table>
    ),
    noId: true,
  },
  Tabs: { props: { children: <ui.TabList aria-label="Tabs" children={<ui.Tab id="a">A</ui.Tab>} /> } },
  Tag: { props: { children: 'A' }, within: (tag) => <ui.TagGroup label="Tags">{tag as never}</ui.TagGroup>, noId: true },
  TagGroup: { props: { label: 'Tags', children: <ui.Tag>A</ui.Tag> } },
  TextField: { props: { label: 'Name' } },
  ThemeSwitch: {},
  TimeField: { props: { label: 'Time' } },
  ToastRegion: {
    // The region is in the page while it has a toast.
    before: () => {
      const key = ui.toast('Saved');
      return () => ui.toast.close(key);
    },
  },
  ToggleButton: { props: { children: 'Bold' } },
  ToggleButtonGroup: { props: { 'aria-label': 'Style', children: <ui.ToggleButton id="a">Bold</ui.ToggleButton> } },
  Toggletip: { props: { 'aria-label': 'More about it', children: 'Text' } },
  Toolbar: { props: { 'aria-label': 'Tools', children: <ui.Button>Save</ui.Button> } },
  ToolbarSeparator: {},
  Tooltip: {
    props: { children: 'Text' },
    within: (tooltip) => (
      <ui.TooltipTrigger isOpen>
        <ui.Button>Open</ui.Button>
        {tooltip}
      </ui.TooltipTrigger>
    ),
  },
  Tracker: { props: { items: [{ label: 'Monday', tone: 'success' }], 'aria-label': 'Week' } },
  UploadField: { props: { label: 'Files', files: [], onAdd: () => {}, onRemove: () => {} } },
};

/** What is exported and draws no element of its own. */
const WITHOUT: Record<string, string> = {
  DialogTrigger: 'holds a button and a dialog together',
  Highlight: 'marks a part of a text and draws no element around it',
  MenuTrigger: 'holds a button and a menu together',
  MessagesProvider: 'gives texts to the components below it',
  PopoverTrigger: 'holds a button and a popover together',
  Step: 'describes a step, the Stepper draws it',
  ThemeScript: 'a script in the head of the page',
  TooltipTrigger: 'holds a button and its tooltip together',
  // Classes of the package, no components.
  CalendarDate: 'a date',
  CalendarDateTime: 'a date with a time',
  FieldErrors: 'an error',
  Time: 'a time',
  ZonedDateTime: 'a date with a time zone',
};

const exported = Object.entries(ui).filter(([name, value]) => /^[A-Z][a-z]/.test(name) && typeof value === 'function') as unknown as [string, ComponentType<Props>][];

export const AttributesTest: Story = {
  ...interactionTest,
  name: 'Interaction test: id, data attributes and ref reach an element',
  tags: ['!dev', '!autodocs'],
  render: () => <div />,
  play: async () => {
    const unknown = exported.filter(([name]) => !EXAMPLES[name] && !WITHOUT[name]).map(([name]) => name);
    await expect(unknown, 'components without an example in EXAMPLES').toEqual([]);

    const lost: string[] = [];
    for (const [name, component] of exported) {
      const example = EXAMPLES[name];
      if (!example) continue;
      let element: unknown = null;
      const host = document.createElement('div');
      document.body.append(host);
      const root = createRoot(host);
      const id = `attributes-${name}`;
      const shown = createElement(component, { ...example.props, ...(!example.noId && { id }), key: 'it', 'data-testid': id, ref: (node: unknown) => void (element = node ?? element) } as Props);
      const errors: string[] = [];
      const onError = (event: ErrorEvent) => errors.push(event.message);
      window.addEventListener('error', onError);
      const after = example.before?.();
      try {
        flushSync(() => root.render(example.within ? example.within(shown) : shown));
        // Overlays and collections need a moment more.
        await new Promise((resolve) => setTimeout(resolve, 30));
        const missing = [
          !document.querySelector(`[data-testid="${id}"]`) && 'data-testid',
          !example.noId && !document.getElementById(id) && 'id',
          !(element instanceof Element) && 'ref',
        ].filter(Boolean);
        if (errors.length) lost.push(`${name}: ${errors[0]}`);
        else if (missing.length) lost.push(`${name}: ${missing.join(', ')}`);
      } finally {
        after?.();
        window.removeEventListener('error', onError);
        flushSync(() => root.unmount());
        host.remove();
      }
    }
    await expect(lost).toEqual([]);
  },
};
