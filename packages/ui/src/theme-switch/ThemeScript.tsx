/** The key under which the choice of the theme is kept in the browser, unless another one is given. */
export const THEME_STORAGE_KEY = 'medo-theme';

/**
 * What runs before the first paint: it reads the kept choice and sets `data-theme` on the page. For a page that
 * cannot render a component into its head, such as a plain HTML file.
 *
 * @param storageKey The key under which the choice is kept. Use the same one for every Theme Switch of the site.
 */
export const themeScript = (storageKey: string = THEME_STORAGE_KEY) =>
  `(function(){try{var t=localStorage.getItem(${JSON.stringify(storageKey)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export interface ThemeScriptProps {
  /** The key under which the choice is kept. Use the same one for every Theme Switch of the site. */
  storageKey?: string;
  /** The nonce of the page, where a content security policy asks for one. */
  nonce?: string;
}

/**
 * Theme Script – sets the theme people chose before the page is painted, so it never shows in the wrong theme first.
 * Put it into the head of the page; the `html` element needs `suppressHydrationWarning`, because the script may set
 * `data-theme` before React starts. It renders on the server and brings no JavaScript of React with it.
 */
export function ThemeScript({ storageKey = THEME_STORAGE_KEY, nonce }: ThemeScriptProps) {
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript(storageKey) }} />;
}
