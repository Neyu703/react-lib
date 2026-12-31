import { type ButtonHTMLAttributes } from "react";
export type SpecularButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;
/** A button whose rim catches the light from wherever the mouse is on the page. */
export declare function SpecularButton({ className, children, type, ...rest }: SpecularButtonProps): import("react").JSX.Element;
