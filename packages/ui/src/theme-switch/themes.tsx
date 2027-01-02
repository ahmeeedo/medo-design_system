import type { ReactNode } from 'react';
import type { Key, Selection } from 'react-aria-components';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { RootProps } from '../utils/rootProps';
import type { Theme } from './theme';

/** The choices in their order: the device first, because it is the choice of a new visitor. */
export const THEMES: Theme[] = ['system', 'light', 'dark'];

export const ICONS: Record<Theme, ReactNode> = { system: <Monitor />, light: <Sun />, dark: <Moon /> };

/** What the three looks of the Theme Switch get from it. */
export interface LookProps extends RootProps {
  theme: Theme;
  /** Takes what the lists of React Aria report; anything but a theme is ignored. */
  choose: (next: Key | null) => void;
  /** The name of the switch. */
  name: string;
  /** The names of the choices. */
  words: Record<Theme, string>;
  size: 'md' | 'lg';
  label?: ReactNode;
  className: string;
  /** What people did with the button that stood here while this look was loading. */
  early?: { isFocused: boolean; isPressed: boolean };
}

export const firstOf = (keys: Selection): Key | null => (keys === 'all' ? null : ([...keys][0] ?? null));
