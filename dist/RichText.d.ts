export type RichTextProps = {
    /** Text in a small Markdown subset: **bold**, *italic* or _italic_, `code`, lists ("- " or "1. "), line breaks. */
    text: string;
    className?: string;
};
/**
 * Renders a small, safe Markdown subset as React elements (never as HTML, so nothing in the text can inject markup):
 * paragraphs (a single line break stays a line break), **bold**, *italic*, `code`, bullet and numbered lists.
 */
export declare function RichText({ text, className }: RichTextProps): import("react").JSX.Element;
