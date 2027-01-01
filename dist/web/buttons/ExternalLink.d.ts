import type { ExternalLinkContract } from "../../shared/contracts.js";
/** Underlined text that opens a page outside the app, in a new tab. */
export declare function ExternalLink({ href, children, className }: ExternalLinkContract & {
    className?: string;
}): import("react").JSX.Element;
