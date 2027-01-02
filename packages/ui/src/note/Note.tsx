'use client';

import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { CircleAlert, Info, Lightbulb, TriangleAlert } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export type NoteKind = 'note' | 'tip' | 'warning' | 'caution';

const ICONS: Record<NoteKind, typeof Info> = {
  note: Info,
  tip: Lightbulb,
  warning: TriangleAlert,
  caution: CircleAlert,
};

export interface NoteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, RefProp<HTMLDivElement> {
  /** `note`: a fact worth knowing. `tip`: a better way. `warning`: something that can go wrong. `caution`: a step that cannot be undone. */
  kind?: NoteKind;
  /** A title of your own. Without one the kind is the title (“Note”, “Tip”, “Warning”, “Caution”). */
  title?: ReactNode;
  /** Hides the title. Screen readers still hear the kind. */
  hideTitle?: boolean;
  /** The text. It can hold what text holds: links, code, a short list. No buttons. */
  children: ReactNode;
}

/**
 * Note – a tip or a warning inside running text. It belongs to the content: it is always there, has no close button
 * and is not announced. A state of the app is an Alert.
 */
export function Note({ kind = 'note', title, hideTitle, children, className, ...props }: NoteProps) {
  const m = useMessages();
  const id = useId();
  const Icon = ICONS[kind] ?? ICONS.note;
  const kindName = m.note[kind] ?? m.note.note;
  return (
    <div {...props} role="note" aria-labelledby={id} className={cx('medo-note', `medo-note--${kind}`, className)}>
      <Icon className="medo-note__icon" aria-hidden="true" />
      <div className="medo-note__content">
        <p id={id} className={cx('medo-note__title', hideTitle && 'medo-visually-hidden')}>
          {title == null || hideTitle ? (
            kindName
          ) : (
            <>
              {/* Color and icon are the only signs of the kind beside a title of one's own, so it is said in words. */}
              <span className="medo-visually-hidden">{kindName}: </span>
              {title}
            </>
          )}
        </p>
        <div className="medo-note__text">{children}</div>
      </div>
    </div>
  );
}
