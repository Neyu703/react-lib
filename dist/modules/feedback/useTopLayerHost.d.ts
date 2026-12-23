/**
 * A container that stays reachable while modal dialogs are open. Everything outside the topmost modal dialog is inert
 * and below its backdrop, so the container moves into that dialog (else into the body) and is shown as a manual popover,
 * which puts it into the top layer. It is one and the same node all along, so its React content keeps its state.
 *
 * `shown` attaches the container; `moves` changes each time it was attached somewhere else.
 */
export declare function useTopLayerHost(shown: boolean): {
    host: HTMLElement;
    moves: number;
};
