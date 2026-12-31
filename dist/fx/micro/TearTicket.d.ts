import { type ReactNode } from "react";
export type TearTicketProps = {
    children: ReactNode;
    /** Text on the stub. */
    stubLabel: string;
    torn: boolean;
    onTear: () => void;
    className?: string;
};
/** A ticket whose stub is torn off by dragging it away, or by pressing it. */
export declare function TearTicket({ children, stubLabel, torn, onTear, className }: TearTicketProps): import("react").JSX.Element;
