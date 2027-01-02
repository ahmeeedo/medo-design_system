'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
} from 'react-aria-components';
import { X } from 'lucide-react';
import { useMessages } from '../i18n/I18n';
import type { RootProps } from '../utils/rootProps';

/*
 * React Aria's Toast is still marked UNSTABLE. Only this file imports it, so an API change
 * in React Aria stays here – apps use `ToastRegion` and `toast()`.
 * Before accepting a React Aria update: read its release notes for Toast, run the Toast interaction tests.
 * The weekly CI run (consumer test) builds with the newest React Aria and fails if these exports change.
 */

export interface ToastAction {
  /** “Undo”, “View” or “Retry”. It must also be reachable elsewhere in the app. */
  label: string;
  onAction: () => void;
}

export interface ToastOptions {
  /** Max one action. Pressing it runs the action and closes the toast. */
  action?: ToastAction;
  /** Errors (“Could not save”): stays until closed. Otherwise 5 s, with an action 8 s. */
  persistent?: boolean;
  /** Called when the toast closes (timeout, close button, Esc or action). */
  onClose?: () => void;
}

interface ToastContent {
  message: string;
  action?: ToastAction;
}

/** Timing: message only 5 s, with action 8 s, errors without timeout. */
const TIMEOUT = 5000;
const TIMEOUT_ACTION = 8000;
const MAX_VISIBLE = 3;

/** Closing a key that is already gone (timer after Esc, a second press) changes nothing. */
class MedoToastQueue extends ToastQueue<ToastContent> {
  close(key: string) {
    if (this.visibleToasts.some((t) => t.key === key)) super.close(key);
  }
}

/** The app-wide queue: max 3 visible, newest first. */
const queue = new MedoToastQueue({ maxVisibleToasts: MAX_VISIBLE });

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Motion of one toast: it glides to its new place when others come or go, and a copy of it fades out when it leaves.
 * Only the toasts move. No View Transition: while one runs, the browser shows a picture of the page, and every click
 * goes nowhere, also one on “Undo”. The way in is a CSS animation (toast.css).
 */
function useToastMotion() {
  const ref = useRef<HTMLDivElement>(null);
  const place = useRef<number | null>(null);

  // After every change of the region: from the place it had (or the point of a running glide) to the new one.
  useLayoutEffect(() => {
    const el = ref.current;
    const region = el?.parentElement?.closest<HTMLElement>('.medo-toast-region');
    if (!el || !region) return;
    const moved = parseFloat(getComputedStyle(el).translate.split(' ')[1]) || 0;
    // From the layout: the box on screen is still small and lower while the toast comes in, and every render, such as a
    // hover on its button, would look like a move.
    const now = region.offsetHeight - el.offsetTop - el.offsetHeight;
    const from = place.current === null ? 0 : now - place.current + moved;
    place.current = now;
    if (Math.abs(from) < 1 || from === moved || reducedMotion()) return;
    const token = getComputedStyle(document.documentElement);
    el.animate(
      { translate: [`0 ${from}px`, '0 0'] },
      {
        duration: parseFloat(token.getPropertyValue('--medo-motion-spring-smooth-duration')) * 1000 || 0,
        easing: token.getPropertyValue('--medo-motion-spring-smooth').trim() || 'ease-out',
      },
    );
  });

  // React removes the element at once, so a copy without function leaves in its place.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return () => {
      if (!el.isConnected || document.hidden) return;
      const { top, left, width } = el.getBoundingClientRect();
      const copy = el.cloneNode(true) as HTMLElement;
      for (const node of [copy, ...copy.querySelectorAll('[id]')]) node.removeAttribute('id');
      copy.removeAttribute('role');
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copy.classList.add('medo-toast--leaving');
      Object.assign(copy.style, { top: `${top}px`, left: `${left}px`, width: `${width}px` });
      document.body.append(copy);
      const remove = () => copy.remove();
      copy.addEventListener('animationend', remove);
      // An animation that never ends (a hidden tab) must not leave the copy behind.
      setTimeout(remove, 1000);
    };
  }, []);

  return ref;
}

/**
 * Shows a toast: short, temporary feedback after an action.
 * Write the result, not the process (“Q3-Report.pdf deleted”), one line, max about 50 characters.
 * Returns the key for `toast.close(key)`. The same message without an action is never shown twice at once.
 *
 * @param message One line that says what happened.
 * @param options An action, how long it stays and what runs when it closes.
 */
export function toast(message: string, { action, persistent = false, onClose }: ToastOptions = {}): string {
  const visible = queue.visibleToasts;
  // With an action they are two results: each “Undo” belongs to its own deletion.
  const same = visible.find((t) => t.content.message === message && !t.content.action && !action);
  if (same) return same.key;
  // Max 3 – the oldest leaves first (React Aria would hold it back and show it again later). An error stays until
  // people close it, so it only makes room when all three are errors.
  if (visible.length >= MAX_VISIBLE) queue.close(([...visible].reverse().find((t) => t.timeout) ?? visible[visible.length - 1]).key);
  return queue.add({ message, action }, { timeout: persistent ? undefined : action ? TIMEOUT_ACTION : TIMEOUT, onClose });
}

/** Closes a toast by its key. */
toast.close = (key: string) => queue.close(key);
/** Closes all toasts (e.g. on sign-out). */
toast.clear = () => queue.clear();

let regionMounted = false;
/** Whether the app shows toasts at all. Internal: Form falls back to an Alert without a ToastRegion. */
export const hasToastRegion = () => regionMounted;

/** Esc closes the focused toast (React Aria's Toast has no key handling of its own). React 19 ref cleanup removes the listener. */
function closeOnEscape(el: HTMLElement | null, key: string) {
  if (!el) return;
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    queue.close(key);
  };
  el.addEventListener('keydown', onKeyDown);
  return () => el.removeEventListener('keydown', onKeyDown);
}

export interface ToastRegionProps extends RootProps<HTMLDivElement> {
  /** Accessible name of the landmark. Default: “Notifications” (localized by React Aria). */
  'aria-label'?: string;
  /** Accessible name of the close buttons. Default: “Close” (localized by React Aria). */
  closeLabel?: string;
}

/**
 * The place where toasts appear – render it once at the root of the app.
 * A landmark: F6 moves focus into it, new toasts are announced. Desktop bottom right,
 * mobile full width. Above a bottom navigation: set `--medo-toast-offset` to its height, on `:root` or on `.medo-toast-region`.
 * Hover, focus and a hidden window pause the timers (WCAG 2.2.1).
 */
export function ToastRegion({ closeLabel, ...props }: ToastRegionProps) {
  const m = useMessages();
  // One region per page: a second one (e.g. several Storybook stories) stays empty instead of duplicating toasts.
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (regionMounted) return;
    regionMounted = true;
    setActive(true);
    // Do not lose messages in a background tab.
    const onVisibility = () => (document.hidden ? queue.pauseAll() : queue.resumeAll());
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      regionMounted = false;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  if (!active) return null;

  return (
    <AriaToastRegion {...props} queue={queue} className="medo-toast-region">
      {({ toast: t }) => <ToastItem toast={t} closeLabel={closeLabel ?? m.common.close} />}
    </AriaToastRegion>
  );
}

/** One toast: message, one action, close. */
function ToastItem({ toast: t, closeLabel }: { toast: (typeof queue.visibleToasts)[number]; closeLabel: string }) {
  const motion = useToastMotion();
  return (
    <AriaToast
      toast={t}
      className="medo-toast"
      ref={(el) => {
        motion.current = el;
        return closeOnEscape(el, t.key);
      }}
    >
      <AriaToastContent className="medo-toast__content">
        <Text slot="title" className="medo-toast__message">
          {t.content.message}
        </Text>
      </AriaToastContent>
      {t.content.action && (
        <Button
          className="medo-toast__button medo-toast__action"
          onPress={() => {
            t.content.action?.onAction();
            queue.close(t.key);
          }}
        >
          {t.content.action.label}
        </Button>
      )}
      <Button slot="close" aria-label={closeLabel} className="medo-toast__button medo-toast__close">
        <X aria-hidden="true" />
      </Button>
    </AriaToast>
  );
}
