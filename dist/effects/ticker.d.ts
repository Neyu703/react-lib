type Listener = (frame: number) => void;
/** Draws once right away and then on every step, all images from one timer. */
export declare const animate: (listener: Listener) => (() => void);
export {};
