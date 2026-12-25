/** Memory in gigabytes (10^9 bytes) for the plain vectors, without the index around them. */
export const vectorGigabytes = (vectors: number, numbers: number, bytes = 4) => (vectors * numbers * bytes) / 1e9;

export const showBytes = (gb: number) => (gb >= 1000 ? `${(gb / 1000).toFixed(1)} TB` : gb >= 10 ? `${Math.round(gb)} GB` : gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(gb * 1000)} MB`);
