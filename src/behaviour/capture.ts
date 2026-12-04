/**
 * The Balcão capture's fade-in (FR-08 item 2). A capture that has not
 * arrived yet is marked `data-pending`; the stylesheet keeps a marked
 * capture transparent and fades it in, in 200 ms, once the mark goes, which
 * is when the picture has loaded and been decoded. Its box is reserved by
 * its size in the HTML, so nothing moves. The stylesheet does all of this
 * only when the reader has not asked for reduced motion (FR-10); without
 * this module nothing is marked, and the capture shows as it loads
 * (FR-07). A picture that fails to load is unmarked too, so that its
 * alternative text shows.
 */
export function revealCapture(document: Document): void {
  const image = document.querySelector<HTMLImageElement>("figure.capture img");
  if (image === null || image.complete) return;
  image.dataset.pending = "";
  const reveal = () => {
    delete image.dataset.pending;
  };
  image.addEventListener(
    "load",
    () => {
      image.decode().then(reveal, reveal);
    },
    { once: true },
  );
  image.addEventListener("error", reveal, { once: true });
}
