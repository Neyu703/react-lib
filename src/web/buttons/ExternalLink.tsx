import type { ExternalLinkContract } from "../../shared/contracts.js";

/** Underlined text that opens a page outside the app, in a new tab. */
export function ExternalLink({ href, children, className }: ExternalLinkContract & { className?: string }) {
  return (
    <a className={["external-link", className].filter(Boolean).join(" ")} href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
