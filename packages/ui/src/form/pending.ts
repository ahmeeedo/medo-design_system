'use client';

/**
 * How a submit button knows that its form is saving. Internal, not exported from the package. Its own module without
 * imports from the components, because Button reads it and Form writes it.
 *
 * Inside the form the state comes from context. A button outside the form (the main action of a Dialog, any button
 * with `form="id"`) finds it by the id of the form.
 */
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import type { FieldErrors } from './Form';

/** True while the form around a component saves. */
export const FormPendingContext = createContext(false);

const saving = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The form tells buttons outside of it that it saves. */
export function useReportPending(id: string | undefined, pending: boolean) {
  useEffect(() => {
    if (!id || !pending) return;
    saving.add(id);
    notify();
    return () => {
      saving.delete(id);
      notify();
    };
  }, [id, pending]);
}

/** Whether the form of a submit button saves: the form with this id, else the form around the button. */
export function useFormPending(form: string | undefined) {
  const around = useContext(FormPendingContext);
  const byId = useSyncExternalStore(
    subscribe,
    () => !!form && saving.has(form),
    () => false,
  );
  return form ? byId : around;
}

/**
 * Between a dialog and what saves in it (its main action, a Form): the action reports while it saves (closing then
 * never asks “Discard changes?”), the dialog tells which opening is current. A result of an earlier opening must not
 * touch this one.
 */
export interface ActionRun {
  setSaving: (saving: boolean) => void;
  /** Number of the current opening; -1 while closed. */
  opening: { current: number };
  /** Opens the dialog again with the server's messages at the fields (Dialog only). */
  reopen?: (errors: FieldErrors) => void;
  /** Texts for a result that arrives after the dialog was closed. */
  backgroundToast?: { success: string; error: string };
}
export const ActionRunContext = createContext<ActionRun | null>(null);

/**
 * A framework ends an action by throwing: `redirect()` and `notFound()` of Next.js reject the promise of a server
 * action. That is navigation, not a failure, so it goes on to the framework.
 */
export const isNavigation = (error: unknown) =>
  typeof error === 'object' && error !== null && 'digest' in error && typeof error.digest === 'string' && error.digest.startsWith('NEXT_');
