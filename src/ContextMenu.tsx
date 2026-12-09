import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";

type Props = {
  /** Viewport position of the click; the menu is moved inside the window at the right and bottom edge. */
  x: number;
  y: number;
  onClose: () => void;
  title?: ReactNode;
  id?: string;
  titleId?: string;
  className?: string;
  children: ReactNode;
};

/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape and when the window loses focus. */
export function ContextMenu({ x, y, onClose, title, id, titleId, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hide = (event: Event): void => {
      if (event.type === "click" && ref.current?.contains(event.target as Node)) return;
      onClose();
    };
    const key = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("click", hide);
    document.addEventListener("keydown", key);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("click", hide);
      document.removeEventListener("keydown", key);
      window.removeEventListener("blur", hide);
    };
  }, [onClose]);

  useLayoutEffect(() => {
    const element = ref.current as HTMLDivElement;
    element.style.left = `${Math.max(0, Math.min(x, window.innerWidth - element.offsetWidth))}px`;
    element.style.top = `${Math.max(0, Math.min(y, window.innerHeight - element.offsetHeight))}px`;
  }, [x, y]);

  return (
    <div
      ref={ref}
      id={id}
      className={["context-menu", className ?? ""].filter(Boolean).join(" ")}
      role="menu"
    >
      {title ? (
        <div
          id={titleId}
          className="context-menu-title"
        >
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** A thin line between groups of menu items. */
export function ContextMenuSeparator() {
  return <hr className="context-menu-sep" />;
}
