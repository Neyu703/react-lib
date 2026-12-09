import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "leaving" | "failed";

/** What a request answers: `ok: false` is a failure like a thrown error or `null`. */
export interface OptimisticResult {
  ok: boolean;
}

/** What an element needs to show the effect of its request at once; spread `props` onto it. */
export interface Optimistic<E extends HTMLElement> {
  props: {
    ref: React.RefObject<E | null>;
    className: string;
    style: CSSProperties | undefined;
    onAnimationEnd: () => void;
  };
  /**
   * Starts `request` and shows its effect immediately: with `leave` the element animates away, otherwise
   * nothing changes yet. A failed request (`null` or `ok: false`) rolls everything back with a red flash.
   * Returns the request's result.
   */
  run: <T extends OptimisticResult>(
    request: () => Promise<T | null>,
    leave?: boolean,
  ) => Promise<T | null>;
}

/** The `run` of `useOptimistic`, as passed to actions that should show their effect at once. */
export type Track = Optimistic<HTMLElement>["run"];

/** What `props` of `useOptimistic` holds, for a component that applies it to its own element. */
export type OptimisticProps<E extends HTMLElement = HTMLElement> = Optimistic<E>["props"];

/** Instant feedback with rollback for one element (see `.is-leaving` / `.is-rollback` in the stylesheet). */
export function useOptimistic<E extends HTMLElement = HTMLElement>(): Optimistic<E> {
  const ref = useRef<E | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [height, setHeight] = useState(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async <T extends OptimisticResult>(request: () => Promise<T | null>, leave = false) => {
      if (leave) {
        setHeight(ref.current?.offsetHeight ?? 0);
        setPhase("leaving");
      }
      let result: T | null = null;
      try {
        result = await request();
      } finally {
        // A removed element is already gone; only a surviving one has something to roll back
        if ((!result || !result.ok) && mounted.current) setPhase("failed");
      }
      return result;
    },
    [],
  );

  const props = {
    ref,
    className: phase === "leaving" ? "is-leaving" : phase === "failed" ? "is-rollback" : "",
    style: phase === "leaving" ? ({ "--leave-height": `${height}px` } as CSSProperties) : undefined,
    onAnimationEnd: () => setPhase((current) => (current === "failed" ? "idle" : current)),
  };
  return { props, run };
}
