'use client';

import { useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Form as AriaForm, FormValidationContext, type FormProps as AriaFormProps } from 'react-aria-components';
import { Alert } from '../alert/Alert';
import { cx } from '../utils/cx';
import { type RootProps, useMergedRef } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';
import { ActionRunContext, FormPendingContext, isNavigation, useReportPending } from './pending';

/**
 * Errors the server found in the input. Reject `onSave` (or a Dialog's `onAction`) with it.
 * `fields`: message per field name, shown at the field. `formError`: a problem of the whole form (no field), shown
 * above the fields. Everything else a promise rejects with counts as “could not save” (network, server down).
 *
 *   throw new FieldErrors({ email: 'This email address is already registered. Sign in instead.' });
 */
export class FieldErrors extends Error {
  readonly fields: Record<string, string | string[]>;
  readonly formError?: string;
  /**
   * @param fields Message per field `name`, shown at the field.
   * @param formError A problem of the whole form that belongs to no field, shown above the fields.
   */
  constructor(fields: Record<string, string | string[]>, formError?: string) {
    super(formError ?? Object.values(fields).flat().join(' '));
    this.name = 'FieldErrors';
    this.fields = fields;
    this.formError = formError;
  }
}

/**
 * Focuses the first field (in DOM order) whose name is in `names`. Hidden native inputs (Select, Combobox) hand the
 * focus to the visible control of their field. Internal: Form and Dialog.
 */
export function focusField(root: HTMLElement, names: string[]) {
  const named = [...root.querySelectorAll<HTMLInputElement>('[name]')].find((el) => names.includes(el.name));
  if (!named) return false;
  const hidden = named.type === 'hidden' || named.closest('[aria-hidden="true"]') || named.tabIndex < 0;
  const target = hidden ? named.closest('.medo-field')?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, button, [tabindex="0"]') : named;
  target?.focus();
  return !!target;
}

export interface FormProps extends Omit<AriaFormProps, 'children' | 'className'>, RootProps<HTMLFormElement> {
  /**
   * The fields. While `onSave` runs, a Button with `type="submit"` shows the pending state by itself. A function gets
   * `{ isPending }` for the rest, for example the label “Saving…”.
   */
  children: ReactNode | ((state: { isPending: boolean }) => ReactNode);
  /**
   * Saves the input (gets the FormData). Runs only when every field is valid. Return a promise: while it runs the form
   * is pending; reject with FieldErrors to show the server's messages at the fields; any other rejection shows
   * “could not save” as a Toast with Retry. The input always stays. Without a ToastRegion, and in a Dialog, the message
   * is an Alert above the fields. When people leave the form while it saves (they close the Dialog, open another page),
   * the result comes as a Toast, and Retry sends the same input again. `redirect()` in a server action of Next.js is a
   * success, not a failure.
   */
  onSave?: (data: FormData) => Promise<unknown> | void;
  /** A problem of the whole form that belongs to no field (“The offer has expired”). Shown above the fields, focused. */
  formError?: ReactNode;
  /** Text when `onSave` fails for another reason than FieldErrors. Default: built-in text. */
  saveErrorMessage?: string;
  className?: string;
}

/**
 * Form – groups fields, checks them on submit and saves. React Aria Form with the error rules of the system:
 * - Errors appear at the field (client checks and server messages alike); on submit the focus goes to the first one.
 * - Screen readers also hear how many fields need attention (“2 fields need attention”), the overview a glance gives.
 * - An error of the whole form (no field) is an Alert above the fields and takes the focus.
 * - Saving failed: an error Toast that stays and offers Retry.
 * - While it saves, its submit button is pending: the Button in it, or one outside that names it with `form`.
 * - What was typed always stays, also when an `action` comes back with errors. A server message disappears once its field was changed and left (React Aria).
 * - The form can be gone when the save ends (a closed Dialog, another page): the result is a Toast then.
 */
export function Form({ children, onSave, onSubmit, formError: formErrorProp, saveErrorMessage, validationErrors, className, ref: refProp, ...props }: FormProps) {
  const m = useMessages();
  const ref = useRef<HTMLFormElement>(null);
  const mergedRef = useMergedRef(ref, refProp);
  const alertRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string | string[]>>({});
  const [ownFormError, setOwnFormError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const invalid = useRef(new Set<Element>());
  const failedToast = useRef<() => void>(undefined);
  const dialog = useContext(ActionRunContext);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useReportPending(props.id, pending);
  const formError = formErrorProp ?? ownFormError;
  // A stable object: React Aria shows server messages again whenever it gets a new one, also after the field changed.
  // Messages from outside (a Dialog opened again after a background save failed) count too.
  const outer = useContext(FormValidationContext);
  const errors = useMemo(() => ({ ...outer, ...validationErrors, ...serverErrors }), [outer, validationErrors, serverErrors]);
  const focusFirst = (names: string[]) => ref.current && focusField(ref.current, names);

  // The same count again must be announced again: alternate a trailing no-break space.
  const announce = (count: number) => setAnnouncement((before) => m.form.errorCount(count) + (before.endsWith(' ') ? '' : ' '));

  // The browser fires “invalid” once per invalid input on submit, then nothing else: count the fields, announce once. A
  // group of radio buttons is one field with many inputs.
  const announceRef = useRef(announce);
  announceRef.current = announce;
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    const onInvalid = (e: Event) => {
      const input = e.target as Element;
      if (invalid.current.size === 0) {
        setTimeout(() => {
          announceRef.current(invalid.current.size);
          invalid.current.clear();
        });
      }
      invalid.current.add(input.closest('.medo-field') ?? input);
    };
    form.addEventListener('invalid', onInvalid, true);
    return () => form.removeEventListener('invalid', onInvalid, true);
  }, []);

  // React resets a form when its `action` has ended, also when it came back with errors: everything people typed would
  // be gone, and the messages of some fields with it. That one reset does not happen; a button that resets still does.
  const failed = !!formErrorProp || Object.values(validationErrors ?? {}).some((messages) => [messages].flat().some(Boolean));
  const hasFailed = useRef(failed);
  hasFailed.current = failed;
  const isSent = useRef(false);
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    let isPressed = false;
    const onClick = (e: Event) => {
      if (!(e.target as Element).closest('[type="reset"]')) return;
      isPressed = true;
      setTimeout(() => (isPressed = false), 0);
    };
    const onReset = (e: Event) => {
      if (isPressed || !isSent.current) return;
      isSent.current = false;
      if (hasFailed.current) e.preventDefault();
    };
    // In the capture phase, before the fields hear of it.
    form.addEventListener('click', onClick, true);
    form.addEventListener('reset', onReset, true);
    return () => {
      form.removeEventListener('click', onClick, true);
      form.removeEventListener('reset', onReset, true);
    };
  }, []);

  // Messages from outside (validationErrors, e.g. a server action's result, or a Dialog) are treated like the own:
  // count announced, focus on the first. Compared by content – an inline object must not move the focus each render.
  const externalKey = JSON.stringify({ ...outer, ...validationErrors });
  useEffect(() => {
    const external: Record<string, string | string[]> = JSON.parse(externalKey);
    const names = Object.keys(external).filter((name) => [external[name]].flat().some(Boolean));
    if (!names.length) return;
    announceRef.current(names.length);
    const frame = requestAnimationFrame(() => ref.current && focusField(ref.current, names));
    return () => cancelAnimationFrame(frame);
  }, [externalKey]);

  useEffect(() => {
    if (formError) alertRef.current?.focus();
  }, [formError]);

  // The module loads only when a toast is needed, so a form does not bring it along. undefined: it cannot load
  // (offline) or the app shows no toasts.
  const loadToast = async () => {
    const module = await import('../toast/Toast').catch(() => undefined);
    return module?.hasToastRegion() ? module.toast : undefined;
  };

  // A failed action is a Toast. In a dialog, and without toasts, the message is above the fields.
  const reportFailure = async (retry: () => void) => {
    const message = saveErrorMessage ?? m.form.saveFailed;
    if (!ref.current?.closest('[role="dialog"], [role="alertdialog"]')) {
      const toast = await loadToast();
      if (toast) {
        const key = toast(message, { persistent: true, action: { label: m.upload.retryShort, onAction: retry } });
        failedToast.current = () => toast.close(key);
        return;
      }
    }
    setOwnFormError(message);
  };

  // The form is gone (its dialog was closed, people went on to another page): there are no fields to show a message
  // at, and what was typed is only in `data`. So the result is a Toast, and Retry sends the same data again.
  const settleInBackground = async (data: FormData, saving: Promise<unknown>) => {
    const texts = dialog?.backgroundToast;
    try {
      await saving;
      if (texts) (await loadToast())?.(texts.success);
    } catch (error) {
      if (isNavigation(error)) throw error;
      const fields = error instanceof FieldErrors;
      const reopen = dialog?.reopen;
      const again = () => settleInBackground(data, Promise.resolve(onSave?.(data)));
      (await loadToast())?.(texts?.error ?? (fields && error.message ? error.message : (saveErrorMessage ?? m.form.saveFailed)), {
        persistent: true,
        // The same input would only be refused again: back to the fields instead.
        action: !fields ? { label: m.upload.retryShort, onAction: again } : reopen && { label: m.dialog.reopen, onAction: () => reopen(error) },
      });
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    onSubmit?.(e);
    // Every field is valid now: the count of the last try must not be found and read again.
    setAnnouncement('');
    if (!onSave || e.defaultPrevented) {
      // The `action` of the form or of the button takes over.
      isSent.current = !e.defaultPrevented;
      return;
    }
    e.preventDefault();
    if (pending) return;
    setOwnFormError(null);
    setServerErrors({});
    failedToast.current?.();
    failedToast.current = undefined;
    setPending(true);
    const form = e.currentTarget;
    // With the button that was pressed, so “Save draft” and “Publish” can be told apart by its name and value.
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(form, submitter instanceof HTMLElement && submitter.matches('button, input') ? submitter : null);
    const opening = dialog?.opening.current;
    const isHere = () => mounted.current && dialog?.opening.current === opening;
    const saving = (async () => onSave(data))();
    try {
      await saving;
      if (!isHere()) await settleInBackground(data, saving);
    } catch (error) {
      if (isNavigation(error)) throw error;
      if (!isHere()) await settleInBackground(data, saving);
      else if (error instanceof FieldErrors) {
        setServerErrors(error.fields);
        const names = Object.keys(error.fields);
        if (names.length) {
          announce(names.length);
          requestAnimationFrame(() => focusFirst(names));
        }
        if (error.formError) setOwnFormError(error.formError);
      } else {
        // Retry sends the form as it is then. When it is gone by that time, it sends what was typed.
        await reportFailure(() => (mounted.current ? form.requestSubmit(submitter) : void settleInBackground(data, Promise.resolve(onSave(data)))));
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <AriaForm {...props} ref={mergedRef} validationErrors={errors} onSubmit={submit} className={cx('medo-form', className)} data-pending={pending || undefined}>
      {formError && (
        <div ref={alertRef} tabIndex={-1} className="medo-form__error">
          <Alert tone="danger" title={formError} />
        </div>
      )}
      <FormPendingContext.Provider value={pending}>{typeof children === 'function' ? children({ isPending: pending }) : children}</FormPendingContext.Provider>
      <span className="medo-visually-hidden" aria-live="polite">
        {announcement}
      </span>
    </AriaForm>
  );
}
