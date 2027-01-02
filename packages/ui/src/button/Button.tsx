'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Spinner } from '../progress/Progress';
import { cx } from '../utils/cx';
import type { RefProp, RootProps } from '../utils/rootProps';
import { keepPress } from '../utils/keepPress';
import { useMessages } from '../i18n/I18n';
import { useFormPending } from '../form/pending';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'text' | 'ghost-danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style'>, RefProp<HTMLButtonElement> {
  /** Visual weight. One primary button per area. */
  variant?: ButtonVariant;
  /** sm 32, md 40, lg 48 px. On a phone always 48 px. */
  size?: ButtonSize;
  /** Icon before the label (decorative, hidden from screen readers). */
  startIcon?: ReactNode;
  /** Icon after the label (decorative, hidden from screen readers). */
  endIcon?: ReactNode;
  /** The label: a verb that says what happens (“Save changes”). While pending, what is happening (“Saving…”). */
  children?: ReactNode;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
  /** Inline style on the button – for layout only (e.g. width), like className. */
  style?: CSSProperties;
  /**
   * Navigates instead of acting: renders a link (`<a href>`) with the button look, such as “Request a quote” or “Give
   * feedback”. Works with client-side routers through RouterProvider. isPending has no effect on a link.
   */
  href?: string;
  /** With href: “_blank” opens a new tab, adds rel="noopener noreferrer" and the hidden new-tab text. */
  target?: AriaLinkProps['target'];
  /** With href: the link relation. Default with target="_blank": “noopener noreferrer”. */
  rel?: string;
  /** With target="_blank": hidden text for screen readers. Default: built-in text (“(opens in a new tab)”). */
  newTabLabel?: string;
}

/**
 * Button – starts an action or leads to the next important step (`href`). Built on React Aria: consistent press,
 * hover and focus behavior on mouse, touch, keyboard and screen readers.
 * Use onPress instead of onClick and isDisabled instead of disabled.
 * While saving, set isPending and change the label (“Saving…”): the button keeps its look and size. A submit button
 * is pending by itself while its Form saves (`onSave`); `isPending` set on the button wins.
 */
export function Button({ variant = 'primary', size = 'md', startIcon, endIcon, className, children, href, target, rel, newTabLabel, ...props }: ButtonProps) {
  const m = useMessages();
  // isPending: React Aria keeps focus and announces the pending state; a spinner replaces the start icon.
  // A submit button follows its Form: the one around it, or the one it names with `form`.
  const formPending = useFormPending(props.form);
  const isPending = props.isPending ?? (props.type === 'submit' && formPending);
  const icon = isPending && !href ? <Spinner decorative /> : startIcon;
  const classes = cx('medo-button', `medo-button--${variant}`, `medo-button--${size}`, className);
  const newTab = target === '_blank';
  const content = (
    <>
      {icon && (
        <span className="medo-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="medo-button__label">{children}</span>
      {endIcon && (
        <span className="medo-button__icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
      {newTab && <span className="medo-visually-hidden"> {newTabLabel ?? m.common.newTab}</span>}
    </>
  );
  if (href !== undefined) {
    // A link in the button look: navigation keeps link semantics (WCAG 4.1.2), the look stays the same.
    const { isPending: _pending, type: _type, form: _form, ...linkProps } = props as typeof props & { form?: string };
    return (
      <AriaLink {...(linkProps as Omit<AriaLinkProps, 'children'>)} href={href} target={target} rel={newTab ? (rel ?? 'noopener noreferrer') : rel} className={classes}>
        {content}
      </AriaLink>
    );
  }
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      onPressStart={(e) => {
        props.onPressStart?.(e);
        // An error that appears above moves the button from under the pointer: the press still counts.
        if (e.pointerType === 'mouse' || e.pointerType === 'touch' || e.pointerType === 'pen') keepPress(e.target);
      }}
      onPress={(e) => {
        // A dialog, sheet or popover that closes is still there while it fades: a second click must not run its action again.
        if (!e.target.closest('[data-exiting]')) props.onPress?.(e);
      }}
      className={classes}
    >
      {content}
    </AriaButton>
  );
}

export interface ButtonGroupProps extends RootProps<HTMLDivElement> {
  /** footer: right, main action last. header: right, next to a title. content: left, main action first. */
  context?: 'footer' | 'header' | 'content';
  /** Buttons in reading order. Footer: Cancel, Save. Content: Get started, Learn more. */
  children: ReactNode;
  /** Footer only: a destructive action, placed on the far left and separated. */
  destructive?: ReactNode;
  /** Name of the group for screen readers, when it is not obvious from the context. */
  'aria-label'?: string;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/** Button Group – spacing, alignment and mobile stacking for related buttons. */
export function ButtonGroup({ context = 'footer', children, destructive, className, ...props }: ButtonGroupProps) {
  return (
    <div
      {...props}
      role={props['aria-label'] ? 'group' : undefined}
      className={cx('medo-button-group', `medo-button-group--${context}`, className)}
    >
      {destructive && context === 'footer' && <div className="medo-button-group__destructive">{destructive}</div>}
      {children}
    </div>
  );
}
