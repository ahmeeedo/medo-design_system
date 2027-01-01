/**
 * Visual regression: after every story test, compare a screenshot with the reference in __screenshots__/.
 * Only in the projects “visual” and “visual-dark” (npm run test:visual; vitest.config.ts adds this file there). References are created in CI only
 * (GitHub workflow “Update screenshots”), because fonts render slightly differently on every OS.
 *
 * Skipped: stories hidden from the docs (tagged `!autodocs`, e.g. interaction tests) and stories tagged `!visual`.
 */
import { afterEach, beforeAll, beforeEach, expect, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

type StoryInContext = { id: string; tags: string[] };

// Every weight of the font before the first story: a tooltip or a menu is placed by its width, and one that was measured
// in the fallback font stood a pixel beside its place, in one run of four.
beforeAll(async () => {
  await Promise.all([...document.fonts].map((face) => face.load().catch(() => undefined)));
});

// A fixed “today”: calendars mark today and presets count from it – without this the shots change every day.
// Only Date is faked; timers run normally, so animations and play functions are not affected.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-15T10:00:00'));
});

afterEach(async (context) => {
  vi.useRealTimers();
  const story = (context as unknown as { story?: StoryInContext }).story;
  if (!story || context.task.result?.state === 'fail') return;
  // `!tag` removes a tag: test-only stories lack `autodocs`, opted-out stories lack `visual` (set in preview.ts).
  if (!story.tags.includes('autodocs') || !story.tags.includes('visual')) return;

  // Same frame for every story: at least one viewport high, so overlays (dialogs, sheets) are inside the shot.
  document.body.style.minBlockSize = '100vh';
  await document.fonts.ready;
  // The mouse stays where the last test left it and could hover a button in this story: park it in the corner.
  const corner = document.createElement('div');
  // On top of everything: a sticky header or table head must not take the pointer (Playwright checks that).
  // lint-tokens-ignore: test setup, a 1 px target for the pointer – not part of the UI.
  corner.style.cssText = 'position: fixed; inset: 0 auto auto 0; z-index: 2147483647; inline-size: 1px; block-size: 1px;';
  // A name of its own: without it the target is looked up by its place in the body, which changes when a menu or a tooltip
  // of the story closes in that moment, and the test waits until it fails.
  corner.dataset.testid = 'pointer-corner';
  document.body.append(corner);
  await userEvent.hover(corner);

  try {
    // Component as folder, story as file: light/components-actions-button/variants.png
    await expect.element(page.elementLocator(document.body)).toMatchScreenshot(story.id.replace('--', '/'), {
      screenshotOptions: { animations: 'disabled', caret: 'hide' },
    });
  } finally {
    // The target stays until the shot is taken: without it the pointer would rest on whatever the story has in
    // its corner, and a part with a tooltip there would show it.
    corner.remove();
  }
});
