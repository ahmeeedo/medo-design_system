'use client';

import type { Ref } from 'react';
import { IconButton } from '../icon-button/IconButton';
import { Menu, MenuItem, MenuTrigger } from '../menu/Menu';
import { firstOf, ICONS, THEMES, type LookProps } from './themes';

/** The Theme Switch as a button that opens a menu. Its own module: an app loads the Menu only for this look. */
export default function ThemeMenu({ theme, choose, name, words, size, label: _label, early, ...props }: LookProps) {
  return (
    <MenuTrigger defaultOpen={early?.isPressed}>
      {/* The icon shows the choice; the name of the button says it in words. */}
      <IconButton
        {...props}
        ref={props.ref as Ref<HTMLButtonElement>}
        variant="ghost"
        size={size}
        icon={ICONS[theme]}
        aria-label={`${name}: ${words[theme]}`}
        tooltip={name}
        autoFocus={early?.isFocused}
      />
      <Menu title={name} selectionMode="single" disallowEmptySelection selectedKeys={[theme]} onSelectionChange={(keys) => choose(firstOf(keys))}>
        {THEMES.map((id) => (
          <MenuItem key={id} id={id} icon={ICONS[id]}>
            {words[id]}
          </MenuItem>
        ))}
      </Menu>
    </MenuTrigger>
  );
}
