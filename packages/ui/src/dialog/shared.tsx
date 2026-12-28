'use client';

/**
 * What Dialog, Alert dialog, Drawer and Popover share: the open state, the main action button and the initial focus.
 * Internal, not exported from the package. Its own module, so Popover (in many app shells) loads neither Dialog nor
 * AlertDialog – bundlers drop unused exports per module, so one Dialog anywhere in an app would otherwise put it into
 * every page with a Popover.
 */
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { DialogContext, OverlayTriggerStateContext, Provider } from 'react-aria-components';
import { Button, type ButtonSize } from '../button/Button';
import { useMessages } from '../i18n/I18n';
import type { ToastOptions } from '../toast/Toast';
import { FieldErrors } from '../form/Form';
import { ActionRunContext, isNavigation, useFormPending, type ActionRun } from '../form/pending';

export { ActionRunContext };

export interface DialogAction {
  /** Verb that says what happens (“Send invite”, “Delete”). Never “OK”, “Yes” or “Confirm”. */
  label: string;
  /**
   * Runs on press, then the dialog closes. Return a promise to show the pending state until it resolves; when it
   * rejects, the dialog stays open (show the error inside the dialog). The dialog can be closed while the promise
   * runs (Esc, Cancel, the X). It never asks “Discard changes?” then: the saving goes on and `backgroundToast`
   * reports the result. A result that arrives late never closes a dialog that was opened again in the meantime.
   * Reject with `FieldErrors` when the server finds a problem in the input. Open, the messages show at the fields;
   * closed, the error Toast offers “Open again” instead of Retry, and the dialog opens with the messages at the
   * fields. For that the app must keep the values (controlled fields), because the dialog content is new on every
   * opening.
   */
  onAction?: () => void | Promise<unknown>;
  /**
   * Shown as a Toast when the promise settles after the dialog was closed. Name the object, for example `{ success:
   * 'Invite sent to anna@example.com', error: 'Invite to anna@example.com not sent' }`. The error toast stays until
   * closed and offers Retry, which runs `onAction` again. Needs a ToastRegion in the app. While something saves in
   * the background, the app can warn before the page is left (a `beforeunload` listener while its requests run),
   * because the dialog does not know the app's other requests.
   */
  backgroundToast?: { success: string; error: string };
  /**
   * Dialog only: the dialog cannot be closed while the action runs (Cancel and × are disabled, Esc and the scrim do
   * nothing). For actions whose result people must see before they go on: a payment, a deletion of many records.
   */
  blocking?: boolean;
  /**
   * Id of a form in the dialog: the button submits it and is pending while the Form's `onSave` runs. The form calls
   * `close`. When people close the dialog earlier, the saving goes on: a failure shows a Toast with Retry (the same
   * input is sent again), a message of the server a Toast that opens the dialog again.
   */
  form?: string;
  /** Dialog only: danger for a destructive main action. */
  variant?: 'primary' | 'danger';
  /** Cannot be pressed. Prefer to say what is missing at the field when the form is sent. */
  isDisabled?: boolean;
  /** Controlled pending state. A submitted Form with `onSave` needs none: the button follows it. */
  isPending?: boolean;
}

export interface OpenProps {
  /** Controlled open state. Inside a DialogTrigger the trigger controls it. */
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

/** Open state from props, else from the surrounding DialogTrigger. */
export function useOpenState({ isOpen, onOpenChange }: OpenProps) {
  const trigger = useContext(OverlayTriggerStateContext);
  const open = isOpen ?? trigger?.isOpen ?? false;
  const setOpen = (next: boolean) => {
    onOpenChange?.(next);
    if (isOpen === undefined) trigger?.setOpen(next);
  };
  return [open, setOpen] as const;
}

/** Provides the ActionRun of a dialog; returns its value, whether its action is saving and the number of the opening. */
export function useActionRun(open: boolean, { reopen, backgroundToast }: Pick<ActionRun, 'reopen' | 'backgroundToast'> = {}) {
  const [saving, setSaving] = useState(false);
  const [state, setState] = useState({ open, count: 1 });
  // Counted while rendering, so the content of a new opening gets its own number from its first render on.
  if (state.open !== open) setState({ open, count: state.count + (open ? 1 : 0) });
  const opening = useRef(-1);
  useEffect(() => {
    opening.current = open ? state.count : -1;
  }, [open, state.count]);
  const run = useRef<ActionRun>({ setSaving, opening }).current;
  run.reopen = reopen;
  run.backgroundToast = backgroundToast;
  return { run, saving, count: state.count };
}

/** A `close` that belongs to one opening: a save that ends late does not close a dialog that was opened again. */
export function closeOnly(run: ActionRun, count: number, close: () => void) {
  return () => {
    if (run.opening.current === count) close();
  };
}

interface BackgroundLabels {
  retry: string;
  reopen: string;
}

/**
 * The toast queue, loaded with the first background result: most dialogs never report one, so a page with a dialog
 * does not load the Toast module (and React Aria's toast state) until then. It is the same module the app's
 * ToastRegion uses, so the toast lands in that region.
 */
const toast = (message: string, options?: ToastOptions) => void import('../toast/Toast').then((m) => m.toast(message, options));

/**
 * Reports a result that arrives after the dialog was closed as a Toast. A failure offers Retry (runs `onAction`
 * again, reported the same way); a FieldErrors failure offers “Open again” – retrying the same input would only fail
 * again.
 */
function settleInBackground(promise: Promise<unknown>, action: DialogAction, labels: BackgroundLabels, reopen?: (errors: FieldErrors) => void) {
  const messages = action.backgroundToast;
  promise.then(
    () => messages && toast(messages.success),
    (error: unknown) => {
      if (!messages) return;
      const onAction = action.onAction;
      const fix = error instanceof FieldErrors && reopen ? { label: labels.reopen, onAction: () => reopen(error) } : undefined;
      const retry = onAction && {
        label: labels.retry,
        onAction: () => {
          const again = onAction();
          if (again instanceof Promise) settleInBackground(again, action, labels, reopen);
          else toast(messages.success);
        },
      };
      toast(messages.error, { persistent: true, action: fix ?? retry });
    },
  );
}

/**
 * Main action button: runs the action and closes; a promise shows the pending state. Contract for a promise:
 * - resolves while open → the dialog closes;
 * - rejects while open → the dialog stays open, the app shows the error inside (no unhandled rejection);
 * - the dialog was closed meanwhile → nothing closes (also not a dialog opened again), `backgroundToast` reports;
 * - a second press while pending → ignored (React Aria Button with isPending).
 */
export function ActionButton({ action, close, size, variant }: { action: DialogAction; close: () => void; size: ButtonSize; variant: 'primary' | 'danger' }) {
  const m = useMessages();
  const [pending, setPending] = useState(false);
  const context = useContext(ActionRunContext);
  // A submitted Form counts as saving too, so closing meanwhile does not ask “Discard changes?”.
  const formPending = useFormPending(action.form);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    context?.setSaving(pending || formPending);
  }, [pending, formPending, context]);

  const run = async () => {
    const result = action.onAction?.();
    if (!(result instanceof Promise)) return close();
    const opening = context?.opening.current;
    // Still the same opening of the dialog (without a dialog around it: still on screen)?
    const stillOpen = () => (context ? context.opening.current === opening : mounted.current);
    setPending(true);
    // “Retry” is the same word as on a failed upload.
    const labels = { retry: m.upload.retryShort, reopen: m.dialog.reopen };
    try {
      await result;
      if (stillOpen()) close();
      else settleInBackground(Promise.resolve(), action, labels);
    } catch (error) {
      if (isNavigation(error)) {
        if (stillOpen()) close();
        throw error;
      }
      // Open: FieldErrors go to the fields, anything else the app shows in the dialog. Closed: the error Toast
      // reports it and offers Retry – or “Open again” for FieldErrors.
      if (stillOpen()) {
        if (error instanceof FieldErrors) context?.reopen?.(error);
      } else settleInBackground(Promise.reject(error), action, labels, context?.reopen);
    } finally {
      if (mounted.current) setPending(false);
    }
  };
  return (
    <Button
      variant={action.variant ?? variant}
      size={size}
      type={action.form ? 'submit' : 'button'}
      form={action.form}
      isDisabled={action.isDisabled}
      isPending={action.isPending || pending || formPending}
      onPress={action.form ? undefined : run}
    >
      {action.label}
    </Button>
  );
}

/** A nested modal must not inherit the outer dialog's trigger, ids or state. */
export function Nested({ children }: { children: ReactNode }) {
  return (
    <Provider
      values={[
        [DialogContext, null],
        [OverlayTriggerStateContext, null],
      ]}
    >
      {children}
    </Provider>
  );
}

/** Focus starts in the first field, else on the first button. */
const FIELDS = 'input, textarea, select, [role="combobox"], button[aria-haspopup="listbox"]';
export function useInitialFocus(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const usable = (el: HTMLElement) => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"], [inert]') && !el.matches(':disabled');
    const field = [...root.querySelectorAll<HTMLElement>(FIELDS)].find(usable);
    (field ?? [...root.querySelectorAll<HTMLElement>('button')].find(usable))?.focus();
  }, [ref]);
}
