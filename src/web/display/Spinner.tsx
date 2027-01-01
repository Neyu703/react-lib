import type { SpinnerContract } from "../../shared/contracts.js";
import { LOADING } from "../../shared/defaults.js";

/** A rotating ring that says it is busy. Motion follows `--motion`, so the app's motion settings apply. */
export function Spinner({ label = LOADING, small = false }: SpinnerContract) {
  return (
    <span
      role="status"
      aria-label={label}
      className={small ? "spinner spinner-small" : "spinner"}
    />
  );
}
