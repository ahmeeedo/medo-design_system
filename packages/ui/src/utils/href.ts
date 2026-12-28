/**
 * An address a press may open. Rows and tags are no `<a>` elements: React Aria builds a link and follows it, so React's
 * own block of `javascript:` addresses never sees it. An address that would run code is dropped, and the row does
 * nothing instead. Relative addresses and every other scheme (https, mailto, tel, an app of its own) stay as they are.
 */
export function safeHref<T extends string | undefined>(href: T): T | undefined {
  // Browsers skip control characters and spaces in front of and inside the scheme.
  // eslint-disable-next-line no-control-regex
  return href && /^(javascript|data|vbscript):/i.test(href.replace(/[\u0000-\u0020]/g, '')) ? undefined : href;
}

/** `rel` of a link in a new tab: the page it opens gets no access to this one. */
export const safeRel = (target: string | undefined, rel: string | undefined) => rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined);
