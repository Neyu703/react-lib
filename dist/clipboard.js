/** Copies through a hidden, selected field. Used when the clipboard API is missing or refused (plain HTTP addresses). */
function copyWithSelection(text) {
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.position = "fixed";
    field.style.opacity = "0";
    const focused = document.activeElement;
    document.body.appendChild(field);
    try {
        field.focus();
        field.select();
        if (!document.execCommand("copy"))
            throw new Error("Kopieren nicht möglich.");
    }
    finally {
        field.remove();
        focused?.focus();
    }
}
/** Puts `text` on the clipboard; rejects when neither the clipboard API nor the fallback works. */
export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    }
    catch {
        copyWithSelection(text);
    }
}
