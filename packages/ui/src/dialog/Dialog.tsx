'use client';

/**
 * Dialog. The parts that Alert dialog, Drawer and Popover share live in shared.tsx and AlertDialog.tsx, so a page
 * with one of those does not load the Dialog (bundlers drop unused exports per module).
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog as AriaDialog, FormValidationContext, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { X } from 'lucide-react';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { Button, ButtonGroup } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { observeSize } from '../utils/observeSize';
import { KeepFocusVisible } from '../utils/KeepFocusVisible';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';
import { Alert } from '../alert/Alert';
import { FieldErrors, focusField } from '../form/Form';
import { useDirtyGuard, type DialogDiscardText } from './AlertDialog';
import { ActionButton, ActionRunContext, closeOnly, useActionRun, useInitialFocus, useOpenState, type DialogAction, type OpenProps } from './shared';

/** Opens a Dialog or Alert dialog from a trigger (React Aria DialogTrigger). Focus returns to the trigger. */
export { DialogTrigger } from 'react-aria-components';
export type { DialogAction, DialogDiscardText };

/* ---------- Dialog ---------- */

export interface DialogProps extends OpenProps, RootProps<HTMLDivElement> {
  /** Required. Names the task (“Invite member”). Screen readers announce it when the dialog opens. */
  title: ReactNode;
  /** One or two sentences under the title. Screen readers read it after the title when the dialog opens (`aria-describedby`). */
  description?: ReactNode;
  /** Content or form. A function gets `close`: closes without asking. Call it after saving (X, Cancel and Esc still ask when isDirty). */
  children?: ReactNode | ((close: () => void) => ReactNode);
  /** sm 400 (one or two fields), md 560, lg 720 (tables, two-column forms). */
  size?: 'sm' | 'md' | 'lg';
  /** Main action at the end of the footer, next to Cancel. On mobile fullscreen it moves to the header. Without it, no footer. */
  primaryAction?: DialogAction;
  /** Text of the Cancel button. Default: built-in text. */
  cancelLabel?: string;
  /** Accessible name of the X (and the label of the mobile close button without a main action). */
  closeLabel?: string;
  /** Shows the X in the header. */
  showClose?: boolean;
  /**
   * Unsaved input. While true, a press on the scrim no longer closes, and X, Esc and Cancel
   * first ask “Discard changes?” (Alert dialog).
   */
  isDirty?: boolean;
  /** Text of the “Discard changes?” Alert dialog. */
  discardText?: Partial<DialogDiscardText>;
  /** auto: dialog on desktop, the shape of `mobile` below 640 px. dialog, fullscreen and sheet set one shape. */
  overlay?: 'auto' | 'dialog' | 'fullscreen' | 'sheet';
  /** Pattern below 640 px: fullscreen for forms (keyboard needs space), sheet for short content. */
  mobile?: 'fullscreen' | 'sheet';
  className?: string;
}

/**
 * Dialog – a modal window for a focused task. Built on React Aria ModalOverlay,
 * Modal and Dialog: role dialog with aria-modal, the title names it and the description describes it (in every
 * layout), focus starts in the first field (as a Bottom Sheet: on the sheet), stays inside and returns to the trigger;
 * the page behind does not scroll. Use inside a DialogTrigger or with isOpen.
 */
export function Dialog({
  title,
  description,
  children,
  size = 'md',
  primaryAction,
  cancelLabel: cancelLabelProp,
  closeLabel: closeLabelProp,
  showClose = true,
  isDirty = false,
  discardText,
  overlay = 'auto',
  mobile = 'fullscreen',
  className,
  isOpen,
  onOpenChange: onOpenChangeProp,
  ...props
}: DialogProps) {
  const m = useMessages();
  const cancelLabel = cancelLabelProp ?? m.common.cancel;
  const closeLabel = closeLabelProp ?? m.common.close;
  const openProps = { isOpen, onOpenChange: onOpenChangeProp };
  const [openState, setOpenState] = useOpenState(openProps);
  // The server's messages for this opening (FieldErrors from the main action); gone when the dialog closes.
  const [serverErrors, setServerErrors] = useState<FieldErrors | null>(null);
  const { run, saving, count } = useActionRun(openState, {
    reopen: (errors) => {
      setServerErrors(errors);
      setOpenState(true);
    },
    backgroundToast: primaryAction?.backgroundToast,
  });
  useEffect(() => {
    if (!openState) setServerErrors(null);
  }, [openState]);
  const busy = saving || !!primaryAction?.isPending;
  const blocked = busy && !!primaryAction?.blocking;
  // While the main action saves, closing does not ask: the changes are being saved, not discarded.
  const guard = useDirtyGuard({ isDirty: isDirty && !busy, discardText, ...openProps });
  const { open, confirmDiscard } = guard;
  // Bound to this opening: `close` of the content often runs after a save, and people can close the dialog earlier.
  const forceClose = closeOnly(run, count, guard.forceClose);
  // Blocking action: no way to close until it is done.
  const onOpenChange = (next: boolean) => (blocked && !next ? undefined : guard.onOpenChange(next));
  const content = (close: () => void) => <ServerErrorsScope errors={serverErrors}>{typeof children === 'function' ? children(close) : children}</ServerErrorsScope>;
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const layout = overlay === 'auto' ? (isMobile ? mobile : 'dialog') : overlay;
  const sheetDescriptionId = useId();

  if (layout === 'sheet') {
    return (
      <ActionRunContext.Provider value={run}>
        <BottomSheet
          {...props}
          title={title}
          aria-describedby={description ? sheetDescriptionId : undefined}
          closeLabel={closeLabel}
          isOpen={open}
          onOpenChange={onOpenChange}
          isDismissable={!isDirty && !blocked}
          isKeyboardDismissDisabled={blocked}
          className={className}
          footer={
            primaryAction &&
            ((close) => (
              <ButtonGroup>
                <Button variant="secondary" size="lg" isDisabled={blocked} onPress={close}>
                  {cancelLabel}
                </Button>
                <ActionButton action={primaryAction} close={forceClose} size="lg" variant="primary" />
              </ButtonGroup>
            ))
          }
        >
          <SheetContent description={description} descriptionId={sheetDescriptionId}>
            {content(forceClose)}
          </SheetContent>
          {confirmDiscard}
        </BottomSheet>
      </ActionRunContext.Provider>
    );
  }

  const fullscreen = layout === 'fullscreen';
  return (
    <ActionRunContext.Provider value={run}>
      <ModalOverlay
        isOpen={open}
        onOpenChange={onOpenChange}
        isDismissable={!isDirty && !blocked}
        isKeyboardDismissDisabled={blocked}
        className={cx('medo-dialog-overlay', fullscreen && 'medo-dialog-overlay--fullscreen')}
      >
        <Modal {...props} className={cx('medo-dialog', fullscreen ? 'medo-dialog--fullscreen' : `medo-dialog--${size}`, className)}>
          <DialogFrame
            title={title}
            description={description}
            fullscreen={fullscreen}
            primaryAction={primaryAction}
            cancelLabel={cancelLabel}
            closeLabel={closeLabel}
            showClose={showClose}
            nested={confirmDiscard}
            forceClose={forceClose}
            blocked={blocked}
          >
            {content}
          </DialogFrame>
        </Modal>
      </ModalOverlay>
    </ActionRunContext.Provider>
  );
}

interface FrameProps extends Pick<DialogProps, 'title' | 'description' | 'primaryAction' | 'showClose'> {
  fullscreen: boolean;
  cancelLabel: string;
  closeLabel: string;
  /** Rendered inside the dialog (focus scope): the “Discard changes?” Alert dialog. */
  nested: ReactNode;
  /** Closes without asking: the main action and the content's `close` (after saving). */
  forceClose: () => void;
  /** A blocking main action runs: Cancel and × are disabled. */
  blocked: boolean;
  children: (close: () => void) => ReactNode;
}

/** Header, scrolling body and footer of the centered and the fullscreen dialog. */
function DialogFrame({ title, description, fullscreen, primaryAction, cancelLabel, closeLabel, showClose, nested, forceClose, blocked, children }: FrameProps) {
  const descriptionId = useId();
  const ref = useRef<HTMLElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useInitialFocus(ref);

  return (
    <AriaDialog ref={ref} className="medo-dialog__dialog" aria-describedby={description ? descriptionId : undefined} data-scrolled={scrolls || undefined}>
      {({ close }) => (
        // One structure for both layouts: the body (and the form in it) keeps its place, so typed input survives
        // when the window crosses 640 px – only header and footer change.
        <>
          <KeepFocusVisible />
          {fullscreen ? (
            /* Mobile: Cancel left, title centered, main action right – always visible above the keyboard. */
            <div className="medo-dialog__bar">
              <Button variant="ghost" size="md" isDisabled={blocked} onPress={close}>
                {primaryAction ? cancelLabel : closeLabel}
              </Button>
              <Heading slot="title" className="medo-dialog__bar-title">
                {title}
              </Heading>
              {primaryAction ? <ActionButton action={primaryAction} close={forceClose} size="md" variant="primary" /> : <span />}
            </div>
          ) : (
            <div className="medo-dialog__header">
              <div className="medo-dialog__heading">
                <Heading slot="title" className="medo-dialog__title">
                  {title}
                </Heading>
                {description && (
                  <p id={descriptionId} className="medo-dialog__description">
                    {description}
                  </p>
                )}
              </div>
              {showClose && <IconButton className="medo-keep-size" variant="ghost" size="sm" icon={<X />} aria-label={closeLabel} tooltip={false} isDisabled={blocked} onPress={close} />}
            </div>
          )}
          <DialogBody onScrollsChange={setScrolls}>
            {fullscreen && description && (
              <p id={descriptionId} className="medo-dialog__description">
                {description}
              </p>
            )}
            {children(forceClose)}
          </DialogBody>
          {!fullscreen && primaryAction && (
            <div className="medo-dialog__footer">
              <ButtonGroup>
                <Button variant="secondary" isDisabled={blocked} onPress={close}>
                  {cancelLabel}
                </Button>
                <ActionButton action={primaryAction} close={forceClose} size="md" variant="primary" />
              </ButtonGroup>
            </div>
          )}
          {nested}
        </>
      )}
    </AriaDialog>
  );
}

/** Only the body scrolls. While it does, it is focusable (keyboard scrolling) and header and footer get dividers. */
function DialogBody({ children, onScrollsChange }: { children: ReactNode; onScrollsChange: (scrolls: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    const body = ref.current;
    if (!body) return;
    const check = () => setScrolls(body.scrollHeight > body.clientHeight + 1);
    check();
    const stops = [body, body.firstElementChild].map((el) => el && observeSize(el, check));
    return () => stops.forEach((stop) => stop?.());
  }, []);
  useEffect(() => onScrollsChange(scrolls), [scrolls, onScrollsChange]);
  return (
    <div ref={ref} className="medo-dialog__body" tabIndex={scrolls ? 0 : undefined}>
      <div className="medo-dialog__body-inner">{children}</div>
    </div>
  );
}

const NO_ERRORS = {};

/**
 * The server's messages of the main action (FieldErrors): at the fields (React Aria FormValidationContext, also read
 * by Form), a problem of the whole form as an Alert on top. The focus goes to the first field with a message, else
 * to the Alert.
 */
function ServerErrorsScope({ errors, children }: { errors: FieldErrors | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!errors) return;
    // After the dialog's own initial focus.
    const frame = requestAnimationFrame(() => {
      if (!ref.current || !focusField(ref.current, Object.keys(errors.fields))) alertRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [errors]);
  return (
    <FormValidationContext.Provider value={errors?.fields ?? NO_ERRORS}>
      <div ref={ref} className="medo-dialog__content">
        {errors?.formError && (
          <div ref={alertRef} tabIndex={-1} className="medo-form__error">
            <Alert tone="danger" title={errors.formError} />
          </div>
        )}
        {children}
      </div>
    </FormValidationContext.Provider>
  );
}

/** Bottom Sheet content: description and the dialog content with the sheet's padding. */
function SheetContent({ description, descriptionId, children }: { description: ReactNode; descriptionId: string; children: ReactNode }) {
  return (
    <div className="medo-dialog__sheet-body">
      {description && (
        <p id={descriptionId} className="medo-dialog__description">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
