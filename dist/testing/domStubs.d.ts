/**
 * jsdom lacks several browser APIs. This adds stand-ins for the missing ones only, so calling it
 * twice is harmless and a real implementation (or a test's own stub) is never overwritten.
 * - `<dialog>`: `show`/`showModal` set the `open` attribute, `showModal` also sets `data-modal="true"`.
 * - Pointer capture, `scrollIntoView`, and `matchMedia` (always "not matching").
 */
export declare function installDomStubs(): void;
