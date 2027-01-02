'use client';

import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { Check, CircleAlert, Copy } from 'lucide-react';
import { Button, type ButtonProps } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useCopy, type CopyState } from '../utils/useCopy';
import { useMessages } from '../i18n/I18n';

const icon = (state: CopyState) => (state === 'copied' ? <Check /> : state === 'failed' ? <CircleAlert /> : <Copy />);

/** What a button with a label shows in one state: the icon of the state and its words. */
function Face({ state, isShown, children }: { state: CopyState; isShown: boolean; children: ReactNode }) {
  return (
    <span className="medo-copy-button__face" data-shown={isShown || undefined} aria-hidden={!isShown || undefined}>
      <span className="medo-button__icon" aria-hidden="true">
        {icon(state)}
      </span>
      {children}
    </span>
  );
}

export interface CopyButtonProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style' | 'onPress'>, RefProp<HTMLButtonElement> {
  /** What a press copies. */
  value: string;
  /** With a label the button says what it copies (“Copy link”). Without one it is an icon button. */
  children?: ReactNode;
  /** `ghost` is the default of the icon button, `secondary` the default with a label. */
  variant?: 'ghost' | 'secondary' | 'primary';
  /** sm 32, md 40, lg 48 px. On a phone always 48 px. */
  size?: ButtonProps['size'];
  /** Name of the icon button for screen readers, and its tooltip. Default: the built-in text “Copy”. */
  'aria-label'?: string;
  /** Label and tooltip for two seconds after the copy. Default: the built-in text “Copied”. */
  copiedLabel?: string;
  /** What screen readers hear, and the tooltip shows, when the browser refuses the copy. Default: the built-in text. */
  failedMessage?: string;
  /** Called with the value after it was copied. */
  onCopied?: (value: string) => void;
  className?: string;
}

/**
 * Copy Button – copies a value and says so: the icon is a check for two seconds and screen readers hear “Copied”.
 * Without a label it is an Icon Button, with one a Button.
 */
export function CopyButton({ value, children, variant, size = 'md', copiedLabel, failedMessage, onCopied, className, ...props }: CopyButtonProps) {
  const m = useMessages();
  const copied = copiedLabel ?? m.copyButton.copied;
  const failed = failedMessage ?? m.copyButton.failed;
  const { state, announcement, copy } = useCopy({ copied, failed }, onCopied);
  const classes = cx('medo-copy-button', className);
  const press = () => void copy(value);

  return (
    <>
      {children == null ? (
        <IconButton
          {...props}
          className={classes}
          data-state={state}
          variant={variant ?? 'ghost'}
          size={size}
          icon={icon(state)}
          aria-label={props['aria-label'] ?? m.copyButton.copy}
          tooltip={state === 'copied' ? copied : state === 'failed' ? failed : undefined}
          onPress={press}
        />
      ) : (
        <Button {...props} className={classes} data-state={state} variant={variant ?? 'secondary'} size={size} onPress={press}>
          {/* Icon and label of each state lie in one cell, each in its middle: the button keeps its width while they change. */}
          <span className="medo-copy-button__faces">
            <Face state="idle" isShown={state === 'idle'}>
              {children}
            </Face>
            <Face state="copied" isShown={state === 'copied'}>
              {copied}
            </Face>
            {/* The rare case takes no room until it happens. */}
            {state === 'failed' && (
              <Face state="failed" isShown>
                {m.copyButton.notCopied}
              </Face>
            )}
          </span>
        </Button>
      )}
      <span role="status" className="medo-visually-hidden">
        {announcement}
      </span>
    </>
  );
}

export interface CopyValueProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style' | 'onPress'>, RefProp<HTMLButtonElement> {
  /** What a press copies. It is also what people read, unless `children` says something else. */
  value: string;
  /** What people read when it differs from what is copied: a token name that copies its CSS variable. */
  children?: ReactNode;
  /** Sets the value in the code font, for names and values from code. */
  isCode?: boolean;
  /** What screen readers hear when the browser refuses the copy. Default: the built-in text. */
  failedMessage?: string;
  /** Called with the value after it was copied. */
  onCopied?: (value: string) => void;
  className?: string;
}

/**
 * Copy Value – a value that copies itself: the text and a small copy icon are one button. For names and numbers that
 * people take along, such as a token, an order number or an address.
 */
export function CopyValue({ value, children, isCode, failedMessage, onCopied, className, ...props }: CopyValueProps) {
  const m = useMessages();
  const { state, announcement, copy } = useCopy({ copied: m.copyButton.copied, failed: failedMessage ?? m.copyButton.failed }, onCopied);
  return (
    <>
      <AriaButton {...props} className={cx('medo-copy-value', isCode && 'medo-copy-value--code', className)} data-state={state} onPress={() => void copy(value)}>
        <span className="medo-copy-value__text">{children ?? value}</span>
        {/* The words on the screen come first and stay part of the name, so voice control finds the button by them. */}
        <span className="medo-visually-hidden">, {m.copyButton.copyThis}</span>
        <span className="medo-copy-value__icon" aria-hidden="true">
          {icon(state)}
        </span>
      </AriaButton>
      <span role="status" className="medo-visually-hidden">
        {announcement}
      </span>
    </>
  );
}
