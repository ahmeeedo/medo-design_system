'use client';

import { useCallback, type Ref, type RefObject } from 'react';

/** `ref` for the outermost element of a component. React 19 hands it over like any other prop. */
export interface RefProp<E extends Element = HTMLElement> {
  /** React ref to the DOM element. */
  ref?: Ref<E>;
}

/**
 * What every component takes beside its own props: it hands the rest of its props to its outermost element, so an app
 * can set an `id`, a `ref` and data attributes such as `data-testid` (TypeScript allows those everywhere). A component
 * that drops them loses them without a word; the test “Attributes” goes through all of them.
 *
 * An item of a collection (a tab, a menu item, a row) takes RefProp only: there `id` is the key of the item.
 */
export interface RootProps<E extends Element = HTMLElement> extends RefProp<E> {
  /** The element's unique identifier. */
  id?: string;
}

/** The `id` and the data attributes among the props, for an element that must not get the others. */
export const rootAttributes = (props: object): { id?: string } =>
  Object.fromEntries(Object.entries(props).filter(([name]) => name === 'id' || name.startsWith('data-')));

/** One ref for an element that the component reads itself and that the app asks for as well. */
export function useMergedRef<E extends Element>(own: RefObject<E | null>, given: Ref<E> | undefined) {
  return useCallback(
    (element: E | null) => {
      own.current = element;
      if (typeof given !== 'function') {
        if (given) given.current = element;
        return;
      }
      const cleanup = given(element);
      if (typeof cleanup !== 'function') return;
      return () => {
        own.current = null;
        cleanup();
      };
    },
    [own, given],
  );
}
