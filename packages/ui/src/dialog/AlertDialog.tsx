'use client';

/**
 * Alert dialog in its own module, with the “Discard changes?” guard that Dialog and Drawer build on it. A page with a
 * Drawer or an Alert dialog does not load Dialog – bundlers drop unused exports per module, so while both lived in
 * one file, one Dialog anywhere in an app put it into every page that used the other.
 */
import { useId, useState, type ReactNode } from 'react';
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { CircleAlert, Info, TriangleAlert } from 'lucide-react';
import { Button, ButtonGroup, type ButtonSize } from '../button/Button';
import { cx } from '../utils/cx';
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

export interface AlertDialogProps extends OpenProps {
  /** danger: irreversible or destructive · warning: risk of data loss · info: must be acknowledged. */
  tone?: AlertDialogTone;
  /** Required. A question (“Delete Q3-Report.pdf?”). */
  title: ReactNode;
  /** The consequence (“This cannot be undone.”). */
  children?: ReactNode;
  /** Verb of the action (“Delete”). Danger tone: danger button, else primary. */
  actionLabel: string;
  /** Runs, then the dialog closes. A promise shows the pending state until it resolves. */
  onAction?: () => void | Promise<unknown>;
  /** Text of the Cancel button. Default: built-in text. */
  cancelLabel?: string;
  className?: string;
}

/**
 * Alert dialog – a decision that needs an answer before the user can go on.
 * role alertdialog, no X, a click on the scrim never closes, Esc = Cancel. Focus starts on Cancel,
 * so an accidental Enter never deletes. Below 640 px: icon on top, buttons stacked (lg).
 */
export function AlertDialog({ tone = 'danger', title, children, actionLabel, onAction, cancelLabel: cancelLabelProp, className, ...openProps }: AlertDialogProps) {
  const m = useMessages();
  const cancelLabel = cancelLabelProp ?? m.common.cancel;
  const [open, setOpen] = useOpenState(openProps);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const descriptionId = useId();
  const Icon = TONE_ICONS[tone];
  const size: ButtonSize = isMobile ? 'lg' : 'md';
  return (
    <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable={false} className="medo-dialog-overlay">
      <Modal className={cx('medo-dialog', 'medo-alert-dialog', `medo-alert-dialog--${tone}`, className)}>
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
                </div>
              </div>
              <ButtonGroup>
                <Button variant="secondary" size={size} autoFocus onPress={close}>
                  {cancelLabel}
                </Button>
                <ActionButton action={{ label: actionLabel, onAction }} close={close} size={size} variant={tone === 'danger' ? 'danger' : 'primary'} />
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
