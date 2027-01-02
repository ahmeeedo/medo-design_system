## What and why

<!-- One or two sentences. Link the issue if there is one. -->

## Checks

- [ ] `npm test` is green
- [ ] Changeset added (`npm run changeset`), or not needed: docs, CI or tests only
- [ ] Screenshots: changed on purpose, workflow **Update screenshots** run on this branch

<details>
<summary><strong>Checklist for Stable</strong>, only when this pull request makes a component Stable</summary>

Every point must hold ([Component status](https://design.med-o.de/docs/overview/component-status)).

**Design**
- [ ] Component in the design library, built on the tokens, with variants and states as in code
- [ ] Only tokens: no hard-coded colors or sizes (`npm run lint`, also in CI)

**Behavior**
- [ ] Behavior and semantics from React Aria Components
- [ ] A story for every state: default, hover, pressed, focus, disabled, and also invalid, read-only, pending, empty where they apply
- [ ] Everything works with the keyboard; the keys are in the texts for the docs site (`a11y.keyboard`)

**Tests**
- [ ] axe finds nothing in Light and Dark
- [ ] Interaction test for every interactive behavior; green in Chromium, WebKit and Firefox
- [ ] Screenshot references for every documented story, Light and Dark

**Content**
- [ ] Built-in texts in English and German; components with texts run in German too (tag `locale-de`)
- [ ] Works at 320 px and with long content

**Docs**
- [ ] Playground and examples in Storybook; Usage, Accessibility and Styling for the docs site
- [ ] Every prop has a description (CI job `docs`)

**API**
- [ ] No breaking change in the last two minor releases

**Screen readers**
- [ ] Tested with NVDA (Windows), VoiceOver (iPhone) and TalkBack (Android) following the test script
- [ ] Result on the Accessibility tab: “Tested with … on …”
- [ ] Tag changed to `status:stable`, README table updated

</details>
