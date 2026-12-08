/** Entier au hasard dans [0, n[. */
export const R = (n: number): number => Math.floor(Math.random() * n);

/** Élément au hasard d'une liste. */
export const pick = <T>(a: readonly T[]): T => a[R(a.length)];

/** Copie mélangée d'une liste. */
export const shuf = <T>(a: readonly T[]): T[] =>
    a.map(x => [Math.random(), x] as [number, T]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
