'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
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

/** Updates waiting for the View Transition that has started but not yet changed the DOM. */
let pendingUpdates: (() => void)[] | null = null;

/**
 * Changes run in a View Transition where supported. Changes in the same task (close the oldest, add the new one)
 * share one transition: a second one would skip the first, and its rejected `ready` would escape as an AbortError.
 */
function wrapUpdate(fn: () => void) {
  if (typeof document === 'undefined' || !('startViewTransition' in document)) return fn();
  if (pendingUpdates) {
    pendingUpdates.push(fn);
    return;
  }
  const updates = [fn];
  pendingUpdates = updates;
  const transition = document.startViewTransition(() => {
    pendingUpdates = null;
    flushSync(() => updates.forEach((update) => update()));
  });
  // Skipped by another transition (a dialog, the page): the DOM still updates, only the animation is lost.
  transition.ready.catch(() => {});
}

/** Closing a key that is already gone (timer after Esc, a second press) changes nothing and starts no transition. */
class MedoToastQueue extends ToastQueue<ToastContent> {
  close(key: string) {
    if (this.visibleToasts.some((t) => t.key === key)) super.close(key);
  }
}

/** The app-wide queue: max 3 visible, newest first. */
const queue = new MedoToastQueue({ maxVisibleToasts: MAX_VISIBLE, wrapUpdate });

/**
 * Shows a toast: short, temporary feedback after an action.
 * Write the result, not the process (“Q3-Report.pdf deleted”), one line, max about 50 characters.
 * Returns the key for `toast.close(key)`. The same message is never shown twice at once.
 *
 * @param message One line that says what happened.
 * @param options An action, how long it stays and what runs when it closes.
 */
export function toast(message: string, { action, persistent = false, onClose }: ToastOptions = {}): string {
  const same = queue.visibleToasts.find((t) => t.content.message === message);
  if (same) return same.key;
  // Max 3 – the oldest leaves first (React Aria would hold it back and show it again later).
  const visible = queue.visibleToasts;
  if (visible.length >= MAX_VISIBLE) queue.close(visible[visible.length - 1].key);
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

export interface ToastRegionProps {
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
      {({ toast: t }) => (
        <AriaToast
          toast={t}
          className="medo-toast"
          style={{ viewTransitionName: t.key }}
          ref={(el) => closeOnEscape(el, t.key)}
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
          <Button slot="close" aria-label={closeLabel ?? m.common.close} className="medo-toast__button medo-toast__close">
            <X aria-hidden="true" />
          </Button>
        </AriaToast>
      )}
    </AriaToastRegion>
  );
}
