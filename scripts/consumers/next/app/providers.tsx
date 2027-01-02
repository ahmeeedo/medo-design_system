// app/providers.tsx: React context needs a client component
'use client';
import { I18nProvider } from 'react-aria-components';

export function Providers({ children }: { children: React.ReactNode }) {
  // The locale formats dates and numbers and picks the built-in texts. Same language as <html lang>.
  return <I18nProvider locale="en-US">{children}</I18nProvider>;
}
