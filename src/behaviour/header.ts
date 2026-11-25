/**
 * The name above the card (FR-05, FR-08 item 3): the root carries
 * `data-header="away"` while the header is wholly out of the viewport, and
 * the stylesheet shows the name and the role above the card on a wide
 * viewport while it does. Without this module the name above the card is
 * simply absent (FR-07); the header itself is always in the document.
 */
export function watchHeader(document: Document): void {
  const header = document.querySelector(".header");
  if (header === null) return;
  const root = document.documentElement;
  new IntersectionObserver((entries) => {
    const latest = entries.at(-1);
    if (latest === undefined) return;
    if (latest.isIntersecting) delete root.dataset.header;
    else root.dataset.header = "away";
  }).observe(header);
}
