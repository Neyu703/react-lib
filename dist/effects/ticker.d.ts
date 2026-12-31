type Listener = (frame: number) => void;
/** The system setting, or `data-motion="off"` on <html> like everywhere else in the lib. */
export declare const reducedMotion: () => boolean;
/** Draws once right away and then on every step, all images from one timer. */
export declare const animate: (listener: Listener) => (() => void);
export {};
