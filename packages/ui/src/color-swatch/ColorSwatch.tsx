'use client';

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { Button as AriaButton, parseColor, useLocale, type Color } from 'react-aria-components';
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
  /** The size of the sample: 16, 24, 32 or 40 px. A sample in `stacked` layout fills its place instead. */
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
  // The ground of a token or of a color with transparency is known only in the browser.
  const [measured, setMeasured] = useState<'dark' | 'light' | null>(null);
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const parsed = read(color);
  const known = parsed && parsed.getChannelValue('alpha') === 1 ? groundOf(parsed) : null;
  const ground = known ?? measured ?? 'dark';
  /** Reads the color as the browser resolved it, with the surface that shows through it. */
  const measure = () => {
    if (known || !sample.current) return;
    const computed = getComputedStyle(sample.current);
    const resolvedColor = read(computed.color);
    if (resolvedColor) setMeasured(groundOf(resolvedColor, read(computed.getPropertyValue('--medo-color-surface-default').trim()) ?? undefined));
  };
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
