import { useState } from 'react';
import { DialogTrigger, RouterProvider } from 'react-aria-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Bell, BookOpen, Calendar, ExternalLink, FolderClosed, Grip, House, LayoutDashboard, List as ListIcon, ListChecks, Menu as MenuIcon, MessageSquare, Search, Settings, Users } from 'lucide-react';
import { NavGroup, NavItem, NavList, NavSection, SiteHeader, SkipLink, type NavAction } from './Navigation';
import { AppHeader } from './AppHeader';
import { BottomTabBar, TabBarButton, TabBarItem, TabBarMore } from './BottomTabBar';
import { SideNav } from './SideNav';
import { Avatar } from '../avatar/Avatar';
import { Badge } from '../badge/Badge';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { Button } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { TextField } from '../text-field/TextField';
import { interactionTest, Examples, slot, Example } from '../story-helpers';

/* ---------- Story placeholders ---------- */

const mark: React.CSSProperties = {
  display: 'inline-grid',
  placeItems: 'center',
  inlineSize: 'var(--medo-size-control-sm)',
  blockSize: 'var(--medo-size-control-sm)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-action-primary)',
  color: 'var(--medo-color-text-on-brand)',
  font: 'var(--medo-typography-heading-sm)',
};

function Logo({ full = true }: { full?: boolean }) {
  return (
    <a
      href="#home"
      aria-label="med.o home"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--medo-layout-gap-inline)',
        color: 'var(--medo-color-text-primary)',
        textDecoration: 'none',
        font: 'var(--medo-typography-heading-sm)',
      }}
    >
      {/* A sample mark without letters, so the link's name contains all visible text (WCAG 2.5.3). */}
      <span style={mark} aria-hidden="true" />
      {full && <span aria-hidden="true">med.o</span>}
    </a>
  );
}

const content: React.CSSProperties = { padding: 'var(--medo-space-6)', display: 'grid', gap: 'var(--medo-layout-gap-content)' };
const block: React.CSSProperties = {
  blockSize: 'var(--medo-space-24)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-lg)',
  background: 'var(--medo-color-surface-raised)',
};

/* ---------- Website ---------- */

const siteActions: NavAction[] = [
  { label: 'Log in', href: '#login', variant: 'ghost' },
  { label: 'Get started', href: '#signup', variant: 'primary' },
];

function SiteLinks() {
  return (
    <>
      <NavGroup label="Products">
        <NavItem href="#analytics" icon={<LayoutDashboard />}>
          Analytics
        </NavItem>
        <NavItem href="#projects" icon={<FolderClosed />}>
          Projects
        </NavItem>
        <NavItem href="#tasks" icon={<ListChecks />}>
          Tasks
        </NavItem>
        <NavItem href="#inbox" icon={<MessageSquare />}>
          Team inbox
        </NavItem>
      </NavGroup>
      <NavItem href="#solutions">Solutions</NavItem>
      <NavItem href="#pricing" isCurrent>
        Pricing
      </NavItem>
      <NavItem href="#docs">Docs</NavItem>
    </>
  );
}

/* ---------- App ---------- */

function AppItems({ current = 'dashboard' }: { current?: string }) {
  return (
    <>
      <NavItem href="#dashboard" icon={<LayoutDashboard />} isCurrent={current === 'dashboard'}>
        Dashboard
      </NavItem>
      <NavItem href="#projects" icon={<FolderClosed />} count={12} countLabel="12 projects" isCurrent={current === 'projects'}>
        Projects
      </NavItem>
      <NavItem href="#tasks" icon={<ListChecks />} isCurrent={current === 'tasks'}>
        Tasks
      </NavItem>
      <NavItem href="#calendar" icon={<Calendar />} isCurrent={current === 'calendar'}>
        Calendar
      </NavItem>
      <NavItem href="#inbox" icon={<MessageSquare />} count={3} countLabel="3 unread" unread isCurrent={current === 'inbox'}>
        Inbox
      </NavItem>
      <NavSection title="Workspace">
        <NavItem href="#members" icon={<Users />} isCurrent={current === 'members'}>
          Members
        </NavItem>
        <NavGroup label="Settings" icon={<Settings />}>
          <NavItem href="#general" isCurrent={current === 'general'}>
            General
          </NavItem>
          <NavItem href="#billing" isCurrent={current === 'billing'}>
            Billing
          </NavItem>
        </NavGroup>
      </NavSection>
    </>
  );
}

function HeaderActions() {
  return (
    <>
      <IconButton variant="ghost" icon={<Bell />} aria-label="Notifications" />
      <Avatar name="Alex W." size="md" />
    </>
  );
}

const meta = {
  title: 'Components/Navigation/Navigation',
  component: SiteHeader,
  tags: ['autodocs', 'status:beta'],
  args: { layout: 'auto', actions: 'Log in + Get started' as never, logo: null, children: null },
  argTypes: {
    layout: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'], description: 'auto: menu button below 768 px (CSS).' },
    translucent: { control: 'boolean' },
    align: { control: 'inline-radio', options: ['start', 'center'], description: 'start: links after the logo; center: links in the middle.' },
    compactActions: { control: false },
    menuContent: { control: false },
    actions: slot({ none: [], 'Log in + Get started': siteActions }),
    logo: { control: false },
    children: { control: false },
    'aria-label': { control: false, table: { category: 'Semantics (no visual change)' } },
    menuLabel: { control: false, table: { category: 'Semantics (no visual change)' } },
    closeLabel: { control: false, table: { category: 'Semantics (no visual change)' } },
  },
  parameters: {
    layout: 'fullscreen',
    medo: {
      figma: '229:26',
      subtitle: 'How people move between pages: header for websites and apps, side navigation for apps, tab bar and menus on mobile.',
      usage: {
        when: [
          'Site header: a website with up to five main pages.',
          'Side navigation and app header: an app with many pages.',
          'Bottom tab bar: three to five main pages on a phone.',
        ],
        whenNot: ['An action such as “New project”: use a Button.', 'Views of one page: use Tabs.', 'Links in a text: use Link or List.'],
        do: ['Mark the current page.', 'Put a skip link first on every page.', 'Use the same name for a page everywhere.'],
        dont: ['Use a Menu for pages. A group in the navigation does this.', 'Show more than five links in a header or a tab bar.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then into the navigation with the next element.', '“Navigation” with its name, a list with the number of items, then the first entry.'],
            ['Go to the first entry, a group, and activate it.', '“Button, collapsed”, then “expanded”. The next element is the first link of the group.'],
            ['Close the group (Esc / scrub / Back).', '“Collapsed”. The focus is on the button of the group.'],
            ['Set Layout to “mobile” (`layout`), then go to the button of the menu and activate it.', '“Menu” in its name and “button”, then a dialog with the same links.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves through the links.'],
          ['Enter', 'Follows a link or opens a group. In the filter field, it opens the first match.'],
          ['Esc', 'Closes an open group or the fullscreen menu.'],
        ],
        notes: [
          'Always links in a named `<nav>`.',
          'Groups are disclosure buttons, announced as expanded or collapsed.',
          'Rail items show their label as a tooltip.',
          'Works with any router through `RouterProvider`.',
        ],
      },
      styling: {
        classes: [
          ['medo-nav-item--{form}', 'One item: `header`, `sidebar`, `rail`, `sheet`.'],
          ['medo-nav-group, medo-nav-section', 'Disclosure group and titled section.'],
          ['medo-site-header, --start, --center, --translucent', 'Website header, the position of its links, and the header a backdrop runs through.'],
          ['medo-site-header__wide, __narrow', 'Parts for 768 px and up, and below (switched in CSS).'],
          ['medo-nav-fullscreen__content', 'Extra sections in the fullscreen menu (`menuContent`).'],
          ['medo-nav-item__end-icon', 'Icon after the label (`external`, `endIcon`).'],
          ['medo-nav-item__badge', 'Badge after the label (`badge`), sidebar and sheet.'],
          ['medo-nav-filter, __status', 'Filter field above the tree (`filter`) and the “No pages match” status.'],
          ['medo-sidenav, --collapsed', 'Side navigation and rail.'],
          ['medo-app-header', 'App header.'],
          ['medo-tab-bar, medo-tab-bar-item', 'Bottom tab bar.'],
          ['medo-skip-link', 'Skip link.'],
        ],
        states: ['aria-current', 'aria-expanded', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-scrolled'],
      },
    },
    docs: {
      description: {
        component:
          'Components to move between pages: `SiteHeader` for websites, `SideNav`, `AppHeader` and `BottomTabBar` for apps, `SkipLink` for all. Built on React Aria Link; any router works through `RouterProvider`.',
      },
    },
  },
  render: (args) => (
    <div style={{ minBlockSize: 'var(--medo-size-width-xl)' }}>
      <SkipLink href="#main" />
      <SiteHeader {...args} logo={<Logo />}>
        <SiteLinks />
      </SiteHeader>
      {/* In an app this is <main>; inside the docs page a plain target, the page has its own landmarks. */}
      <div id="main" tabIndex={-1} style={content}>
        <div style={block} />
      </div>
    </div>
  ),
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
  parameters: {
    docs: {
      description: {
        story:
          'Press Tab first: “Skip to content” appears. “Products” opens a dropdown of links (Tab moves through, Esc closes). With layout mobile the menu button opens the links fullscreen.',
      },
    },
  },
};

/** A docs site header: links in the middle, free actions, extra sections in the mobile menu. */
function DocsHeader({ layout }: { layout: 'auto' | 'desktop' | 'mobile' }) {
  const search = <IconButton variant="ghost" icon={<Search />} aria-label="Search" shortcut="Mod+K" />;
  return (
    <SiteHeader
      logo={<Logo />}
      align="center"
      layout={layout}
      actions={
        <>
          {search}
          <Button href="#feedback" target="_blank" variant="secondary" endIcon={<ExternalLink />}>
            Give feedback
          </Button>
        </>
      }
      compactActions={search}
      menuIcon={<Grip />}
      menuActions={
        <Button href="#feedback" target="_blank" variant="secondary" size="lg" endIcon={<ExternalLink />}>
          Give feedback
        </Button>
      }
      menuContent={
        <NavList variant="sheet" aria-label="Resources">
          <NavItem href="#storybook" external target="_blank" icon={<BookOpen />}>
            Storybook
          </NavItem>
          <NavItem href="#github" external target="_blank">
            GitHub
          </NavItem>
        </NavList>
      }
    >
      <NavItem href="#showcase">Showcase</NavItem>
      <NavItem href="#docs" isCurrent>
        Docs
      </NavItem>
      <NavItem href="#updates">Updates</NavItem>
    </SiteHeader>
  );
}

export const Translucent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`translucent`: no background at the top of the page, so a backdrop (`gradient/aurora`) or a hero image runs through the header; once the page scrolls, the surface at 80% with a blur and the divider.',
      },
    },
  },
  render: () => (
    <div style={{ background: 'var(--medo-gradient-aurora), var(--medo-color-surface-default)', minBlockSize: 'var(--medo-size-width-sm)' }}>
      <SiteHeader logo={<Logo />} actions={siteActions} translucent layout="desktop">
        <NavItem href="#products">Products</NavItem>
        <NavItem href="#pricing" isCurrent>
          Pricing
        </NavItem>
        <NavItem href="#docs">Docs</NavItem>
      </SiteHeader>
    </div>
  ),
};

export const Centered: Story = {
  name: 'Centered with free actions',
  parameters: {
    docs: {
      description: {
        story:
          '`align="center"` puts the links in the exact middle. `actions` takes any content: a search button and a `Button` with `href`. Below 768 px `compactActions` stay in the bar, `menuIcon` sets the icon of the menu button, `menuContent` adds sections to the fullscreen menu (here external links with an icon before or after the label) and `menuActions` are pinned at its bottom. Choosing a link closes the menu.',
      },
    },
  },
  render: () => (
    // Two headers side by side: each sits in its own region, so neither is the page's banner.
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <section aria-label="Desktop">
        <DocsHeader layout="desktop" />
      </section>
      <section aria-label="Mobile" style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
        <DocsHeader layout="mobile" />
      </section>
    </div>
  ),
};

export const CenteredTest: Story = {
  ...interactionTest,
  name: 'Interaction test: centered header',
  tags: ['!autodocs'],
  render: () => <DocsHeader layout="mobile" />,
  play: async ({ canvas, userEvent }) => {
    // Compact layout: the search stays in the bar, the menu holds the links and the extra sections.
    await expect(canvas.getByRole('button', { name: 'Search' })).toHaveAttribute('aria-keyshortcuts');
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const dialog = await within(document.body).findByRole('dialog');
    const resources = within(dialog).getByRole('navigation', { name: 'Resources' });
    // A link that opens a new tab says so, shows the external icon and gets rel="noopener noreferrer".
    const storybook = within(resources).getByRole('link', { name: 'Storybook (opens in a new tab)' });
    await expect(storybook).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(storybook.querySelector('.medo-nav-item__end-icon svg')).not.toBeNull();
    // Pinned at the bottom: the free menu actions.
    await expect(within(dialog).getByRole('link', { name: 'Give feedback (opens in a new tab)' })).toBeInTheDocument();
    // Choosing a page closes the menu (with a client-side router the page itself stays).
    await userEvent.click(within(dialog).getByRole('link', { name: 'Updates' }));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  },
};

export const CenteredDesktopTest: Story = {
  ...interactionTest,
  name: 'Interaction test: centered header, desktop',
  tags: ['!autodocs'],
  render: () => <DocsHeader layout="desktop" />,
  play: async ({ canvas }) => {
    // Button with href is a link in the button look, with the hidden new-tab text.
    const feedback = canvas.getByRole('link', { name: 'Give feedback (opens in a new tab)' });
    await expect(feedback).toHaveClass('medo-button', 'medo-button--secondary');
    await expect(feedback).toHaveAttribute('rel', 'noopener noreferrer');
    // Forced desktop: no menu button in the DOM.
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
  },
};

export const NavItems: Story = {
  name: 'Nav item forms',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'One item for every navigation. The container decides the form: header 36, sidebar 36, rail 40 × 40 (label as tooltip; unread counts as dot, totals hidden), sheet 48.',
      },
    },
  },
  render: () => (
    <Examples>
      {(['header', 'sidebar', 'rail', 'sheet'] as const).map((variant) => (
        <Example key={variant} label={variant} style={{ maxInlineSize: variant === 'header' ? undefined : variant === 'rail' ? 64 : 256 }}>
          <NavList variant={variant} aria-label={`Example ${variant}`}>
            <NavItem href="#a" icon={<LayoutDashboard />} isCurrent>
              Dashboard
            </NavItem>
            <NavItem href="#b" icon={<FolderClosed />} count={12} countLabel="12 projects">
              Projects
            </NavItem>
            <NavItem href="#c" icon={<ListChecks />}>
              Tasks
            </NavItem>
            <NavItem href="#d" icon={<MessageSquare />} count={3} countLabel="3 unread" unread>
              Inbox
            </NavItem>
          </NavList>
        </Example>
      ))}
    </Examples>
  ),
};

function DocsTree() {
  return (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <NavList aria-label="Docs" filter>
        <NavItem href="#introduction">Introduction</NavItem>
        <NavGroup label="Foundations">
          <NavItem href="#colors">Colors</NavItem>
          <NavItem href="#typography">Typography</NavItem>
        </NavGroup>
        <NavGroup label="Components">
          <NavGroup label="Actions">
            <NavItem href="#button" isCurrent>
              Button
            </NavItem>
            <NavItem href="#icon-button" badge={<Badge tone="info" size="sm">Beta</Badge>}>
              Icon Button
            </NavItem>
          </NavGroup>
          <NavGroup label="Forms">
            <NavItem href="#date-time" badge={<Badge tone="info" size="sm">Beta</Badge>}>
              Date & Time
            </NavItem>
            <NavItem href="#slider" keywords="range" badge={<Badge tone="info" size="sm">Beta</Badge>}>
              Slider
            </NavItem>
            <NavItem href="#stepper" badge={<Badge tone="warning" size="sm">Experimental</Badge>}>
              Stepper
            </NavItem>
          </NavGroup>
        </NavGroup>
      </NavList>
    </div>
  );
}

export const FilterAndBadges: Story = {
  name: 'Filter and status badges',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Long trees, such as docs: `filter` puts a field above the tree. Typing hides items that do not match (case and accents do not count; `keywords` adds other names of a page), opens groups with a match and shows the whole group when its own label matches. Nothing left: “No pages match”. `badge` marks pages that are not Stable, after the label (sidebar and sheet).',
      },
    },
  },
  render: () => <DocsTree />,
};

export const FilterTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: filter',
  parameters: { layout: 'padded' },
  render: () => <DocsTree />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Filter this menu' });
    await userEvent.type(field, 'SLID');
    // Only the match stays; its closed group opens. The badge is part of the link's name.
    // (Spacing around the comma depends on how the name is computed; screen readers read “Slider, Beta”.)
    await expect(canvas.getByRole('link', { name: /^Slider\s*,\s*Beta$/ })).toBeInTheDocument();
    await expect(canvas.queryByRole('link', { name: 'Colors' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Foundations' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Forms' })).toHaveAttribute('aria-expanded', 'true');
    // Another name for the page finds it too.
    await userEvent.clear(field);
    await userEvent.type(field, 'range');
    await expect(canvas.getByRole('link', { name: /^Slider/ })).toBeInTheDocument();
    await expect(canvas.queryByRole('link', { name: /^Stepper/ })).toBeNull();
    // A matching group label shows the whole group.
    await userEvent.clear(field);
    await userEvent.type(field, 'foundations');
    await expect(canvas.getByRole('link', { name: 'Typography' })).toBeInTheDocument();
    // Nothing matches: the status says so.
    await userEvent.clear(field);
    await userEvent.type(field, 'zzz');
    await expect(canvas.getByRole('status')).toHaveTextContent('No pages match');
    // Esc clears and everything is back.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Introduction' })).toBeInTheDocument());
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};

function RoutedDocsTree() {
  const [page, setPage] = useState('/introduction');
  const item = (href: string, label: string) => (
    <NavItem href={href} isCurrent={page === href}>
      {label}
    </NavItem>
  );
  return (
    <RouterProvider navigate={setPage}>
      <NavList aria-label="Docs" filter>
        {item('/introduction', 'Introduction')}
        <NavGroup label="Forms">
          {item('/select', 'Select')}
          {item('/slider', 'Slider')}
        </NavGroup>
      </NavList>
    </RouterProvider>
  );
}

export const FilterOpensFirstMatch: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: filter, Enter and navigation',
  parameters: { layout: 'padded' },
  render: () => <RoutedDocsTree />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Filter this menu' });
    // Enter without a term opens nothing.
    await userEvent.type(field, '{Enter}');
    await expect(canvas.getByRole('link', { name: 'Introduction' })).toHaveAttribute('aria-current', 'page');
    // Enter opens the first match; then the filter is gone and the group with the page is open.
    await userEvent.type(field, 'sli{Enter}');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Slider' })).toHaveAttribute('aria-current', 'page'));
    await expect(field).toHaveValue('');
    await expect(canvas.getByRole('link', { name: 'Introduction' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Forms' })).toHaveAttribute('aria-expanded', 'true');
  },
};

export const NestedGroups: Story = {
  name: 'Nested groups',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Sidebar and sheet take a second level: a `NavGroup` inside a `NavGroup` (Components, Actions, Button). It indents one more step and opens when it holds the current page. Never deeper; header and rail stay one level.',
      },
    },
  },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-sm)' }}>
      <NavList aria-label="Docs">
        <NavItem href="#introduction">Introduction</NavItem>
        <NavGroup label="Components">
          <NavGroup label="Actions">
            <NavItem href="#button" isCurrent>
              Button
            </NavItem>
            <NavItem href="#icon-button">Icon Button</NavItem>
            <NavItem href="#link">Link</NavItem>
          </NavGroup>
          <NavGroup label="Forms">
            <NavItem href="#checkbox">Checkbox</NavItem>
            <NavItem href="#select">Select</NavItem>
          </NavGroup>
        </NavGroup>
      </NavList>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const components = canvas.getByRole('button', { name: 'Components' });
    const actions = canvas.getByRole('button', { name: 'Actions' });
    // Both levels open by themselves: they hold the current page.
    await expect(components).toHaveAttribute('aria-expanded', 'true');
    await expect(actions).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Forms' })).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', { name: 'Button' })).toHaveAttribute('aria-current', 'page');
    // Closed, the nested group carries the current mark – and so does its parent.
    await userEvent.click(actions);
    await expect(actions).toHaveAttribute('data-current', 'true');
    await userEvent.click(components);
    await expect(components).toHaveAttribute('data-current', 'true');
    await userEvent.click(components);
    await userEvent.click(actions);
    // The groups open with motion: the link shows once there is room for it.
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Button' })).toBeVisible());
    // Without icons each level goes in by one step of 12 px, so a long name keeps its room.
    const start = (el: Element) => el.querySelector('.medo-nav-item__label')!.getBoundingClientRect().left;
    await expect(start(actions) - start(components)).toBe(12);
    await expect(start(canvas.getByRole('link', { name: 'Button' })) - start(actions)).toBe(12);
  },
};

/** A tree whose current page changes from outside the tree, as a link in the content or the search does. */
function FollowingTree() {
  const [current, setCurrent] = useState('button');
  return (
    <div className="medo-stack medo-gap-content" style={{ maxInlineSize: 'var(--medo-size-width-sm)' }}>
      <Button variant="secondary" size="sm" onPress={() => setCurrent('checkbox')}>
        Go to Checkbox
      </Button>
      <NavList aria-label="Docs">
        <NavGroup label="Actions">
          <NavItem href="#button" isCurrent={current === 'button'}>
            Button
          </NavItem>
        </NavGroup>
        <NavGroup label="Forms">
          <NavItem href="#checkbox" isCurrent={current === 'checkbox'}>
            Checkbox
          </NavItem>
        </NavGroup>
      </NavList>
    </div>
  );
}

export const GroupFollowsPageTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: a group opens for its page',
  parameters: { layout: 'padded' },
  render: () => <FollowingTree />,
  play: async ({ canvas, userEvent }) => {
    const actions = canvas.getByRole('button', { name: 'Actions' });
    const forms = canvas.getByRole('button', { name: 'Forms' });
    await expect(forms).toHaveAttribute('aria-expanded', 'false');
    // A closed list stays in the page, so it can move when it opens, but not for the keyboard or a screen reader.
    await expect(canvas.queryByRole('link', { name: 'Checkbox' })).toBeNull();
    const fold = forms.nextElementSibling as HTMLElement;
    await expect(fold).toHaveClass('medo-nav-group__fold');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await expect(getComputedStyle(fold).transitionProperty).toContain('grid-template-rows');
    }
    // The page changes from outside the tree: its group opens, and the group it left stays as it was.
    await userEvent.click(canvas.getByRole('button', { name: 'Go to Checkbox' }));
    await expect(forms).toHaveAttribute('aria-expanded', 'true');
    await expect(actions).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Checkbox' })).toBeVisible());
    await expect(canvas.getByRole('link', { name: 'Checkbox' })).toHaveAttribute('aria-current', 'page');
    // Closing takes the list away again.
    await userEvent.click(forms);
    await waitFor(() => expect(canvas.queryByRole('link', { name: 'Checkbox' })).toBeNull());
  },
};

export const SectionsInGroupTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: sections in a group',
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-sm)' }}>
      <NavList aria-label="Docs">
        <NavGroup label="Guides">
          <NavItem href="#theming">Theming</NavItem>
        </NavGroup>
        <NavGroup label="Components">
          <NavSection title="Actions">
            <NavItem href="#button" isCurrent>
              Button
            </NavItem>
            <NavItem href="#link">Link</NavItem>
          </NavSection>
          <NavSection title="Forms">
            <NavItem href="#checkbox">Checkbox</NavItem>
          </NavSection>
        </NavGroup>
      </NavList>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const components = canvas.getByRole('button', { name: 'Components' });
    // A long group can title its parts with sections. It still opens by itself when one of them holds the current page.
    await expect(components).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Guides' })).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', { name: 'Button' })).toBeVisible();
    // Each section names its list.
    await expect(within(canvas.getByRole('list', { name: 'Actions' })).getAllByRole('link')).toHaveLength(2);
    // Closed, the group carries the current mark.
    await userEvent.click(components);
    await expect(components).toHaveAttribute('data-current', 'true');
  },
};

export const AppShell: Story = {
  name: 'Side navigation',
  parameters: {
    docs: {
      description: {
        story:
          'Side navigation with sections, counts and a group (Settings, one level). The button at the top collapses it to the 64 px rail: labels as tooltips, unread counts (`unread`) as dot, totals hidden, a group expands the sidebar. ' +
          'Remember the state per user with `onCollapsedChange`. Between 640 and 1023 px it is always a rail and expands as an overlay.',
      },
    },
  },
  render: function Render() {
    const [current, setCurrent] = useState('dashboard');
    return (
      // RouterProvider: links navigate client-side with any router – here it only changes the current page.
      <RouterProvider navigate={(href) => href.startsWith('#') && href !== '#home' && setCurrent(href.slice(1))}>
        <div style={{ display: 'flex', blockSize: 'var(--medo-size-width-4xl)', background: 'var(--medo-color-surface-subtle)' }}>
          <SideNav logo={<Logo />} logoMark={<Logo full={false} />} user={{ name: 'Alex W.', email: 'alex.weber@example.com' }}>
            <AppItems current={current} />
          </SideNav>
          <div style={{ flex: 1, minInlineSize: 0, overflow: 'auto' }}>
            <AppHeader
              headingLevel={3}
              title={current.charAt(0).toUpperCase() + current.slice(1)}
              logo={<Logo full={false} />}
              search={<TextField label={<span className="medo-visually-hidden">Search</span>} type="search" placeholder="Search…" size="sm" />}
              actions={<HeaderActions />}
            />
            <div style={content}>
              <div style={block} />
              <div style={{ ...block, blockSize: 'var(--medo-size-width-md)' }} />
            </div>
          </div>
        </div>
      </RouterProvider>
    );
  },
};

export const TabBar: Story = {
  name: 'Bottom tab bar',
  parameters: {
    docs: {
      description: {
        story:
          'On phones the main destinations sit at the bottom: max 4 + “More”, labels always visible. “More” opens the rest in the Nav sheet. Shown here with `display="always"` inside a phone frame.',
      },
    },
  },
  render: () => (
    <div style={{ padding: 'var(--medo-space-6)' }}>
      {/* transform: the fixed tab bar is positioned inside the phone frame. */}
      <div
        style={{
          position: 'relative',
          transform: 'translateZ(0)',
          inlineSize: 'var(--medo-size-width-xl)',
          maxInlineSize: '100%',
          blockSize: 'var(--medo-size-width-5xl)',
          overflow: 'hidden',
          border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
          borderRadius: 'var(--medo-radius-xl)',
          background: 'var(--medo-color-surface-subtle)',
        }}
      >
        <AppHeader headingLevel={3} title="Dashboard" logo={<Logo full={false} />} actions={<HeaderActions />} />
        <div style={content}>
          <div style={block} />
          <div style={block} />
        </div>
        <BottomTabBar display="always">
          <TabBarItem href="#home" icon={<House />} isCurrent>
            Home
          </TabBarItem>
          <TabBarItem href="#projects" icon={<FolderClosed />}>
            Projects
          </TabBarItem>
          <TabBarItem href="#tasks" icon={<ListChecks />}>
            Tasks
          </TabBarItem>
          <TabBarItem href="#inbox" icon={<MessageSquare />} dot dotLabel="3 unread">
            Inbox
          </TabBarItem>
          <TabBarMore>
            <NavItem href="#calendar" icon={<Calendar />}>
              Calendar
            </NavItem>
            <NavItem href="#members" icon={<Users />}>
              Members
            </NavItem>
            <NavItem href="#settings" icon={<Settings />}>
              Settings
            </NavItem>
          </TabBarMore>
        </BottomTabBar>
      </div>
    </div>
  ),
};

/** The entries of a page to read: each opens a sheet instead of leading to a page. */
function ReadingBar({ hideOnScroll }: { hideOnScroll?: boolean }) {
  return (
    <BottomTabBar display="always" variant="floating" hideOnScroll={hideOnScroll} aria-label="Page">
      <DialogTrigger>
        <TabBarButton icon={<MenuIcon />}>Menu</TabBarButton>
        <BottomSheet title="Menu">
          <NavList variant="sheet" aria-label="Pages">
            <NavItem href="#introduction">Introduction</NavItem>
            <NavItem href="#components">Components</NavItem>
          </NavList>
        </BottomSheet>
      </DialogTrigger>
      <TabBarButton icon={<Search />}>Search</TabBarButton>
      <TabBarButton icon={<ListIcon />} isDisabled>
        On this page
      </TabBarButton>
    </BottomTabBar>
  );
}

export const FloatingTabBar: Story = {
  name: 'Floating tab bar',
  parameters: {
    docs: {
      description: {
        story:
          '`variant="floating"` lifts the bar off the edge: a rounded bar on the raised surface, with a gap to the edges, and the page shows through faintly. For pages to read, such as docs, where the entries open the menu, the search and the sections of the page in a sheet (`TabBarButton`). With `hideOnScroll` it leaves downwards while the page scrolls down and returns when it scrolls up, at the top of the page and when it takes the focus. An entry that has nothing to open is disabled, not left out, so the others keep their place.',
      },
    },
  },
  render: () => (
    <div style={{ padding: 'var(--medo-space-6)' }}>
      {/* transform: the fixed tab bar is positioned inside the phone frame. */}
      <div
        style={{
          position: 'relative',
          transform: 'translateZ(0)',
          inlineSize: 'var(--medo-size-width-xl)',
          maxInlineSize: '100%',
          blockSize: 'var(--medo-size-width-5xl)',
          overflow: 'hidden',
          border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
          borderRadius: 'var(--medo-radius-xl)',
          background: 'var(--medo-color-surface-subtle)',
        }}
      >
        <div style={content}>
          <div style={block} />
          <div style={block} />
          <div style={block} />
        </div>
        <ReadingBar />
      </div>
    </div>
  ),
};

export const FloatingTabBarTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: floating tab bar',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <>
      {/* The menu opens from the bar, so the header has no menu button. */}
      <SiteHeader logo={<Logo />} layout="mobile" compactMenu={false}>
        <NavItem href="#docs">Docs</NavItem>
      </SiteHeader>
      {/* Taller than any viewport, so the page scrolls. */}
      <div style={{ ...content, minBlockSize: '300vh' }}>
        <div style={block} />
        <div style={block} />
      </div>
      <ReadingBar hideOnScroll />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const bar = canvas.getByRole('navigation', { name: 'Page' });
    await expect(bar).toHaveClass('medo-tab-bar--floating');
    // The only Menu button is the one in the bar.
    await expect(canvas.getAllByRole('button', { name: 'Menu' })).toHaveLength(1);
    await expect(within(bar).getByRole('button', { name: 'Menu' })).toBeVisible();
    // It floats: a gap to the edges, round corners.
    const box = bar.getBoundingClientRect();
    await expect(box.left).toBeGreaterThan(0);
    await expect(window.innerHeight - box.bottom).toBeGreaterThan(0);
    // An entry with nothing to open keeps its place and cannot be pressed.
    await expect(canvas.getByRole('button', { name: 'On this page' })).toBeDisabled();

    // Scrolling down hides the bar, scrolling up brings it back.
    window.scrollTo(0, 600);
    await waitFor(() => expect(bar).toHaveAttribute('data-hidden'));
    window.scrollTo(0, 500);
    await waitFor(() => expect(bar).not.toHaveAttribute('data-hidden'));
    // Hidden, it still takes the focus and shows again.
    window.scrollTo(0, 900);
    await waitFor(() => expect(bar).toHaveAttribute('data-hidden'));
    canvas.getByRole('button', { name: 'Search' }).focus();
    await waitFor(() => expect(bar).not.toHaveAttribute('data-hidden'));

    // A button entry opens its sheet and is marked while it shows.
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await userEvent.click(menu);
    const sheet = await within(document.body).findByRole('dialog', { name: 'Menu' });
    // The sheet slides in (motion): wait until its content shows.
    await waitFor(() => expect(within(sheet).getByRole('link', { name: 'Components' })).toBeVisible());
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    window.scrollTo(0, 0);
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  args: { layout: 'mobile' },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await userEvent.click(menu);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).getAllByRole('link').length).toBeGreaterThan(0);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    // React Aria returns the focus one frame after the overlay is gone: wait for it.
    await waitFor(() => expect(menu).toHaveFocus());
  },
};
