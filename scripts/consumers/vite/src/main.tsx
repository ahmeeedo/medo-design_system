// src/main.tsx: once, at the root of the app
import { createRoot } from 'react-dom/client';
import { I18nProvider } from 'react-aria-components';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/dm-mono/400.css';
import '@med-o/design-tokens/css/tokens.css';
import '@med-o/design-tokens/css/typography.css';
import '@med-o/design-tokens/css/base.css';
import '@med-o/ui/styles.css';
import { App } from './App';

// The locale formats dates and numbers and picks the built-in texts. Same language as <html lang>.
createRoot(document.getElementById('root')!).render(
  <I18nProvider locale="en-US">
    <App />
  </I18nProvider>,
);
