'use client';

import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel } from 'react-aria-components';
import { ChevronDown } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { observeSize } from '../utils/observeSize';
import { useMessages } from '../i18n/I18n';

/*
 * On this page – med.o Design System
 * Links to the sections of a long page, in a named <nav> region.
 *   rail        sticky next to the content (desktop), marks the current section with aria-current="location"
 *   disclosure  a button below the page header (mobile), closes after a jump
 */

export interface OnThisPageItem {
  /** Id of the target element on the page, usually the section heading. */
  id: string;
  /** Short section title, the same words as the heading. */
  label: string;
}

export interface OnThisPageProps extends RootProps<HTMLElement> {
  /** Sections in page order, 3 or more. With fewer, leave the component out. */
  items: OnThisPageItem[];
  /** rail: desktop, next to the content. disclosure: mobile, below the page header. */
  variant?: 'rail' | 'disclosure';
  /** Title and name of the navigation region. Default: built-in text (“On this page”). */
  label?: string;
  className?: string;
}

/**
 * Id of the last section whose target has passed the upper third of the viewport. At the end of the page it is the last
 * section: a short one can never get that far up.
 */
function useCurrentSection(ids: string[], enabled: boolean) {
  const [current, setCurrent] = useState<string | undefined>(ids[0]);
  /** The section of the last press. At the end of the page it stays marked, although a shorter way up is not possible. */
  const chosen = useRef<string | null>(null);
  const key = ids.join('\u0000');
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.max(96, window.innerHeight * 0.3);
      let next = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) next = id;
      }
      const { scrollTop, clientHeight, scrollHeight } = document.documentElement;
      // One pixel of tolerance, because the scroll position can be a fraction. A page that does not scroll has no end.
      if (scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1) {
        next = chosen.current ?? [...ids].reverse().find((id) => document.getElementById(id)) ?? next;
      }
      setCurrent(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Whoever scrolls on by hand has left the section of the last press.
    const forget = () => {
      chosen.current = null;
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', forget, { passive: true });
    window.addEventListener('touchmove', forget, { passive: true });
    window.addEventListener('keydown', forget);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', forget);
      window.removeEventListener('touchmove', forget);
      window.removeEventListener('keydown', forget);
    };
    // ids are compared by value through key, so a new array with the same ids does not restart the listener.
  }, [key, enabled]);
  const choose = (id: string) => {
    chosen.current = id;
    setCurrent(id);
  };
  return [current, choose] as const;
}

/** Scrolls to the target, moves focus there (for keyboard and screen reader users) and updates the address. */
function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
}

/**
 * On this page – links to the sections of a long page. Use the rail next to the content on wide screens and the
 * disclosure below the page header on small ones; render both and show one with CSS, or pick one by viewport.
 * Links are plain anchors (#id), so they work without JavaScript; with it, the jump is smooth and moves focus.
 */
export function OnThisPage({ items, variant = 'rail', label, className, ...props }: OnThisPageProps) {
  const m = useMessages();
  const title = label ?? m.onThisPage.label;
  const titleId = useId();
  const [current, setCurrent] = useCurrentSection(
    items.map((i) => i.id),
    variant === 'rail',
  );
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  // Rail: one bar for the whole list, placed on the current link, so it slides from section to section instead of
  // jumping. Measured in the browser; before that (and without JavaScript) the current link shows its own bar.
  useEffect(() => {
    const el = listRef.current;
    if (!el || variant !== 'rail') return;
    const place = () => {
      const link = el.querySelector<HTMLElement>('[data-current]');
      if (!link) return el.removeAttribute('data-bar');
      const top = link.getBoundingClientRect().top - el.getBoundingClientRect().top;
      el.style.setProperty('--_bar-y', `${top}px`);
      el.style.setProperty('--_bar-size', `${link.offsetHeight}px`);
      el.setAttribute('data-bar', '');
    };
    place();
    // A label that wraps after the fonts load, or a rail that changes its width, moves the links.
    return observeSize(el, place);
  }, [current, variant, items]);

  if (!items.length) return null;

  const list = (
    <ol ref={listRef} className="medo-on-this-page__list">
      {items.map((item) => {
        const isCurrent = variant === 'rail' && current === item.id;
        return (
          <li key={item.id}>
            <a
              className="medo-on-this-page__link"
              href={`#${item.id}`}
              aria-current={isCurrent ? 'location' : undefined}
              data-current={isCurrent || undefined}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                // Modified clicks (new tab, new window) keep the browser default.
                if (!document.getElementById(item.id) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setCurrent(item.id);
                if (variant === 'disclosure') {
                  // Close first, then scroll: the closed panel no longer shifts the target.
                  setOpen(false);
                  requestAnimationFrame(() => scrollToSection(item.id));
                } else scrollToSection(item.id);
              }}
            >
              {item.label}
            </a>
          </li>
        );
      })}
    </ol>
  );

  if (variant === 'disclosure') {
    return (
      <nav {...props} aria-label={title} className={cx('medo-on-this-page', 'medo-on-this-page--disclosure', className)}>
        <Disclosure isExpanded={open} onExpandedChange={setOpen} className="medo-on-this-page__disclosure">
          <AriaButton slot="trigger" className="medo-on-this-page__trigger">
            <span>{title}</span>
            <ChevronDown className="medo-on-this-page__chevron" aria-hidden="true" />
          </AriaButton>
          <DisclosurePanel className="medo-on-this-page__panel">{list}</DisclosurePanel>
        </Disclosure>
      </nav>
    );
  }

  return (
    <nav {...props} aria-labelledby={titleId} className={cx('medo-on-this-page', 'medo-on-this-page--rail', className)}>
      <p id={titleId} className="medo-on-this-page__title">
        {title}
      </p>
      {list}
    </nav>
  );
}
