'use client';

import { Children, Fragment, createContext, isValidElement, useContext, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { ChevronDown } from 'lucide-react';
import { Link, type LinkProps } from '../link/Link';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

/** The children as a flat list: what stands in a fragment counts as if it stood there itself. A fragment keeps its type on the way from a Server Component. */
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) => (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child]));
}

/** Whether a group is the first one of its footer: that one is open on a phone. */
const FirstGroupContext = createContext(false);

export interface FooterLinkProps extends Omit<LinkProps, 'variant' | 'size' | 'arrow'> {
  /** The text says where the link leads (“Privacy”). */
  children: ReactNode;
}

/** One link of a Site Footer: a standalone Link in the size the footer needs. */
export function FooterLink(props: FooterLinkProps) {
  return (
    <li className="medo-site-footer__item">
      <Link {...props} variant="standalone" size="sm" />
    </li>
  );
}

export interface FooterGroupProps extends RootProps<HTMLDivElement> {
  /** The name of the group, such as “Product”. */
  title: string;
  /** The FooterLinks of the group. */
  children: ReactNode;
  /** On a phone: open at the start. Default: the first group of the footer. */
  defaultOpen?: boolean;
}

/**
 * A group of links in a large Site Footer, with its name above it. On a phone the name is a button that opens and
 * closes the group, so the page does not end in a long list.
 */
export function FooterGroup({ title, children, defaultOpen, ...props }: FooterGroupProps) {
  const isFirst = useContext(FirstGroupContext);
  const [isOpen, setIsOpen] = useState(defaultOpen ?? isFirst);
  const id = useId();
  return (
    <div {...props} className="medo-site-footer__group" data-open={isOpen || undefined}>
      {/* Two headings, one per layout: CSS shows one of them, so each layout has the right one for assistive technology. */}
      <h2 className="medo-site-footer__title">{title}</h2>
      <h2 className="medo-site-footer__toggle">
        <AriaButton className="medo-site-footer__toggle-button" aria-expanded={isOpen} aria-controls={id} onPress={() => setIsOpen((before) => !before)}>
          {title}
          <ChevronDown className="medo-site-footer__chevron" aria-hidden="true" />
        </AriaButton>
      </h2>
      <ul id={id} className="medo-site-footer__list">
        {children}
      </ul>
    </div>
  );
}

export interface SiteFooterProps extends RootProps<HTMLElement> {
  /** The logo as a link to the start page, with a name (“med.o home”). A footer of one line has none. */
  logo?: ReactNode;
  /** One sentence about the product or the company, below the logo of a large footer. */
  description?: ReactNode;
  /** `FooterGroup`s: the navigation once more, in groups. They make the large footer. */
  children?: ReactNode;
  /** `FooterLink`s: the main links in one row. With the logo they make the medium footer. Leave them out when the footer has groups. */
  links?: ReactNode;
  /** The copyright line, such as “© 2026 med.o”. */
  copyright: ReactNode;
  /** The legal links as `FooterLink`s: imprint, privacy, accessibility. */
  legal?: ReactNode;
  /** At the end of the last line: the Theme Switch, and the choice of the language. */
  actions?: ReactNode;
  /**
   * Lines the footer up with a Container of this size, for pages with centered content. Default: it runs from edge
   * to edge with the margin of the page.
   */
  contentSize?: 'md' | 'lg' | 'xl';
  /** Name of the navigation region of the links. Default: built-in text. */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Site Footer – the end of every page of a website. Small is one line with the copyright and the legal links, medium
 * adds the logo and the main links (`links`), large repeats the navigation in groups (the children). What you pass
 * decides which one it is.
 */
export function SiteFooter({ logo, description, children, links, copyright, legal, actions, contentSize, 'aria-label': ariaLabel, className, style, ...props }: SiteFooterProps) {
  const m = useMessages();
  // The slots decide the size, not the kind of the children: a child that comes from a Server Component cannot be told apart by its type.
  const groups = flatten(children);
  const size = groups.length > 0 ? 'lg' : links || logo ? 'md' : 'sm';
  return (
    <footer {...props} className={cx('medo-site-footer', `medo-site-footer--${size}`, contentSize && `medo-site-footer--content medo-site-footer--content-${contentSize}`, className)} style={style}>
      {size !== 'sm' && (
        <div className="medo-site-footer__main">
          {(logo || description) && (
            <div className="medo-site-footer__brand">
              {logo && <div className="medo-site-footer__logo">{logo}</div>}
              {description && <p className="medo-site-footer__description">{description}</p>}
            </div>
          )}
          {(groups.length > 0 || links) && (
            <nav className="medo-site-footer__nav" aria-label={ariaLabel ?? m.navigation.footer}>
              {groups.length > 0 ? (
                groups.map((group, index) => (
                  <FirstGroupContext.Provider key={index} value={index === 0}>
                    {group}
                  </FirstGroupContext.Provider>
                ))
              ) : (
                <ul className="medo-site-footer__list">{links}</ul>
              )}
            </nav>
          )}
        </div>
      )}
      <div className="medo-site-footer__last">
        <p className="medo-site-footer__copyright">{copyright}</p>
        {(legal || actions) && (
          <div className="medo-site-footer__end">
            {legal && (
              <nav className="medo-site-footer__legal" aria-label={m.navigation.legal}>
                <ul className="medo-site-footer__list">{legal}</ul>
              </nav>
            )}
            {actions && <div className="medo-site-footer__actions">{actions}</div>}
          </div>
        )}
      </div>
    </footer>
  );
}
