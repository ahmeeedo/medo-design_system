'use client';

/**
 * Alert dialog in its own module, with the “Discard changes?” guard that Dialog and Drawer build on it. A page with a
 * Drawer or an Alert dialog does not load Dialog – bundlers drop unused exports per module, so while both lived in
 * one file, one Dialog anywhere in an app put it into every page that used the other.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { CircleAlert, Info, TriangleAlert } from 'lucide-react';
import { Button, ButtonGroup, type ButtonSize } from '../button/Button';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';
import { ActionButton, Nested, useOpenState, type OpenProps } from './shared';

export type AlertDialogTone = 'danger' | 'warning' | 'info';

/** Same icons as the Alert: danger = circle-alert, warning = triangle-alert, info = info. */
const TONE_ICONS: Record<AlertDialogTone, typeof Info> = {
  danger: CircleAlert,
  warning: TriangleAlert,
  info: Info,
};

export interface AlertDialogProps extends OpenProps, RootProps<HTMLDivElement> {
  /** danger: irreversible or destructive; warning: risk of data loss; info: must be acknowledged. */
  tone?: AlertDialogTone;
  /** Required. A question (“Delete Q3-Report.pdf?”). */
  title: ReactNode;
  /** The consequence (“This cannot be undone.”). */
  children?: ReactNode;
  /** Verb of the action (“Delete”). Danger tone: danger button, else primary. */
  actionLabel: string;
  /**
   * Runs, then the dialog closes. A promise shows the pending state until it resolves. When it rejects, the dialog
   * stays open and shows `errorMessage` under the text (announced); the focus stays on the action, to try again.
   */
  onAction?: () => void | Promise<unknown>;
  /** Shown when the promise of `onAction` rejects. A function gets the rejection. Default: the message of the Error, else a built-in text. */
  errorMessage?: ReactNode | ((error: unknown) => ReactNode);
  /** Text of the Cancel button. Default: built-in text. */
  cancelLabel?: string;
  className?: string;
}

/**
 * Alert dialog – a decision that needs an answer before people can go on.
 * role alertdialog, no X, a click on the scrim never closes, Esc = Cancel. Focus starts on Cancel,
 * so an accidental Enter never deletes. Below 640 px: icon on top, buttons stacked (lg).
 */
export function AlertDialog({
  tone = 'danger',
  title,
  children,
  actionLabel,
  onAction,
  errorMessage,
  cancelLabel: cancelLabelProp,
  className,
  isOpen,
  onOpenChange,
  ...props
}: AlertDialogProps) {
  const m = useMessages();
  const cancelLabel = cancelLabelProp ?? m.common.cancel;
  const [open, setOpen] = useOpenState({ isOpen, onOpenChange });
  // The rejection of the last try; gone when the action runs again or the dialog closes. A rejection that arrives
  // after the dialog was closed (or closed and opened again) is not shown.
  const [failure, setFailure] = useState<{ error: unknown } | null>(null);
  const opening = useRef(0);
  useEffect(() => {
    opening.current++;
    if (!open) setFailure(null);
  }, [open]);
  const run =
    onAction &&
    (() => {
      setFailure(null);
      const result = onAction();
      if (!(result instanceof Promise)) return result;
      const current = opening.current;
      // Rethrown, so the action button keeps the dialog open.
      return result.catch((error: unknown) => {
        if (opening.current === current) setFailure({ error });
        throw error;
      });
    });
  const failureText =
    failure &&
    (typeof errorMessage === 'function'
      ? errorMessage(failure.error)
      : (errorMessage ?? (failure.error instanceof Error && failure.error.message ? failure.error.message : m.alertDialog.actionFailed)));
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const descriptionId = useId();
  const Icon = TONE_ICONS[tone] ?? TONE_ICONS.danger;
  const size: ButtonSize = isMobile ? 'lg' : 'md';
  return (
    <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable={false} className="medo-dialog-overlay">
      <Modal {...props} className={cx('medo-dialog', 'medo-alert-dialog', `medo-alert-dialog--${tone}`, className)}>
        <AriaDialog role="alertdialog" aria-describedby={children ? descriptionId : undefined} className="medo-dialog__dialog">
          {({ close }) => (
            <>
              <div className="medo-alert-dialog__content">
                <span className="medo-alert-dialog__icon" aria-hidden="true">
                  <Icon />
                </span>
                <div className="medo-alert-dialog__text">
                  <Heading slot="title" className="medo-alert-dialog__title">
                    {title}
                  </Heading>
                  {children && (
                    <div id={descriptionId} className="medo-alert-dialog__description">
                      {children}
                    </div>
                  )}
                  {failureText && (
                    <p role="alert" className="medo-alert-dialog__error">
                      <CircleAlert aria-hidden="true" />
                      <span>{failureText}</span>
                    </p>
                  )}
                </div>
              </div>
              <ButtonGroup>
                <Button variant="secondary" size={size} autoFocus onPress={close}>
                  {cancelLabel}
                </Button>
                <ActionButton action={{ label: actionLabel, onAction: run }} close={close} size={size} variant={tone === 'danger' ? 'danger' : 'primary'} />
              </ButtonGroup>
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  );
}

/* ---------- “Discard changes?” guard (Dialog, Drawer) ---------- */

export interface DirtyGuardProps extends OpenProps {
  /** Unsaved input: closing asks “Discard changes?” first. */
  isDirty?: boolean;
  /** Texts of the “Discard changes?” question. Default: built-in texts. */
  discardText?: Partial<DialogDiscardText>;
}

export interface DialogDiscardText {
  title: string;
  description: string;
  actionLabel: string;
  cancelLabel: string;
}

/**
 * Open state with the “Discard changes?” guard (protects unsaved input). Every way of closing
 * (X, Cancel, Esc, swipe) goes through onOpenChange; with unsaved input it asks first.
 * Render `confirmDiscard` inside the dialog. Internal: Dialog and Drawer use it.
 */
export function useDirtyGuard({ isDirty = false, discardText, ...openProps }: DirtyGuardProps) {
  const [open, setOpen] = useOpenState(openProps);
  const [confirm, setConfirm] = useState(false);
  const onOpenChange = (next: boolean) => {
    if (next || !isDirty) setOpen(next);
    else setConfirm(true);
  };
  const m = useMessages();
  const discard: DialogDiscardText = {
    title: m.dialog.discardTitle,
    description: m.dialog.discardDescription,
    actionLabel: m.dialog.discardAction,
    cancelLabel: m.dialog.discardCancel,
    ...discardText,
  };
  const confirmDiscard = (
    <Nested>
      <AlertDialog
        tone="warning"
        isOpen={confirm}
        onOpenChange={setConfirm}
        title={discard.title}
        actionLabel={discard.actionLabel}
        cancelLabel={discard.cancelLabel}
        onAction={() => setOpen(false)}
      >
        {discard.description}
      </AlertDialog>
    </Nested>
  );
  /** Deliberate close after saving – does not ask. */
  const forceClose = () => setOpen(false);
  return { open, onOpenChange, confirmDiscard, forceClose };
}
