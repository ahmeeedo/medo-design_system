'use client';

import type { Ref } from 'react';
import { Option } from '../listbox/ListBox';
import { Select } from '../select/Select';
import { ICONS, THEMES, type LookProps } from './themes';

/** The Theme Switch as a Select. Its own module: an app loads the Select only for this look. */
export default function ThemeSelect({ theme, choose, name, words, size, label, early, ...props }: LookProps) {
  return (
    <Select
      {...props}
      ref={props.ref as Ref<HTMLDivElement>}
      label={label}
      aria-label={label ? undefined : name}
      size={size}
      leadingIcon={ICONS[theme]}
      value={theme}
      onChange={choose}
      autoFocus={early?.isFocused}
      defaultOpen={early?.isPressed}
    >
      {THEMES.map((id) => (
        <Option key={id} id={id} icon={ICONS[id]}>
          {words[id]}
        </Option>
      ))}
    </Select>
  );
}
