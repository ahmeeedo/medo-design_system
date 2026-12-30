import type { Color } from 'react-aria-components';

const channel = (value: number) => ((value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

/** The relative luminance of a color as WCAG 2.2 defines it. `under` shows through a color with transparency. */
function luminance(color: Color, under?: Color) {
  const top = color.toFormat('rgb');
  const alpha = top.getChannelValue('alpha');
  const below = under?.toFormat('rgb');
  const [red, green, blue] = (['red', 'green', 'blue'] as const).map((name) => top.getChannelValue(name) * alpha + (below ? below.getChannelValue(name) : 255) * (1 - alpha));
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

/**
 * Whether a color is a dark or a light ground for the text and icons on it. On a `dark` ground they take
 * `color-text-on-dark` (white), on a `light` one `color-text-on-light` (black). The answer is the one with the higher
 * contrast, so the content always has 4.5 : 1 or more. `under` is the color behind a color with transparency;
 * without it, white.
 */
export function groundOf(color: Color, under?: Color): 'dark' | 'light' {
  const ground = luminance(color, under) + 0.05;
  return 1.05 / ground >= ground / 0.05 ? 'dark' : 'light';
}
