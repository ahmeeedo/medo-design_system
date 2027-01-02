/**
 * The component page (styles: .storybook/preview.css): the name with its status, the Playground with the props, then
 * every variant with its code. Guidelines, accessibility and styling live on the docs site; the page links there.
 * The data for that site stays in the story files (parameters.medo) and goes into @med-o/ui/manifest.json.
 */
import type { PropsWithChildren, ReactNode } from 'react';
import { useContext, useEffect, useState } from 'react';
import type { DocsContextProps } from 'storybook/internal/types';
import { Canvas, DocsContainer, DocsContext, useOf } from '@storybook/addon-docs/blocks';
import { Badge, Link, OnThisPage } from '@med-o/ui';
import { themes, type Mode } from '../../.storybook/theme';
import { STATUS, statusOf } from '../../.storybook/status';
import { PropsTable } from './PropsTable';

const docsUrl = 'https://design.med-o.de';
/** The Figma library; parameters.medo.figma holds a node id in it. */
const figmaUrl = 'https://www.figma.com/design/vOTfMtcpCwAJjuSZUkfpfj/med.o-Design-System';

/** The docs page of a component by its name: “Date & Time” → /docs/components/date-and-time. */
export const componentDocsHref = (name: string) => `${docsUrl}/docs/components/${name.toLowerCase().replaceAll('&', 'and').replace(/\s+/g, '-')}`;

type Section = { id: string; label: string };

/** “On this page” in two looks: in the header below 68rem, sticky beside the page from there. Only one is displayed. */
function DocToc({ items, variant }: { items: Section[]; variant: 'box' | 'rail' }) {
  return <OnThisPage items={items} variant={variant === 'rail' ? 'rail' : 'disclosure'} className={`doc-toc doc-toc--${variant}`} />;
}

function DocSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="doc-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="medo-text-heading-xl">
        {/* Target of “On this page” */}
        <span id={id} tabIndex={-1} className="doc-anchor" />
        {title}
      </h2>
      <div className="doc-body">{children}</div>
    </section>
  );
}

/** Docs page for every story file with the tag “autodocs”. */
export function ComponentDocsPage() {
  const { csfFile, preparedMeta } = useOf('meta', ['meta']);
  const context = useContext(DocsContext);
  const [primary, ...variants] = context.componentStoriesFromCSFFile(csfFile).filter((s) => s.tags?.includes('autodocs'));
  const path = preparedMeta.title.split('/');
  const name = path.at(-1)!;
  const isComponent = path[0] === 'Components';
  const status = statusOf(preparedMeta.tags);
  const figma = (preparedMeta.parameters.medo as { figma?: string } | undefined)?.figma;
  const sections = [
    ...(primary ? [{ id: 'playground', label: 'Playground', story: primary }] : []),
    ...variants.map((story) => ({ id: `variant-${story.id.split('--')[1]}`, label: story.name, story })),
  ];

  return (
    // sb-unstyled keeps Storybook's default docs typography away; preview.css styles the page.
    <div className="medo-doc medo-doc--toc sb-unstyled">
      {/* First in the DOM, so keyboard users reach it right after the page title; shown on the right. */}
      <DocToc items={sections} variant="rail" />
      <div className="doc-main">
        <header className="doc-header">
          <div className="doc-title">
            <h1 className="medo-text-display-lg">{name}</h1>
            {status ? (
              <Badge tone={STATUS[status].tone} size="sm">
                {STATUS[status].label}
              </Badge>
            ) : null}
          </div>
          {isComponent ? (
            <div className="doc-links">
              <Link href={componentDocsHref(name)} target="_blank" external>
                Guidelines and accessibility
              </Link>
              {figma ? (
                <Link href={`${figmaUrl}?node-id=${figma.replace(':', '-')}`} target="_blank" external>
                  Figma
                </Link>
              ) : null}
            </div>
          ) : null}
          <DocToc items={sections} variant="box" />
        </header>
        {sections.map(({ id, label, story }) => (
          <DocSection key={id} id={id} title={label}>
            <Canvas of={story.moduleExport} />
            {story === primary ? <PropsTable of={story.moduleExport} /> : null}
          </DocSection>
        ))}
      </div>
    </div>
  );
}

/* ---------- docs container: whole page follows Light / Dark ---------- */

export function MedoDocsContainer({ context, children }: PropsWithChildren<{ context: DocsContextProps }>) {
  // The theme switch sets data-theme on <html> (see .storybook/theme.ts); the docs blocks follow it.
  const read = (): Mode => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  const [mode, setMode] = useState(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setMode(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <DocsContainer context={context} theme={themes[mode]}>
      {children}
    </DocsContainer>
  );
}
