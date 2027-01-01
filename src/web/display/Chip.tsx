import { CloseIcon } from "./icons.js";
import type { ChipContract } from "../../shared/contracts.js";

/** Something picked, such as an active filter; pressing it takes it away. */
export function Chip({ children, removeLabel, onRemove, className }: ChipContract & { className?: string }) {
  return (
    <button type="button" className={["pick-chip", className].filter(Boolean).join(" ")} aria-label={removeLabel} title={removeLabel} onClick={() => onRemove()}>
      <span>{children}</span>
      <CloseIcon />
    </button>
  );
}
