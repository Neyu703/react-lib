import { type ReactNode, useState } from "react";

import { classes } from "../motion.js";
import type { StackCard } from "./CardStack.js";

export type FolderProps = {
  /** Name on the folder and of its button. */
  label: string;
  /** Up to three papers peek out and fan when the folder opens. */
  papers: readonly StackCard[];
  onSelect?: (id: string) => void;
  icon?: ReactNode;
  className?: string;
};

/** A folder that opens on click and fans out its first three papers. */
export function Folder({ label, papers, onSelect, icon, className }: FolderProps) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={classes("fx-folder", open && "fx-open", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>(".fx-folder-front")!.focus();
      }}
    >
      <ul className="fx-folder-papers" inert={!open}>
        {papers.slice(0, 3).map((paper) => (
          <li key={paper.id}>
            <button type="button" className="fx-plain" aria-label={paper.label} onClick={() => onSelect?.(paper.id)}>
              {paper.content}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="fx-folder-front fx-plain" aria-expanded={open} onClick={() => setOpen(!open)}>
        {icon}
        {label}
      </button>
    </div>
  );
}
