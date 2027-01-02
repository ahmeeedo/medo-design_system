'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Globe, MapPin, Play } from 'lucide-react';
import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { IconTile } from '../empty-state/EmptyState';
import { Link } from '../link/Link';
import { cx } from '../utils/cx';
import { type RootProps, useMergedRef } from '../utils/rootProps';
import { observeSize } from '../utils/observeSize';
import type { ImageRatio } from './Image';
import { en, useMessages, type Messages } from '../i18n/I18n';

export type EmbedType = 'video' | 'map' | 'generic';

export interface EmbedTexts {
  title: string;
  /** Default size: who provides it and what is sent. */
  body: string;
  /** Compact size (< 480 px). */
  bodyCompact: string;
  load: string;
  remember: string;
  privacy: string;
}

/**
 * Texts per type. provider: the service (“Example Video”) · company: who runs it, when it differs (“Example Inc.”).
 * `messages`: the language (default English); the component passes the current one.
 */
export function defaultEmbedTexts(type: EmbedType, provider?: string, company?: string, messages: Messages = en): EmbedTexts {
  const to = company ?? provider;
  const e = messages.embed[type];
  return {
    title: e.title,
    body: e.body(provider, to),
    bodyCompact: e.bodyCompact(provider, company, to),
    load: e.load,
    remember: e.remember(provider),
    privacy: messages.embed.privacy,
  };
}

const icons = { video: <Play />, map: <MapPin />, generic: <Globe /> };

export interface EmbedConsentProps extends RootProps<HTMLDivElement> {
  /** Kind of content: sets the icon and the texts. */
  type?: EmbedType;
  /** Name of the service that provides the content (“Example Video”). */
  provider?: string;
  /** Who receives the data, when it differs from the service (“Example Inc.”). */
  company?: string;
  /** The embed URL, requested only after consent. Prefer the privacy-friendly embed URL of the service, if it offers one. */
  src: string;
  /** Required: names the iframe (“Video: Product tour”). */
  title: string;
  /** Ratio of the final embed. The placeholder may grow so text never clips. */
  ratio?: Exclude<ImageRatio, 'original'>;
  /** The provider's privacy policy (or your own). */
  privacyHref: string;
  /** Stored consent from the consent manager: the embed loads at once. */
  isConsented?: boolean;
  /** “Load” was pressed. `remember` is true when “Always load …” was checked: store it per provider in the consent manager. */
  onConsent?: (remember: boolean) => void;
  /** iframe permissions, e.g. “autoplay; encrypted-media; picture-in-picture; fullscreen”. */
  allow?: string;
  /**
   * Restricts what the embed may do in the page (`sandbox` of the iframe), e.g. “allow-scripts allow-same-origin
   * allow-presentation” for a video. Without it the embed may also open windows and navigate the page.
   */
  sandbox?: string;
  /** Own texts. Default: built-in texts for the type. */
  texts?: Partial<EmbedTexts>;
  className?: string;
}

/**
 * Embed consent – two-click placeholder for third-party embeds.
 * Nothing loads from the provider – not even a thumbnail – until the user clicks. Then the iframe replaces the
 * placeholder in place and takes the focus. Compact below 480 px width (measured on the component).
 */
export function EmbedConsent({
  type: typeProp,
  provider,
  company,
  src,
  title,
  ratio = '16:9',
  privacyHref,
  isConsented,
  onConsent,
  allow,
  sandbox,
  texts,
  className,
  ref: refProp,
  ...props
}: EmbedConsentProps) {
  const m = useMessages();
  const type = typeProp ?? 'generic';
  const t = { ...defaultEmbedTexts(type, provider, company, m), ...texts };
  const ref = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(ref, refProp);
  const frame = useRef<HTMLIFrameElement>(null);
  const [clicked, setClicked] = useState(false);
  const [remember, setRemember] = useState(false);
  const [compact, setCompact] = useState(false);
  const loaded = isConsented || clicked;

  // Default from 480 px width, Compact below – the component's own width, not the viewport.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || loaded) return;
    const measure = () => setCompact(el.clientWidth < 480);
    measure();
    return observeSize(el, measure);
  }, [loaded]);

  // After the click the iframe takes the focus, so keyboard users land in the content. Firefox ignores focus() on an
  // iframe that has not loaded yet, so it is tried again on load – only while the focus is still lost (the button is
  // gone), never taken from somewhere the user moved it to.
  const focusFrame = () => {
    const active = document.activeElement;
    if (!active || active === document.body) frame.current?.focus();
  };
  useEffect(() => {
    if (clicked) frame.current?.focus();
  }, [clicked]);

  const style = { aspectRatio: (ratio ?? '16:9').replace(':', ' / ') };

  if (loaded) {
    return (
      <div {...props} ref={mergedRef} className={cx('medo-embed', 'medo-embed--loaded', className)} style={style}>
        <iframe
          ref={frame}
          src={src}
          title={title}
          allow={allow}
          sandbox={sandbox}
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          loading={clicked ? undefined : 'lazy'}
          onLoad={clicked ? focusFrame : undefined}
          className="medo-embed__frame"
        />
      </div>
    );
  }

  return (
    <div {...props} ref={mergedRef} role="region" aria-label={title} className={cx('medo-embed', compact && 'medo-embed--compact', className)} style={style}>
      {!compact && (
        <IconTile size="sm" tone="raised">
          {icons[type]}
        </IconTile>
      )}
      <div className="medo-embed__content">
        <p className="medo-embed__title">{t.title}</p>
        <p className="medo-embed__body">{compact ? t.bodyCompact : t.body}</p>
      </div>
      <div className="medo-embed__actions">
        <Button
          size={compact ? 'sm' : 'md'}
          onPress={() => {
            onConsent?.(remember);
            setClicked(true);
          }}
        >
          {t.load}
        </Button>
        <Link variant="standalone" size={compact ? 'sm' : 'md'} href={privacyHref}>
          {t.privacy}
        </Link>
      </div>
      {!compact && (
        <Checkbox isSelected={remember} onChange={setRemember}>
          {t.remember}
        </Checkbox>
      )}
    </div>
  );
}
