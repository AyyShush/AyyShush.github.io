import { type AnchorHTMLAttributes, createContext, type MouseEvent, useContext } from 'react';
import { isExternal } from '../lib/url';

/**
 * Internal links are real hrefs everywhere. The Desktop edition intercepts them to open a window
 * instead of leaving the page; the Web edition lets the browser navigate normally.
 */
export const NavigateContext = createContext<((href: string) => boolean) | null>(null);

/** True inside the Desktop edition, the only edition that runs JavaScript. */
export const useIsDesktop = () => useContext(NavigateContext) !== null;

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function AppLink({ href, onClick, children, ...rest }: Props) {
  const navigate = useContext(NavigateContext);
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    );
  }
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (navigate?.(href)) e.preventDefault();
  };
  return (
    <a href={href} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
