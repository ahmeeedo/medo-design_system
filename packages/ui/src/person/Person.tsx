'use client';

import type { CSSProperties, PointerEvent, ReactNode, Ref } from 'react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Avatar, type AvatarProps } from '../avatar/Avatar';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export interface PersonProps extends RootProps<HTMLElement> {
  /** The full name of the person or the organization. The initials and their color come from it. */
  name: string;
  /** One short fact below the name: a role, an address, a time. The small size has no room for it. */
  description?: ReactNode;
  /** `sm`: picture of 24 px and one line, for a table row or a menu. `md`: 32 px. `lg`: 40 px. */
  size?: 'sm' | 'md' | 'lg';
  /** The address of a photo. Without one, or when it fails to load, the picture shows the initials. */
  src?: AvatarProps['src'];
  /** `circle` for a person, `square` for an organization, a team or a workspace. */
  shape?: AvatarProps['shape'];
  /** A stable id, such as the user id, for the color of the initials. It keeps the color when the name changes. */
  colorKey?: AvatarProps['colorKey'];
  /** A small sign on the picture that says whether the person is there, with a shape for each status. Screen readers hear it after the name. */
  status?: AvatarProps['status'];
  /** Your own words for the status, read after the name. */
  statusLabels?: AvatarProps['statusLabels'];
  /** Makes the whole person one link, to a profile for example. */
  href?: AriaLinkProps['href'];
  /** Where the link opens, such as `_blank` for a new tab. */
  target?: AriaLinkProps['target'];
  /** The relation of the link, such as `noreferrer`. */
  rel?: AriaLinkProps['rel'];
  /** Called when the link is pressed. */
  onPress?: AriaLinkProps['onPress'];
  className?: string;
  style?: CSSProperties;
}

/** A name that is cut off shows in full when the pointer rests on it. */
function showWhole(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  if (el.scrollWidth > el.clientWidth) el.title = el.textContent ?? '';
  else el.removeAttribute('title');
}

/**
 * Person – a person in one line of an interface: the Avatar, the name and a second line when it helps. The picture is
 * decoration beside the name. With `href` the whole person is one link.
 */
export function Person({ name, description, src, shape, colorKey, status, statusLabels, size = 'md', href, target, rel, onPress, className, style, ...props }: PersonProps) {
  const m = useMessages();
  const statusText = status ? (statusLabels?.[status] ?? m.avatar.status[status]) : undefined;
  const classes = cx('medo-person', `medo-person--${size}`, href != null && 'medo-person--link', className);
  const content = (
    <>
      <Avatar name={name} src={src} shape={shape} colorKey={colorKey} status={status} size={size} decorative />
      <span className="medo-person__text">
        <span className="medo-person__name" onPointerEnter={showWhole}>
          {name}
          {/* The sign on the picture has no words. Screen readers hear them with the name. */}
          {statusText && <span className="medo-visually-hidden">, {statusText}</span>}
        </span>
        {description != null && size !== 'sm' && (
          <span className="medo-person__description" onPointerEnter={showWhole}>
            {description}
          </span>
        )}
      </span>
    </>
  );
  if (href != null) {
    return (
      <AriaLink {...props} ref={props.ref as Ref<HTMLAnchorElement>} href={href} target={target} rel={rel} onPress={onPress} className={classes} style={style}>
        {content}
      </AriaLink>
    );
  }
  return (
    <span {...props} className={classes} style={style}>
      {content}
    </span>
  );
}
