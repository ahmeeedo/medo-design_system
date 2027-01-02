'use client';

import { Columns3 } from 'lucide-react';
import { Button } from '../button/Button';
import { Checkbox, CheckboxGroup } from '../checkbox/Checkbox';
import { Popover, PopoverTrigger } from '../popover/Popover';
import { useMessages } from '../i18n/I18n';
import type { RootProps } from '../utils/rootProps';

export interface ColumnOption {
  /** The `id` of the Column. */
  id: string;
  /** Name in the list, the same words as the header. */
  label: string;
  /** Can't be hidden: the first column (row header) and actions. */
  isLocked?: boolean;
}

export interface ColumnsMenuProps extends RootProps<HTMLButtonElement> {
  /** All columns that can be shown, in table order. */
  columns: ColumnOption[];
  /** Ids of the visible columns. */
  visibleColumns: string[];
  /** Called with the ids of the visible columns after a change. */
  onVisibleColumnsChange: (ids: string[]) => void;
  /** Button label. */
  label?: string;
  /** Title of the list. */
  title?: string;
}

/**
 * Columns menu – shows or hides table columns. A ghost button sm in the
 * table toolbar opens a Popover sm with checkboxes; locked columns stay visible. Render only the visible columns.
 */
export function ColumnsMenu({ columns, visibleColumns, onVisibleColumnsChange, label: labelProp, title: titleProp, ...props }: ColumnsMenuProps) {
  const m = useMessages();
  const label = labelProp ?? m.table.columns;
  const title = titleProp ?? m.table.showColumns;
  const locked = columns.filter((c) => c.isLocked).map((c) => c.id);
  return (
    <PopoverTrigger>
      <Button {...props} variant="ghost" size="sm" startIcon={<Columns3 />}>
        {label}
      </Button>
      <Popover size="sm" aria-label={title}>
        <CheckboxGroup
          label={title}
          value={visibleColumns}
          // Locked columns can't be unchecked; keep the table order.
          onChange={(ids) => onVisibleColumnsChange(columns.map((c) => c.id).filter((id) => ids.includes(id) || locked.includes(id)))}
        >
          {columns.map((c) => (
            <Checkbox key={c.id} value={c.id} isDisabled={c.isLocked}>
              {c.label}
            </Checkbox>
          ))}
        </CheckboxGroup>
      </Popover>
    </PopoverTrigger>
  );
}
