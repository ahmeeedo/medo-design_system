'use client';

import { Fragment } from 'react';
import { useMessages } from '../i18n/I18n';

/**
 * Chosen values as display-only tags in one line (Select, Combobox on mobile), “+N” for those that do not fit.
 * The name is the visible text in its order, so it contains what is seen (WCAG 2.5.3): “Design, Code, 2 more: Research,
 * Sales”. A comma for screen readers and a space between two tags, so their words stay apart. The tags come first in
 * the row (the first one may shrink); the caller adds the measure row after them.
 */
export function ValueTags({ labels, visible, tagClass }: { labels: string[]; visible: number; tagClass: string }) {
  const m = useMessages();
  const hidden = labels.slice(visible);
  return (
    <>
      {labels.slice(0, visible).map((label, i) => (
        <Fragment key={i}>
          {i > 0 && <Separator />}
          <span className={tagClass}>
            <span className="medo-select__tag-label">{label}</span>
          </span>
        </Fragment>
      ))}
      {hidden.length > 0 && (
        <>
          <Separator />
          <span className={tagClass}>
            <span aria-hidden="true">+{hidden.length}</span>
            <span className="medo-visually-hidden">{m.common.moreValues(hidden)}</span>
          </span>
        </>
      )}
    </>
  );
}

/** “, ” between two tags: the comma for screen readers only, the space also keeps the words of two tags apart. */
function Separator() {
  return (
    <>
      <span className="medo-visually-hidden">,</span>{' '}
    </>
  );
}
