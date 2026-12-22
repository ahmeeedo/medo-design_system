'use client';

/**
 * How a submit button knows that its form is saving. Internal, not exported from the package. Its own module without
 * imports from the components, because Button reads it and Form writes it.
 *
 * Inside the form the state comes from context. A button outside the form (the main action of a Dialog, any button
 * with `form="id"`) finds it by the id of the form.
 */
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';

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
