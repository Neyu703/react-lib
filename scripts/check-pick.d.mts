/**
 * What an app renders from the lib but does not load through `scss/pick`; empty when all is styled.
 * `sources` is the app's source folder (tests are skipped), `style` the Sass file with the `pick` list.
 */
export function unstyledUses(options: { sources: string; style: string }): string[];
