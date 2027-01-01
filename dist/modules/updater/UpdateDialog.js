import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { DialogFrame, Modal } from "../dialogs/index.js";
import { reactLibHandlers } from "../../core/host.js";
import { TAB_LINK } from "./ChangelogDialog.js";
/** Entry text for the update list: {tab|Label} (a link in the changelog dialog) shows as its plain label. */
const plain = (text) => text.replace(TAB_LINK, "$2");
function UpdateNotes({ notes }) {
    return (_jsxs("div", { id: "update-notes", className: "update-notes", children: [_jsx("p", { className: "muted", children: "Neu seit deiner Version" }), _jsx("ul", { children: notes.map((note, index) => (_jsxs("li", { children: [_jsx("span", { className: "muted", children: note.date.slice(0, 6) }), " ", _jsx("strong", { children: note.title || note.group }), _jsx("div", { children: plain(note.text) })] }, `${note.date}-${note.group}-${note.title}-${index}`))) })] }));
}
export function UpdateDialog({ info, onClose, }) {
    const [silence, setSilence] = useState(false);
    const [busy, setBusy] = useState(false);
    const [started, setStarted] = useState(false);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(false);
    const now = async () => {
        setBusy(true);
        setError("");
        try {
            const status = await reactLibHandlers().startUpdate();
            if (status.state !== "failed") {
                setStarted(true);
                return;
            }
            setError(status.message);
        }
        catch {
            return; // connection gone: the program is quitting, the connection watcher closes the window
        }
        setRetry(true);
        setBusy(false);
    };
    return (_jsx(Modal, { id: "update-dialog", windowTitle: "Update", open: true, labelledBy: "update-title", blockEscape: busy, onClose: () => {
            if (!busy)
                onClose(silence);
        }, children: _jsxs(DialogFrame, { id: "update-form", titleId: "update-title", title: "Neue Version verf\u00FCgbar", onSubmit: (event) => event.preventDefault(), actions: _jsxs(_Fragment, { children: [silence ? null : (_jsx("button", { type: "button", id: "update-later", disabled: busy, onClick: () => onClose(false), children: "Sp\u00E4ter" })), _jsx("button", { type: "button", id: "update-now", className: "primary", disabled: busy, "aria-busy": busy, onClick: () => (silence ? onClose(true) : void now()), children: silence ? "Schließen" : retry ? "Erneut versuchen" : "Jetzt aktualisieren" })] }), children: [_jsx("p", { id: "update-text", children: started
                        ? "Das Installationsfenster übernimmt, dieses Fenster schließt sich gleich. Bitte nicht schließen."
                        : `Eine neue Version (${info.info}) ist da. Jetzt aktualisieren?` }), !started && info.notes?.length ? _jsx(UpdateNotes, { notes: info.notes }) : null, error ? (_jsx("p", { id: "update-error", className: "muted", role: "alert", children: error })) : null, _jsxs("label", { className: "check-row", children: [_jsx("input", { type: "checkbox", id: "update-silence", checked: silence, onChange: (event) => setSilence(event.target.checked) }), " ", "Bis zum n\u00E4chsten Start nicht mehr fragen"] })] }) }));
}
