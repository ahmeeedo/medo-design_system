/**
 * Setup for every story test (all Vitest projects). Gives play functions what a story cannot do on its own:
 * – change the size of the browser window, e.g. to check that an open dialog survives a rotation from desktop to phone,
 * – turn on the high contrast mode of the system (forced colors), only in Chromium, which can imitate it,
 * – take a picture of an element, for what only the pixels tell, such as a focus ring that lies under something else.
 * Play functions call `resizeViewport()`, `withForcedColors()` and `pixelsInColor()` from story-helpers; in Storybook
 * itself they do nothing.
 */
import { cdp, page, server } from 'vitest/browser';
import type { TestTools } from '../../../packages/ui/src/story-helpers';

/** The part of the DevTools protocol that is needed here. Vitest leaves its type open. */
type DevTools = { send: (method: 'Emulation.setEmulatedMedia', params: { features: { name: string; value: string }[] }) => Promise<unknown> };

const tools: TestTools = {
  resize: async (width, height) => {
    await page.viewport(width, height);
  },
  forcedColors:
    server.browser === 'chromium'
      ? async (on) => {
          await (cdp() as unknown as DevTools).send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: on ? 'active' : 'none' }] });
        }
      : undefined,
  picture: async (el) => `data:image/png;base64,${await page.elementLocator(el).screenshot({ base64: true, save: false })}`,
};

(globalThis as { __medoTest?: TestTools }).__medoTest = tools;
