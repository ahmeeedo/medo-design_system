'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ColorArea,
  ColorSlider,
  ColorThumb,
  Dialog as AriaDialog,
  DialogTrigger,
  Input as AriaInput,
  Popover as AriaPopover,
  SliderTrack,
  TextField as AriaTextField,
  parseColor,
  useLocale,
  type Color,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { Palette } from 'lucide-react';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { Button } from '../button/Button';
import { ColorSwatch, ColorSwatchPicker, ColorSwatchPickerItem } from '../color-swatch/ColorSwatch';
import { clearErrorWhenValid, FieldFooter, FieldLabel } from '../field/Field';
import { useMessages } from '../i18n/I18n';
import { NumberField } from '../number-field/NumberField';
import { InputAction, TextField, type InputSize } from '../text-field/TextField';
import { ToggleButton, ToggleButtonGroup } from '../toggle-button/ToggleButton';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';

// lint-tokens-disable: the colors in this file are sample values in the texts of the props, not colors of the UI.

/** A color to offer in the panel: its value, or the value with a name for screen readers. */
export type ColorFieldSwatch = string | { color: string; colorName?: string };

export interface ColorFieldProps
  extends Omit<
      AriaTextFieldProps,
      'children' | 'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'pattern' | 'minLength' | 'maxLength'
    >,
    RefProp<HTMLDivElement> {
  /** Visible label. Says what the color is for, such as “Theme color”. */
  label?: ReactNode;
  /** Helper text below the field. */
  description?: ReactNode;
  /** Message when the field is invalid. Without it the field says how to enter a color. */
  errorMessage?: ReactNode;
  /** A sample value in the empty field, such as `#000000`. It is no label: say in `label` what the color is for. */
  placeholder?: string;
  /** The color as hex, such as `#7139BF`; with transparency `#7139BF80`. An empty text means no color. */
  value?: string;
  /** The color the field starts with, when the app does not hold the value. */
  defaultValue?: string;
  /** Called with the new color as hex, or with an empty text when the field is emptied. */
  onChange?: (color: string) => void;
  /** sm 32, md 40, lg 48 px. On a phone always 48 px. */
  size?: InputSize;
  /** Adds a slider and a field for how see-through the color is. The value then has two more digits, such as `#7139BF80`. */
  allowsTransparency?: boolean;
  /** Colors to offer below the fields of the panel, such as the colors of a brand. Up to twelve work well. */
  swatches?: ColorFieldSwatch[];
  /** Label of the offered colors, such as “Brand colors”. */
  swatchesLabel?: ReactNode;
  /** auto: popover on a computer, Bottom Sheet below 640 px. popover and sheet set one of the two. */
  overlay?: 'auto' | 'popover' | 'sheet';
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

type Format = 'hex' | 'rgb' | 'hsl';
const CHANNELS = {
  rgb: [
    ['R', 'red'],
    ['G', 'green'],
    ['B', 'blue'],
  ],
  hsl: [
    ['H', 'hue'],
    ['S', 'saturation'],
    ['L', 'lightness'],
  ],
} as const;

/** A color with three or four hex digits. While people type it is the start of a longer one. */
const SHORT_HEX = /^#?[0-9a-f]{3,4}$/i;
/** A line of CSS as it is copied, such as “color: #112233;”: only its value counts. */
const withoutProperty = (text: string) =>
  text
    .trim()
    .replace(/^[a-z-][\w-]*\s*:\s*/i, '')
    .replace(/\s*;$/, '');

/**
 * rgb() and hsl() as CSS writes them today, `rgb(113 57 191 / 50%)`, in the form with commas that React Aria reads.
 * Anything else comes back as it is.
 */
function withCommas(text: string) {
  const [, name, inside] = text.match(/^(rgb|hsl)a?\((.*)\)$/i) ?? [];
  if (!name) return text;
  const parts = inside.trim().split(inside.includes(',') ? /\s*,\s*/ : /\s*\/\s*|\s+/);
  const isHsl = name.toLowerCase() === 'hsl';
  const values = parts.map((part, i) => {
    const number = part.endsWith('%') ? Number(part.slice(0, -1) || NaN) : undefined;
    if (i === 3) return number === undefined ? part.replace(/^\./, '0.') : String(number / 100);
    if (!isHsl) return number === undefined ? part : String(Math.round(number * 2.55));
    return i === 0 ? part.replace(/deg$/i, '') : number === undefined ? `${part}%` : part;
  });
  return `${name.toLowerCase()}${values.length === 4 ? 'a' : ''}(${values.join(', ')})`;
}

/** What people typed or pasted as a color, or null. Hex also without “#”; rgb() and hsl() as CSS writes them. */
function toColor(text: string | undefined | null): Color | null {
  const value = withoutProperty(text ?? '');
  if (!value) return null;
  try {
    return parseColor(/^[0-9a-f]{3,8}$/i.test(value) ? `#${value}` : withCommas(value));
  } catch {
    return null;
  }
}

/** The value of the field: six digits, or eight when the color is see-through and the field allows it. */
const toHex = (color: Color | null, alpha: boolean) => (!color ? '' : alpha && color.getChannelValue('alpha') < 1 ? color.toString('hexa') : color.toString('hex'));

/** The panel starts here when the field is empty. Nothing is set until people choose. */
const START = parseColor('hsb(0, 100%, 100%)');

/**
 * A color as text with a sample, and a panel to choose it by eye: an area for saturation and brightness, a slider for
 * the hue, fields for Hex, RGB or HSL, and colors to pick from. A popover on a computer, a Bottom Sheet on a phone.
 */
export function ColorField({
  label,
  description,
  errorMessage,
  placeholder,
  value,
  defaultValue,
  onChange,
  size = 'md',
  allowsTransparency = false,
  swatches,
  swatchesLabel,
  overlay = 'auto',
  name,
  form,
  className,
  ...props
}: ColorFieldProps) {
  const m = useMessages();
  const t = m.colorField;
  const mobile = useMediaQuery(MOBILE_QUERY);
  const sheet = overlay === 'sheet' || (overlay === 'auto' && mobile);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // The value as the app gives it, or as the field holds it.
  const [own, setOwn] = useState(defaultValue ?? '');
  const given = value ?? own;
  const parsed = useMemo(() => toColor(given), [given]);
  // The color the panel works on. It keeps what a hex value cannot: the hue of black, white and gray.
  const [working, setWorking] = useState<Color | null>(parsed);
  const color = working && parsed && toHex(working, true) === toHex(parsed, true) ? working : parsed;
  const hex = toHex(color, allowsTransparency);

  // What people type. null: the field shows the value. The text stays as typed until the field is left.
  const [draft, setDraft] = useState<string | null>(null);
  const [seen, setSeen] = useState(given);
  const focused = useRef(false);
  if (seen !== given) {
    // A new value from outside or from the panel replaces what was typed. While people type, their text stays.
    setSeen(given);
    if (!focused.current) setDraft(null);
  }

  const commit = (next: Color | null) => {
    setWorking(next);
    const nextHex = toHex(next, allowsTransparency);
    if (nextHex === hex) return;
    setOwn(nextHex);
    onChange?.(nextHex);
  };

  const type = (text: string) => {
    setDraft(text);
    const typed = toColor(text);
    // A whole color applies while people type; a part of one waits. Three digits can be either, until the field is left.
    if ((typed && !SHORT_HEX.test(withoutProperty(text))) || !text.trim()) commit(typed);
  };
  /** When people are done typing: a color applies and shows as its value. Anything else stays as typed and gets the message. */
  const settle = () => {
    if (draft === null) return;
    const typed = toColor(draft);
    if (!typed && draft.trim()) return;
    commit(typed);
    setDraft(null);
  };
  const fromPanel = (next: Color) => {
    setDraft(null);
    commit(next);
  };

  const title = typeof label === 'string' ? label : (props['aria-label'] ?? t.open);
  const panel = <ColorPanel color={color ?? START} onChange={fromPanel} large={sheet} allowsTransparency={allowsTransparency} swatches={swatches} swatchesLabel={swatchesLabel} />;

  return (
    <AriaTextField
      {...props}
      // React Aria finds the messages of the server by this name. The form gets the value from the hidden input below.
      name={name}
      form={form}
      value={draft ?? hex}
      onChange={type}
      // false counts as not set, so the field can still report a text that is no color.
      isInvalid={props.isInvalid || undefined}
      // A text that is no color is invalid as a field of a form is: the message shows when the field is left, and the form is not sent.
      validate={(text) => (text.trim() && !toColor(text) ? t.invalid : (props.validate?.(text) ?? null))}
      className={cx('medo-field', 'medo-color-field', className)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') settle();
        props.onKeyDown?.(event);
      }}
    >
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <div ref={box} className={cx('medo-input', `medo-input--${size}`)}>
          {/* Shows the color beside its value; the value names it. */}
          <span className="medo-input__icon medo-color-field__sample" aria-hidden="true">
            <ColorSwatch color={color ? color.toString('css') : 'transparent'} size="xs" />
          </span>
          <AriaInput
            className="medo-input__control medo-color-field__control"
            // No name: the text as it is typed is not what the form sends.
            name=""
            placeholder={placeholder}
            onInput={clearErrorWhenValid}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            onFocus={() => (focused.current = true)}
            onBlur={() => {
              focused.current = false;
              settle();
            }}
          />
          {!props.isReadOnly && <InputAction icon={<Palette />} aria-label={t.open} isDisabled={props.isDisabled} />}
        </div>
        {sheet ? (
          <BottomSheet
            title={title}
            isDismissable={false}
            className="medo-color-sheet"
            footer={(close) => (
              <Button variant="primary" size="lg" onPress={close}>
                {m.common.done}
              </Button>
            )}
          >
            {panel}
          </BottomSheet>
        ) : (
          <AriaPopover triggerRef={box} placement="bottom start" offset={8} containerPadding={16} className="medo-popover medo-popover--fit medo-color-popover">
            <AriaDialog aria-label={title} className="medo-popover__dialog">
              <div className="medo-popover__body">{panel}</div>
            </AriaDialog>
          </AriaPopover>
        )}
      </DialogTrigger>
      <FieldFooter description={description} errorMessage={errorMessage} />
      {name && <input type="hidden" name={name} form={form} value={hex} disabled={props.isDisabled} />}
    </AriaTextField>
  );
}

interface ColorPanelProps extends Pick<ColorFieldProps, 'allowsTransparency' | 'swatches' | 'swatchesLabel'> {
  color: Color;
  onChange: (color: Color) => void;
  /** In a Bottom Sheet: larger thumbs and fields for fingers. */
  large: boolean;
}

/** The panel of a Color Field: area, sliders, the value in a format, and colors to pick from. */
function ColorPanel({ color, onChange, large, allowsTransparency, swatches, swatchesLabel }: ColorPanelProps) {
  const t = useMessages().colorField;
  const { locale } = useLocale();
  const [format, setFormat] = useState<Format>('hex');
  const size = large ? 'lg' : 'md';
  const hsb = color.toFormat('hsb');
  const hex = color.toString('hex');

  // The hex field of the panel: the text stays as typed until it is a color or the field is left.
  const [draft, setDraft] = useState<string | null>(null);
  const takeHex = (typed: Color | null) => typed && onChange(typed.toFormat('hsb').withChannelValue('alpha', color.getChannelValue('alpha')));
  const typeHex = (text: string) => {
    setDraft(text);
    if (!SHORT_HEX.test(withoutProperty(text))) takeHex(toColor(text));
  };
  /** Three digits count when people are done typing, as in the field itself. */
  const settleHex = () => {
    if (draft !== null && SHORT_HEX.test(withoutProperty(draft))) takeHex(toColor(draft));
    setDraft(null);
  };

  /** A field for one part of the color. The letter is its label; screen readers also hear the name of the part. */
  const part = (letter: string, name: string, shown: number, max: number, set: (value: number) => void) => (
    <NumberField
      key={letter}
      size={size}
      label={
        <>
          {letter}
          <span className="medo-visually-hidden"> {name}</span>
        </>
      }
      value={Math.round(shown)}
      minValue={0}
      maxValue={max}
      onChange={(next) => Number.isFinite(next) && next !== Math.round(shown) && set(next)}
    />
  );
  const alpha = allowsTransparency && part('A', hsb.getChannelName('alpha', locale), color.getChannelValue('alpha') * 100, 100, (next) => onChange(color.withChannelValue('alpha', next / 100)));

  return (
    <div className={cx('medo-color-panel', large && 'medo-color-panel--lg')}>
      <ColorArea className="medo-color-area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" value={hsb} onChange={onChange}>
        <ColorThumb className="medo-color-thumb" />
      </ColorArea>
      <ColorSlider className="medo-color-slider" colorSpace="hsb" channel="hue" value={hsb} onChange={onChange}>
        <SliderTrack className="medo-color-slider__track">
          <ColorThumb className="medo-color-thumb" />
        </SliderTrack>
      </ColorSlider>
      {allowsTransparency && (
        <ColorSlider className="medo-color-slider medo-color-slider--alpha" colorSpace="hsb" channel="alpha" value={hsb} onChange={onChange}>
          <SliderTrack className="medo-color-slider__track">
            <ColorThumb className="medo-color-thumb" />
          </SliderTrack>
        </ColorSlider>
      )}
      <ToggleButtonGroup
        variant="segmented"
        size={large ? 'lg' : 'md'}
        fullWidth
        aria-label={t.format}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[format]}
        onSelectionChange={(keys) => {
          setDraft(null);
          setFormat([...keys][0] as Format);
        }}
      >
        <ToggleButton id="hex">{t.hex}</ToggleButton>
        <ToggleButton id="rgb">RGB</ToggleButton>
        <ToggleButton id="hsl">HSL</ToggleButton>
      </ToggleButtonGroup>
      <div className="medo-color-panel__value">
        {format === 'hex' ? (
          <TextField className="medo-color-panel__hex" size={size} label={t.hex} value={draft ?? hex} onChange={typeHex} onBlur={settleHex} onKeyDown={(event) => event.key === 'Enter' && settleHex()} spellCheck="false" />
        ) : (
          CHANNELS[format].map(([letter, channel]) => {
            const inFormat = color.toFormat(format);
            const { maxValue } = inFormat.getChannelRange(channel);
            return part(letter, inFormat.getChannelName(channel, locale), inFormat.getChannelValue(channel), maxValue, (next) => onChange(inFormat.withChannelValue(channel, next)));
          })
        )}
        {alpha}
      </div>
      {swatches && swatches.length > 0 && (
        <ColorSwatchPicker
          label={swatchesLabel ?? t.swatches}
          size="sm"
          value={hex}
          onChange={(next) => onChange(parseColor(next).toFormat('hsb').withChannelValue('alpha', color.getChannelValue('alpha')))}
        >
          {swatches.map((swatch) => {
            const item = typeof swatch === 'string' ? { color: swatch } : swatch;
            // The picker marks the chosen color by its value: give each color as the hex value the panel compares with.
            const itemHex = toColor(item.color)?.toString('hex') ?? item.color;
            return <ColorSwatchPickerItem key={itemHex} color={itemHex} colorName={item.colorName} />;
          })}
        </ColorSwatchPicker>
      )}
    </div>
  );
}
