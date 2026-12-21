/**
 * The ركائز mark: the name written in square kufic as five strokes on a 13.5-unit grid,
 * each with a lit gold face and a burgundy shadow face, plus the hamza and the dot of
 * the zay. Vectorised from the brand board.
 *
 * Draw `MARK_BASE` first (the full silhouette, burgundy or cream), then `MARK_LIT` on
 * top (the gold faces). Drawing the silhouette underneath avoids hairline seams between
 * the two colours at any size.
 */
export const MARK_VIEWBOX = "0 0 83.1 120";
export const MARK_ASPECT = 0.6925; // width / height

export const MARK_BASE =
  "M40.5 0L49.55 9.05L49.55 97.3L54 97.3L54 34.6L78.2 34.6L83.1 43.1L63.05 43.1L63.05 106.35L40.5 106.35ZM67.5 49L76.55 58.05L76.55 120L27.1 120L27.1 110.8L67.5 110.8ZM22.55 40.3L22.55 97.3L27 97.3L27 35.85L36.05 26.8L36.05 106.35L22.55 106.35L22.55 120L0 120L0 101.85L9 101.85L9 110.8L13.5 110.8L13.5 49.35ZM27.1 7.6L35.9 7.6L35.9 11.8L31.5 11.8L31.5 16.7L35.9 16.7L35.9 20.8L22.4 20.8L22.4 16.7L27.1 16.7ZM13.35 30.1a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z";

export const MARK_LIT =
  "M40.5 0L45.45 4.95L45.45 101.4L49.55 97.3L54 97.3L54 34.6L78.2 34.6L80.77 39.1L58.95 39.1L58.95 101.85L40.5 101.85ZM67.5 49L72.45 53.95L72.45 115.45L27.1 115.45L27.1 110.8L67.5 110.8ZM13.5 49.35L18.45 44.4L18.45 115.45L4.5 115.45L4.5 101.85L9 101.85L9 110.8L13.5 110.8ZM18.45 101.4L22.55 97.3L27 97.3L27 35.85L31.95 30.9L31.95 101.85L18.45 101.85ZM27.1 7.6L35.9 7.6L35.9 10.2L29.9 10.2L29.9 16.7L35.9 16.7L35.9 18.8L22.4 18.8L22.4 16.7L27.1 16.7ZM21.03 26.92A4.5 4.5 0 0 0 14.67 33.28Z";

/** Brand colours from the identity board. */
export const BRAND = {
  burgundy: "#58111A",
  gold: "#C5A059",
  cream: "#FBF9F5",
  charcoal: "#333A42",
} as const;
