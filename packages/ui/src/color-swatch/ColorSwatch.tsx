'use client';

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { Button as AriaButton, ListBox as AriaListBox, ListBoxItem as AriaListBoxItem, parseColor, useLocale, type Color } from 'react-aria-components';
import { Check, Copy } from 'lucide-react';
import { useMessages } from '../i18n/I18n';
import { cx } from '../utils/cx';
import { groundOf } from '../utils/onColor';

export interface ColorSwatchProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color'> {
  /** The color to show: any CSS color, also a token such as `var(--medo-color-data-1)`. A color without any opacity, such as `transparent`, shows as “no color”. */
  color: string;
  /** The color in words for screen readers, such as “Brand”. Without it the name is made from the color, such as “dark cyan”. A token cannot be read that way, so give its name here or as `label`. */
  colorName?: string;
  /** The name of the color, shown beside or below the sample. */
  label?: ReactNode;
  // lint-tokens-ignore: the description names a value as an example.
  /** The value of the color as text, such as `#005F54`, shown after the name. */
  value?: string;
  /** The size of the sample: 16, 24, 32 or 40 px. The smallest shows a color beside its name and is never pressed on its own. A sample in `stacked` layout fills its place instead. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** A square with round corners, or a circle. */
  shape?: 'square' | 'circle';
  /** `inline`: name and value stand beside the sample, in a line of text. `stacked`: they stand below a sample that fills its place, as in a palette. */
  layout?: 'inline' | 'stacked';
  /** A press copies the value. The pointer or the focus shows a copy icon, white on a dark color and black on a light one, and a check confirms the copy. The smallest size needs a `label` for it, because 16 px are too small to press. */
  allowsCopying?: boolean;
  /** What a press copies when it is not `value`, such as the CSS variable of a token. Without both, the color itself is copied as a hex value. */
  copyValue?: string;
  /** Called after the value was copied. */
  onCopied?: (value: string) => void;
}

/** The color as an object, or nothing for a value only the browser can resolve, such as a token variable. */
function read(color: string): Color | null {
  try {
    return parseColor(color);
  } catch {
    return null;
  }
}

const hex = (color: Color) => color.toString(color.getChannelValue('alpha') < 1 ? 'hexa' : 'hex').toUpperCase();

/** The color as the browser resolved it on the sample, written as a hex value. */
function resolved(element: HTMLElement | null, fallback: string) {
  const color = element ? read(getComputedStyle(element).color) : null;
  return color ? hex(color) : fallback;
}

/**
 * Whether the color is a dark or a light ground for an icon on it. A token and a color with transparency are known
 * only in the browser: `measure` reads them from the sample, with the surface that shows through. With `watch` the
 * sample is read as soon as it is on the page and again when the theme changes, for an icon that shows all the time.
 */
function useGround(color: string, parsed: Color | null, sample: RefObject<HTMLElement | null>, watch = false) {
  const [measured, setMeasured] = useState<'dark' | 'light' | null>(null);
  const known = parsed && parsed.getChannelValue('alpha') === 1 ? groundOf(parsed) : null;
  const measure = () => {
    if (known || !sample.current) return;
    const computed = getComputedStyle(sample.current);
    const resolvedColor = read(computed.color);
    if (resolvedColor) setMeasured(groundOf(resolvedColor, read(computed.getPropertyValue('--medo-color-surface-default').trim()) ?? undefined));
  };
  const latest = useRef(measure);
  latest.current = measure;
  useEffect(() => {
    if (!watch || known) return;
    const again = () => latest.current();
    again();
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const themes = new MutationObserver(again);
    scheme.addEventListener('change', again);
    themes.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] });
    return () => {
      scheme.removeEventListener('change', again);
      themes.disconnect();
    };
  }, [watch, known, color]);
  return [known ?? measured ?? 'dark', measure] as const;
}

/**
 * ColorSwatch – a sample of one color: alone, with its name and value beside it, or as a tile of a palette with
 * the texts below. A light color keeps an edge, a color with transparency shows a pattern behind it, and a color
 * without any opacity shows as “no color”. With `allowsCopying` a press copies the value.
 * To let people choose one of a few colors, use a ColorSwatchPicker.
 */
export function ColorSwatch({
  color,
  colorName,
  label,
  value,
  size = 'md',
  shape = 'square',
  layout = 'inline',
  allowsCopying = false,
  copyValue,
  onCopied,
  className,
  style,
  ...props
}: ColorSwatchProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const sample = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const parsed = read(color);
  const [ground, measure] = useGround(color, parsed, sample);
  const isNone = color.trim() === 'transparent' || parsed?.getChannelValue('alpha') === 0;
  const hasText = label != null || value != null;
  const stacked = layout === 'stacked';
  // In words: the given name, “no color”, the name made from the color, or the value as the last resort.
  const name = colorName ?? (isNone ? m.colorSwatch.none : parsed?.getColorName(locale)) ?? value ?? color;
  // Too small to press: the smallest sample copies only together with its text.
  const copies = allowsCopying && (hasText || stacked || size !== 'xs');

  const classes = cx(
    'medo-color-swatch',
    `medo-color-swatch--${size}`,
    `medo-color-swatch--${shape}`,
    stacked && 'medo-color-swatch--stacked',
    isNone && 'medo-color-swatch--none',
    copies && 'medo-color-swatch--copy',
    copies && ground === 'light' && 'medo-color-swatch--on-light',
    className,
  );
  const icon = state === 'copied' ? <Check /> : <Copy />;
  const onSample = copies && (stacked || !hasText);
  const content = (
    <>
      <span
        ref={sample}
        className="medo-color-swatch__sample"
        style={{ '--_color': color } as CSSProperties}
        {...(hasText || copies ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
      >
        {onSample && (
          <span className="medo-color-swatch__icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </span>
      {hasText && (
        <span className="medo-color-swatch__text">
          {label != null && <span className="medo-color-swatch__label">{label}</span>}
          {label != null && value != null && ' '}
          {value != null && (
            <span className="medo-color-swatch__value" translate="no">
              {value}
            </span>
          )}
        </span>
      )}
      {copies && !onSample && (
        <span className="medo-color-swatch__action" aria-hidden="true">
          {icon}
        </span>
      )}
    </>
  );

  if (!copies) {
    return (
      <span {...props} className={classes} style={style}>
        {content}
      </span>
    );
  }

  const press = async () => {
    measure();
    const text = copyValue ?? value ?? (parsed ? hex(parsed) : resolved(sample.current, color));
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      // The same text again must be announced again: alternate a trailing no-break space.
      setAnnouncement((before) => m.colorSwatch.copied + (before.endsWith(' ') ? '' : ' '));
      onCopied?.(text);
    } catch {
      setState('failed');
      setAnnouncement(m.colorSwatch.copyFailed);
    }
  };
  // What a press copies, as far as it is known before the press: a token is resolved only then.
  const copied = copyValue ?? value ?? (parsed ? hex(parsed) : undefined);
  // The words on the screen come first and stay part of the name, so voice control finds the button by them.
  const action = copied == null || copied === value ? m.colorSwatch.copyThis : m.colorSwatch.copy(copied);
  return (
    <>
      <AriaButton
        {...(props as object)}
        className={classes}
        style={style}
        aria-label={hasText ? undefined : `${name}, ${copied == null || copied === name ? m.colorSwatch.copyThis : m.colorSwatch.copy(copied)}`}
        data-copied={state === 'copied' || undefined}
        onHoverStart={measure}
        onFocus={measure}
        onPress={press}
      >
        {content}
        {hasText && <span className="medo-visually-hidden">, {action}</span>}
      </AriaButton>
      <span role="status" className="medo-visually-hidden">
        {announcement}
      </span>
    </>
  );
}

type PickerSize = 'sm' | 'md' | 'lg';
const PickerContext = createContext<{ size: PickerSize; shape: 'square' | 'circle'; isDisabled: boolean }>({ size: 'md', shape: 'square', isDisabled: false });

export interface ColorSwatchPickerProps {
  /** The label of the group, such as “Color”. Without it set `aria-label`. */
  label?: ReactNode;
  /** Text under the colors. */
  description?: ReactNode;
  /** The chosen color: the `color` of one of the items, written the same way. */
  value?: string;
  /** The color that is chosen at the start, when the app does not hold the value itself. */
  defaultValue?: string;
  /** Called with the `color` of the item that was chosen. */
  onChange?: (color: string) => void;
  /** The size of each color: 24, 32 or 40 px. On a phone always 40 px. */
  size?: PickerSize;
  /** Squares with round corners, or circles. */
  shape?: 'square' | 'circle';
  /** Nothing can be chosen. */
  isDisabled?: boolean;
  /** Name in the form data: the `color` of the chosen item. */
  name?: string;
  /** Required when there is no `label`: names the group. */
  'aria-label'?: string;
  /** The id of a text on the page that names the group, instead of `label`. */
  'aria-labelledby'?: string;
  /** The ColorSwatchPickerItems. Each color occurs once. */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * ColorSwatchPicker – choose one of a few given colors. A ring and a check mark the chosen one, so the choice does
 * not depend on the color alone. Built on React Aria ListBox: Tab enters once, on the chosen color; the arrow keys
 * move between the colors, Enter or Space chooses. A choice cannot be removed again: offer “no color” as an item.
 * For any color at all, use a color field instead.
 */
export function ColorSwatchPicker({
  label,
  description,
  value,
  defaultValue,
  onChange,
  size = 'md',
  shape = 'square',
  isDisabled = false,
  name,
  children,
  className,
  style,
  ...props
}: ColorSwatchPickerProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue);
  const chosen = value !== undefined ? value : own;
  const context = useMemo(() => ({ size, shape, isDisabled }), [size, shape, isDisabled]);
  return (
    <div className={cx('medo-field', 'medo-field--group', className)} style={style} data-disabled={isDisabled || undefined}>
      {label != null && (
        <span id={`${id}-label`} className="medo-field__label">
          {label}
        </span>
      )}
      <AriaListBox
        aria-label={props['aria-label']}
        aria-labelledby={label != null ? `${id}-label` : props['aria-labelledby']}
        aria-describedby={description != null ? `${id}-description` : undefined}
        layout="grid"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={chosen != null ? [chosen] : []}
        onSelectionChange={(keys) => {
          const [key] = keys === 'all' ? [] : keys;
          if (key == null) return;
          setOwn(String(key));
          onChange?.(String(key));
        }}
        className={cx('medo-color-swatch-picker', `medo-color-swatch-picker--${size}`)}
      >
        <PickerContext.Provider value={context}>{children}</PickerContext.Provider>
      </AriaListBox>
      {description != null && (
        <div className="medo-field__footer">
          <span id={`${id}-description`} className="medo-field__description">
            {description}
          </span>
        </div>
      )}
      {name && !isDisabled && chosen != null && <input type="hidden" name={name} value={chosen} />}
    </div>
  );
}

export interface ColorSwatchPickerItemProps {
  /** The color: any CSS color, also a token such as `var(--medo-color-data-1)`. `transparent` stands for “no color”. */
  color: string;
  /** The color in words for screen readers, such as “Brand”. Without it the name is made from the color, such as “dark cyan”. A token cannot be read that way: give its name here. */
  colorName?: string;
  /** This color cannot be chosen. */
  isDisabled?: boolean;
}

/**
 * The sample of a color in a picker, with the check for the chosen one. Its own part, because only the content of
 * an item is on the page; the item around it is first read as a part of the list.
 */
function PickerSample({ color, parsed }: { color: string; parsed: Color | null }) {
  const sample = useRef<HTMLSpanElement>(null);
  // The check shows all the time on the chosen color, so a color only the browser knows is read right away.
  const [ground] = useGround(color, parsed, sample, true);
  return (
    <span
      ref={sample}
      className={cx('medo-color-swatch__sample', ground === 'light' && 'medo-color-swatch--on-light')}
      style={{ '--_color': color } as CSSProperties}
      aria-hidden="true"
    >
      <span className="medo-color-swatch__icon">
        <Check />
      </span>
    </span>
  );
}

/** One color of a ColorSwatchPicker. */
export function ColorSwatchPickerItem({ color, colorName, isDisabled }: ColorSwatchPickerItemProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const group = useContext(PickerContext);
  const parsed = read(color);
  const isNone = color.trim() === 'transparent' || parsed?.getChannelValue('alpha') === 0;
  const name = colorName ?? (isNone ? m.colorSwatch.none : parsed?.getColorName(locale)) ?? color;
  return (
    <AriaListBoxItem
      id={color}
      textValue={name}
      aria-label={name}
      isDisabled={isDisabled || group.isDisabled}
      className={cx(
        'medo-color-swatch',
        `medo-color-swatch--${group.size}`,
        `medo-color-swatch--${group.shape}`,
        isNone && 'medo-color-swatch--none',
        'medo-color-swatch-picker__item',
      )}
    >
      <PickerSample color={color} parsed={parsed} />
    </AriaListBoxItem>
  );
}
