import type { ReactNode } from "react";

export type Block = {
  name: string;
  note: string;
  render: () => ReactNode;
  /** Takes the full width of the page. */
  wide?: boolean;
};

export type Group = { title: string; blocks: Block[] };
