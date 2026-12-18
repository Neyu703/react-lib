/**
 * jsdom lacks several browser APIs. This adds stand-ins for the missing ones only, so calling it
 * twice is harmless and a real implementation (or a test's own stub) is never overwritten.
 * - `<dialog>`: `show`/`showModal` set the `open` attribute, `showModal` also sets `data-modal="true"`.
 * - Pointer capture, `scrollIntoView`, and `matchMedia` (always "not matching").
 */
export function installDomStubs() {
    Element.prototype.setPointerCapture ??= () => undefined;
    Element.prototype.releasePointerCapture ??= () => undefined;
    Element.prototype.hasPointerCapture ??= () => false;
    Element.prototype.scrollIntoView ??= () => undefined;
    HTMLDialogElement.prototype.show = function show() {
        this.setAttribute("open", "");
        delete this.dataset.modal;
    };
    HTMLDialogElement.prototype.showModal = function showModal() {
        this.setAttribute("open", "");
        this.dataset.modal = "true";
    };
    HTMLDialogElement.prototype.close = function close() {
        this.removeAttribute("open");
    };
    window.matchMedia ??= (query) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
    });
}
