import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { FooterGroup, FooterLink, SiteFooter } from './SiteFooter';
import { Option } from '../listbox/ListBox';
import { Select } from '../select/Select';
import { ThemeSwitch } from '../theme-switch/ThemeSwitch';
import { interactionTest, resizeViewport } from '../story-helpers';

const mark: React.CSSProperties = {
  display: 'inline-grid',
  inlineSize: 'var(--medo-size-control-sm)',
  blockSize: 'var(--medo-size-control-sm)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-action-primary)',
};

function Logo() {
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
      <span aria-hidden="true">med.o</span>
    </a>
  );
}

const legal = (
  <>
    <FooterLink href="#imprint">Imprint</FooterLink>
    <FooterLink href="#privacy">Privacy</FooterLink>
    <FooterLink href="#accessibility">Accessibility</FooterLink>
  </>
);

const groups = (
  <>
    <FooterGroup title="Product">
      <FooterLink href="#features">Features</FooterLink>
      <FooterLink href="#pricing">Pricing</FooterLink>
      <FooterLink href="#changelog">Changelog</FooterLink>
      <FooterLink href="#status">Status</FooterLink>
    </FooterGroup>
    <FooterGroup title="Company">
      <FooterLink href="#about">About us</FooterLink>
      <FooterLink href="#careers">Careers</FooterLink>
      <FooterLink href="#press">Press</FooterLink>
      <FooterLink href="#contact">Contact</FooterLink>
    </FooterGroup>
    <FooterGroup title="Help">
      <FooterLink href="#docs">Docs</FooterLink>
      <FooterLink href="#guides">Guides</FooterLink>
      <FooterLink href="#support">Support</FooterLink>
      <FooterLink href="#community">Community</FooterLink>
    </FooterGroup>
  </>
);

const mainLinks = (
  <>
    <FooterLink href="#features">Features</FooterLink>
    <FooterLink href="#pricing">Pricing</FooterLink>
    <FooterLink href="#docs">Docs</FooterLink>
    <FooterLink href="#contact">Contact</FooterLink>
  </>
);

/** The stories keep the choice of the theme themselves, so a press does not change the page around them. */
const theme = <ThemeSwitch value="system" />;

const language = (
  <div style={{ inlineSize: 'var(--medo-size-width-2xs)' }}>
    <Select aria-label="Language" defaultValue="en">
      <Option id="en">English</Option>
      <Option id="de">Deutsch</Option>
    </Select>
  </div>
);

/** A page has one footer. A story that shows several turns the two rules of the automatic check off that say so. */
const severalFooters = {
  a11y: {
    config: {
      rules: [
        { id: 'landmark-no-duplicate-contentinfo', enabled: false },
        { id: 'landmark-unique', enabled: false },
      ],
    },
  },
};

/** The page above the footer, as a hint of where it stands. */
const page: React.CSSProperties = { minBlockSize: 'var(--medo-space-24)', padding: 'var(--medo-space-6)', font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' };

const meta = {
  title: 'Components/Navigation/Site Footer',
  component: SiteFooter,
  tags: ['autodocs', 'status:beta'],
  args: { copyright: '© 2026 med.o', logo: null, legal: null, actions: null, links: null, children: null },
  argTypes: {
    copyright: { control: 'text' },
    description: { control: 'text' },
    contentSize: { control: 'select', options: [undefined, 'md', 'lg', 'xl'] },
    logo: { control: false },
    children: { control: false },
    links: { control: false },
    legal: { control: false },
    actions: { control: false },
    'aria-label': { control: false },
  },
  parameters: {
    layout: 'fullscreen',
    medo: {
      figma: '829:376',
      subtitle: 'The end of every page of a website.',
      usage: {
        when: ['On every page of a website, below the content: for the copyright, the legal links, and the navigation once more.'],
        whenNot: ['In an app behind a login: its navigation is always in view, and legal links stand in the settings or the account menu.', 'For actions that belong to the content of a page.'],
        do: [
          'Use the same footer on every page.',
          'Keep the copyright and the legal links in every size.',
          'Choose the size by the site: one line for a small site, the logo and a row of links for a few pages, groups for a site with many.',
          'Name groups by what they hold, and keep each to seven links or fewer.',
          'Put the Theme Switch and the choice of the language at the end of the last line.',
        ],
        dont: ['Put a link into the footer alone when people need it to use the site.', 'Repeat the whole sitemap. A footer shows the way to the main places.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Large”, then jump to the next landmark.', '“Footer, navigation”.'],
            ['Go on by headings.', '“Product, heading level 2”, then its list with four links.'],
            ['Jump to the next landmark.', '“Legal, navigation”, a list with three links.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves through the links in the order they are read.'],
          ['Enter / Space', 'On a phone: opens or closes a group.'],
        ],
        notes: [
          'The footer is a `footer` element. At the end of the page, outside of `main`, it is the content information landmark.',
          'The links are a navigation named “Footer”, the legal links one named “Legal”, so both can be told apart in the list of landmarks.',
          'Every group has a heading of level 2 and a list. On a phone the heading holds a button that says whether its group is open.',
          'The footer has the color of the page and a line on top, so its text keeps the contrast of the page.',
          'On a phone every link of a group is a row of 48 px, the link of the logo is as high, and the first group is open.',
        ],
      },
      styling: {
        classes: [
          ['medo-site-footer', 'The footer.'],
          ['medo-site-footer--sm, --md, --lg', 'The size, set by what the footer holds.'],
          ['medo-site-footer--content-md, --content-lg, --content-xl', 'Lines the footer up with a Container of that size.'],
          ['medo-site-footer__main', 'Brand and links, above the last line.'],
          ['medo-site-footer__brand, medo-site-footer__description', 'The logo and the sentence below it.'],
          ['medo-site-footer__nav, medo-site-footer__group, medo-site-footer__title', 'The links, a group of them and its name.'],
          ['medo-site-footer__toggle', 'The name of a group as a button, on a phone.'],
          ['medo-site-footer__last', 'The last line.'],
          ['medo-site-footer__copyright, medo-site-footer__legal, medo-site-footer__actions', 'The parts of the last line.'],
        ],
        states: ['data-open (a group on a phone)', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'A Site Footer ends every page of a website. What you pass decides its size: the copyright and the legal links alone make one line; a logo and `links` add a row above it; `FooterGroup`s as children repeat the navigation in groups, with a sentence about the product. On a phone everything stands in one column and the groups open and close. Styles: `medo-site-footer`.',
      },
    },
  },
  render: (args) => (
    <SiteFooter {...args} logo={<Logo />} description="Software for practices that want their paperwork done." legal={legal} actions={theme}>
      {groups}
    </SiteFooter>
  ),
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Small: Story = {
  parameters: { docs: { description: { story: 'One line: the copyright and the legal links. For a small site, a sign-in page or a checkout.' } } },
  render: () => <SiteFooter copyright="© 2026 med.o" legal={legal} />,
};

export const Medium: Story = {
  parameters: { docs: { description: { story: 'The logo and the main links in one row above the last line.' } } },
  render: () => <SiteFooter logo={<Logo />} links={mainLinks} copyright="© 2026 med.o" legal={legal} />,
};

export const Large: Story = {
  parameters: { docs: { description: { story: 'The navigation once more, in groups, with a sentence about the product. On a phone the groups open and close.' } } },
  render: () => (
    <SiteFooter logo={<Logo />} description="Software for practices that want their paperwork done." copyright="© 2026 med.o" legal={legal}>
      {groups}
    </SiteFooter>
  ),
};

export const LastLine: Story = {
  name: 'The last line',
  parameters: {
    ...severalFooters,
    docs: { description: { story: 'The copyright and the legal links are always there. The Theme Switch and the choice of the language have their place at its end.' } },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <SiteFooter copyright="© 2026 med.o" legal={legal} actions={theme} />
      <SiteFooter
        copyright="© 2026 med.o"
        legal={legal}
        actions={
          <>
            {language}
            {theme}
          </>
        }
      />
    </div>
  ),
};

export const WithContainer: Story = {
  name: 'In line with the content',
  parameters: {
    docs: { description: { story: '`contentSize` lines the footer up with a Container of the same size, for pages with centered content. The line on top still runs from edge to edge.' } },
  },
  render: () => (
    <div>
      <div className="medo-container medo-container--md" style={page}>
        The content of the page, in a Container of the size md.
      </div>
      <SiteFooter contentSize="md" logo={<Logo />} links={mainLinks} copyright="© 2026 med.o" legal={legal} actions={theme} />
    </div>
  ),
};

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  parameters: severalFooters,
  render: () => (
    <div>
      <div data-testid="large">
        <SiteFooter logo={<Logo />} description="Software for practices that want their paperwork done." copyright="© 2026 med.o" legal={legal} actions={theme}>
          {groups}
        </SiteFooter>
      </div>
      <div data-testid="medium">
        <SiteFooter logo={<Logo />} links={mainLinks} copyright="© 2026 med.o" legal={legal} />
      </div>
      <div data-testid="small">
        <SiteFooter copyright="© 2026 med.o" legal={legal} />
      </div>
      <div data-testid="links-alone">
        <SiteFooter links={mainLinks} copyright="© 2026 med.o" />
      </div>
      <div data-testid="logo-alone">
        <SiteFooter logo={<Logo />} copyright="© 2026 med.o" />
      </div>
      <div data-testid="content">
        <SiteFooter contentSize="md" copyright="© 2026 med.o" legal={legal} />
      </div>
      <I18nProvider locale="de-DE">
        <div data-testid="german">
          <SiteFooter logo={<Logo />} links={mainLinks} copyright="© 2026 med.o" legal={legal} />
        </div>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const part = (id: string) => within(canvas.getByTestId(id));
    const footer = (id: string) => canvas.getByTestId(id).querySelector('footer')!;

    await step('what the footer holds decides its size', async () => {
      await expect(footer('large')).toHaveClass('medo-site-footer--lg');
      await expect(footer('medium')).toHaveClass('medo-site-footer--md');
      await expect(footer('small')).toHaveClass('medo-site-footer--sm');
      await expect(footer('small').querySelector('.medo-site-footer__main')).toBeNull();
      // The links or the logo alone make the medium footer too. A footer with a logo alone has no empty navigation.
      await expect(footer('links-alone')).toHaveClass('medo-site-footer--md');
      await expect(footer('logo-alone')).toHaveClass('medo-site-footer--md');
      await expect(part('logo-alone').queryByRole('navigation')).toBeNull();
    });

    await step('large: a navigation named Footer with three groups, each a heading and a list; the legal links are a navigation of their own', async () => {
      const nav = part('large').getByRole('navigation', { name: 'Footer' });
      await expect(
        within(nav)
          .getAllByRole('heading', { level: 2 })
          .map((heading) => heading.textContent),
      ).toEqual(['Product', 'Company', 'Help']);
      await expect(within(nav).getAllByRole('list')).toHaveLength(3);
      await expect(within(nav).getAllByRole('link')).toHaveLength(12);
      // At this width a group has no button: its name is a plain heading.
      await expect(within(nav).queryByRole('button')).toBeNull();
      const legalNav = part('large').getByRole('navigation', { name: 'Legal' });
      await expect(
        within(legalNav)
          .getAllByRole('link')
          .map((link) => link.textContent),
      ).toEqual(['Imprint', 'Privacy', 'Accessibility']);
      await expect(part('large').getByText('© 2026 med.o')).toBeVisible();
    });

    await step('large: brand first, then the groups side by side; the last line has a line on top and the copyright at its start', async () => {
      const root = footer('large');
      const brand = root.querySelector('.medo-site-footer__brand')!.getBoundingClientRect();
      const [first, second] = [...root.querySelectorAll('.medo-site-footer__group')].map((group) => group.getBoundingClientRect());
      await expect(first.left).toBeGreaterThan(brand.right);
      await expect(second.left).toBeGreaterThan(first.right);
      await expect(Math.abs(second.top - first.top)).toBeLessThan(1);
      const last = root.querySelector('.medo-site-footer__last')!;
      await expect(parseFloat(getComputedStyle(last).borderBlockStartWidth)).toBe(1);
      await expect(parseFloat(getComputedStyle(root).borderBlockStartWidth)).toBe(1);
      const copyright = root.querySelector('.medo-site-footer__copyright')!.getBoundingClientRect();
      const end = root.querySelector('.medo-site-footer__end')!.getBoundingClientRect();
      await expect(copyright.left).toBeLessThan(end.left);
      await expect(Math.abs(end.right - (last.getBoundingClientRect().right - parseFloat(getComputedStyle(last).paddingInlineEnd)))).toBeLessThan(1);
    });

    await step('medium: the logo and the links in one row', async () => {
      const root = footer('medium');
      const links = within(part('medium').getByRole('navigation', { name: 'Footer' })).getAllByRole('link');
      await expect(links).toHaveLength(4);
      // The links are one list, so a screen reader says how many there are.
      await expect(within(within(part('medium').getByRole('navigation', { name: 'Footer' })).getByRole('list')).getAllByRole('listitem')).toHaveLength(4);
      const tops = links.map((link) => Math.round(link.getBoundingClientRect().top));
      await expect(new Set(tops).size).toBe(1);
      await expect(links[0].getBoundingClientRect().left).toBeGreaterThan(root.querySelector('.medo-site-footer__brand')!.getBoundingClientRect().right);
      await expect(within(root).queryByRole('heading')).toBeNull();
    });

    await step('one line: the last line has no second line on top', async () => {
      const last = footer('small').querySelector('.medo-site-footer__last')!;
      await expect(parseFloat(getComputedStyle(last).borderBlockStartWidth)).toBe(0);
    });

    await step('contentSize lines the footer up with a Container', async () => {
      const root = footer('content');
      const last = root.querySelector('.medo-site-footer__last')!;
      const expected = Math.max((root.clientWidth - 768) / 2, 0);
      if (expected > 32) await expect(Math.abs(parseFloat(getComputedStyle(last).paddingInlineStart) - expected)).toBeLessThan(1);
      await expect(root.getBoundingClientRect().width).toBe(footer('small').getBoundingClientRect().width);
    });

    await step('German: the names of the two navigations', async () => {
      await expect(part('german').getByRole('navigation', { name: 'Fußzeile' })).toBeInTheDocument();
      await expect(part('german').getByRole('navigation', { name: 'Rechtliches' })).toBeInTheDocument();
    });

    await step('on a phone: one column, groups that open and close, the first one open, links as rows of 48 px', async () => {
      try {
        if (!(await resizeViewport(390))) return;
        const nav = part('large').getByRole('navigation', { name: 'Footer' });
        const buttons = within(nav).getAllByRole('button');
        await expect(buttons.map((button) => button.textContent)).toEqual(['Product', 'Company', 'Help']);
        await expect(buttons.map((button) => button.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false']);
        // One heading per group in each layout.
        await expect(within(nav).getAllByRole('heading', { level: 2 })).toHaveLength(3);
        await expect(within(nav).getAllByRole('link')).toHaveLength(4);
        await expect(buttons[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
        const row = within(nav).getAllByRole('link')[0];
        await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
        // The logo is a link too: it is as high as a row, whatever the site puts into it.
        await expect(part('large').getByRole('link', { name: 'med.o home' }).getBoundingClientRect().height).toBeGreaterThanOrEqual(48);

        await userEvent.click(buttons[1]);
        await waitFor(() => expect(buttons[1]).toHaveAttribute('aria-expanded', 'true'));
        await expect(within(nav).getAllByRole('link')).toHaveLength(8);
        await expect(document.getElementById(buttons[1].getAttribute('aria-controls')!)).toBeVisible();
        await userEvent.click(buttons[0]);
        await waitFor(() => expect(buttons[0]).toHaveAttribute('aria-expanded', 'false'));
        await expect(
          within(nav)
            .getAllByRole('link')
            .map((link) => link.textContent),
        ).toEqual(['About us', 'Careers', 'Press', 'Contact']);

        // The last line stands in one column: legal links, the switch, the copyright.
        const root = footer('large');
        const top = (selector: string) => root.querySelector(selector)!.getBoundingClientRect().top;
        await expect(top('.medo-site-footer__legal')).toBeLessThan(top('.medo-site-footer__actions'));
        await expect(top('.medo-site-footer__actions')).toBeLessThan(top('.medo-site-footer__copyright'));
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
        await resizeViewport(320);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        await resizeViewport(1200);
      }
    });
  },
};
