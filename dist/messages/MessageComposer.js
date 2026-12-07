import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
import { ACCEPTED_IMAGES, MAX_RICH_TEXT_CHARS, fetchImage, prepareMessage, readImage, } from "./draft.js";
import { GiphyAttribution, GiphyPicker, GiphySource } from "./GiphyPicker.js";
import { validGiphyKey } from "./giphy.js";
import { MessagePreview } from "./MessagePreview.js";
export function MessageComposer({ busy, label, giphyKey, locale = "de", buttonClassName, onSend }) {
    const [text, setText] = useState("");
    const [media, setMedia] = useState();
    const [reading, setReading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [imageError, setImageError] = useState("");
    const [address, setAddress] = useState("");
    const editor = useRef(null);
    const picker = useRef(null);
    const selection = useRef(null);
    const [unavailable, setUnavailable] = useState(false);
    const { message, error } = prepareMessage(text, media, locale);
    const labelFor = (german, english) => locale === "en" ? english : german;
    useLayoutEffect(() => {
        if (selection.current && editor.current) {
            editor.current.focus();
            editor.current.setSelectionRange(...selection.current);
            selection.current = null;
        }
    }, [text]);
    function format(marker) {
        const input = editor.current;
        /* v8 ignore next -- @preserve: type guard, the textarea is mounted whenever a format button is */
        if (!input)
            return;
        let start = input.selectionStart;
        let end = input.selectionEnd;
        if (marker === "- ")
            start = start === 0 ? 0 : text.lastIndexOf("\n", start - 1) + 1;
        if (marker === "- " && end > start && text[end - 1] === "\n")
            end -= 1;
        // Whole lines only: a cursor inside an existing "- " must see the marker.
        if (marker === "- ")
            end = text.indexOf("\n", end) === -1 ? text.length : text.indexOf("\n", end);
        const selected = text.slice(start, end);
        const replacement = selected.split("\n").map((line) => {
            if (marker === "- ")
                return line.startsWith("- ") ? line : `${marker}${line}`;
            if (selected === "")
                return marker.repeat(2);
            return line.replace(/^((?:- )?\s*)(\S.*?)(\s*)$/, `$1${marker}$2${marker}$3`);
        }).join("\n");
        const next = text.slice(0, start) + replacement + text.slice(end);
        if (next === text || Array.from(next).length > MAX_RICH_TEXT_CHARS)
            return;
        const from = start + marker.length;
        const to = start + replacement.length - (marker === "- " ? 0 : marker.length);
        selection.current = [from, to];
        setText(next);
    }
    function attach(files) {
        if (busy || reading || !files?.length)
            return;
        if (files.length > 1) {
            setImageError(labelFor("Hänge jeweils ein Bild an.", "Choose one image."));
            return;
        }
        const file = files[0];
        if (!file)
            return;
        void loadImage(async () => file);
    }
    async function loadImage(loadFile) {
        if (busy || reading)
            return;
        setReading(true);
        setImageError("");
        try {
            const file = await loadFile();
            setMedia({ kind: "image", attachment: await readImage(file, locale), name: file.name });
            setAddress("");
        }
        catch (reason) {
            setImageError(reason instanceof Error ? reason.message : labelFor("Die Bilddatei konnte nicht gelesen werden.", "The image could not be read."));
        }
        finally {
            setReading(false);
        }
    }
    function removeMedia() {
        setMedia(undefined);
        setImageError("");
        setUnavailable(false);
    }
    async function send() {
        if (message && await onSend(message)) {
            setText("");
            setAddress("");
            removeMedia();
        }
    }
    return (_jsxs("div", { className: "message-composer", "data-dragging": dragging, onDragOver: (event) => {
            if (Array.from(event.dataTransfer.types).some((type) => type === "Files" || type === "text/uri-list")) {
                event.preventDefault();
                event.dataTransfer.dropEffect = busy || reading ? "none" : "copy";
                setDragging(!busy && !reading);
            }
        }, onDragLeave: (event) => {
            if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
                setDragging(false);
            }
        }, onDrop: (event) => {
            setDragging(false);
            if (event.dataTransfer.files.length > 0) {
                event.preventDefault();
                attach(event.dataTransfer.files);
                return;
            }
            const url = event.dataTransfer.getData("text/uri-list").split(/\r?\n/).find((line) => line && !line.startsWith("#"));
            if (url) {
                event.preventDefault();
                void loadImage(() => fetchImage(url, locale));
            }
        }, children: [_jsxs("div", { className: "message-composer__controls", role: "group", "aria-label": labelFor("Textformatierung", "Message formatting"), children: [_jsx("button", { className: buttonClassName, type: "button", disabled: busy, onClick: () => format("**"), children: _jsx("strong", { children: labelFor("Fett", "Bold") }) }), _jsx("button", { className: buttonClassName, type: "button", disabled: busy, onClick: () => format("*"), children: _jsx("em", { children: labelFor("Kursiv", "Italic") }) }), _jsx("button", { className: buttonClassName, type: "button", disabled: busy, onClick: () => format("- "), children: labelFor("Liste", "List") })] }), _jsx("textarea", { ref: editor, "aria-label": labelFor("Nachricht", "Message"), placeholder: labelFor(`Nachricht an ${label} (erscheint nach dem nächsten Ping)`, `Message to ${label} (appears after the next ping)`), rows: 4, maxLength: MAX_RICH_TEXT_CHARS * 2, disabled: busy, value: text, onChange: (event) => setText(event.target.value) }), error && _jsx("p", { className: "banner", role: "alert", children: error }), message?.rich_text && _jsx(MessagePreview, { text: message.rich_text, locale: locale }), media?.kind === "image" && (_jsxs("div", { className: "message-composer__preview", children: [_jsx("img", { alt: labelFor(`Vorschau von ${media.name}`, "Image preview"), src: `data:${media.attachment.mime};base64,${media.attachment.data}`, onError: () => {
                            setMedia(undefined);
                            setImageError(labelFor("Für diese Datei konnte keine Bildvorschau geladen werden.", "The chosen file could not be displayed as an image."));
                        } }), _jsx("span", { children: media.name }), _jsx("button", { className: buttonClassName, type: "button", disabled: busy || reading, onClick: removeMedia, children: labelFor("Bild entfernen", "Remove image") })] })), media?.kind === "giphy" && (_jsxs("div", { className: "message-composer__preview", children: [unavailable || !media.gif.previewUrl
                        ? _jsx("span", { children: labelFor("Vorschau nicht verfügbar.", "Preview unavailable") })
                        : _jsx("img", { alt: labelFor(`Vorschau von ${media.gif.title}`, "Image preview"), src: media.gif.previewUrl, referrerPolicy: "no-referrer", onError: () => setUnavailable(true) }), _jsxs("div", { children: [_jsx("span", { children: media.gif.title }), _jsx(GiphySource, { gif: media.gif })] }), _jsx(GiphyAttribution, {}), _jsx("button", { className: buttonClassName, type: "button", disabled: busy || reading, onClick: removeMedia, children: labelFor("GIF entfernen", "Remove image") })] })), imageError && _jsx("p", { className: "banner", role: "alert", children: imageError }), reading && _jsx("span", { className: "hint", role: "status", children: labelFor("Bild wird geladen …", "Loading image …") }), _jsxs("div", { className: "message-composer__controls", children: [_jsx("input", { ref: picker, type: "file", hidden: true, "aria-label": labelFor("Bilddatei", "Image file"), accept: ACCEPTED_IMAGES, disabled: busy || reading, onChange: (event) => {
                            attach(event.currentTarget.files);
                            event.currentTarget.value = "";
                        } }), _jsx("button", { className: buttonClassName, type: "button", disabled: busy || reading, onClick: () => picker.current?.click(), children: media ? labelFor("Bild ersetzen", "Replace image") : labelFor("Bild auswählen", "Add image") }), _jsx("span", { className: "hint", children: labelFor("Oder hier ablegen · PNG, JPEG, GIF, WebP · bis 2 MiB", "Drop an image or image link into the message · max. 2 MiB") })] }), _jsxs("details", { className: "message-composer__link", children: [_jsx("summary", { children: labelFor("Bildlink einfügen", "Import image from URL") }), _jsxs("form", { className: "message-composer__controls", onSubmit: (event) => {
                            event.preventDefault();
                            void loadImage(() => fetchImage(address, locale));
                        }, children: [_jsx("input", { "aria-label": labelFor("HTTPS-Bildlink", "Image URL"), type: "url", placeholder: "https://\u2026", value: address, disabled: busy || reading, onChange: (event) => setAddress(event.target.value) }), _jsx("button", { className: buttonClassName, type: "submit", disabled: busy || reading || !address.trim(), children: labelFor("Bild laden", "Import image") })] })] }), validGiphyKey(giphyKey) && (_jsx(GiphyPicker, { apiKey: giphyKey, locale: locale, buttonClassName: buttonClassName, disabled: busy || reading, onSelect: (gif) => {
                    setMedia({ kind: "giphy", gif });
                    setImageError("");
                    setUnavailable(false);
                } })), _jsx("button", { className: buttonClassName, type: "button", disabled: busy || reading || !message, onClick: () => void send(), children: labelFor("Nachricht senden", "Send message") })] }));
}
