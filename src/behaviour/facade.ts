import { PIECE } from "../content/site.ts";

/**
 * Pendulum's facade (FR-15, decision 24). The still is the section's
 * visual; this module shows its play control, and only when the reader
 * activates it does the live piece come, framed from Pendulum's own site
 * (the one frame the page's policy allows, S-3), laid over the still's box,
 * so that nothing moves (FR-08). Nothing is framed or requested before
 * that (NFR-05), and the piece never starts by itself.
 *
 * The close control comes with the piece and takes the focus, so that the
 * next Tab enters the piece. The still returns when the reader activates
 * the close control, presses Escape with the focus on this page (a key
 * pressed inside the frame belongs to the other site and never reaches
 * this one, which is why the close control is always there), or scrolls
 * the piece wholly out of view. The focus goes back to the play control
 * when the close control was used, or when the focus was in the piece or
 * on the close control and would otherwise be lost; it is never moved
 * from elsewhere on the page. Without this module the still and the link
 * to the piece remain (FR-07).
 */
export function enableFacade(document: Document): void {
  const figure = document.querySelector<HTMLElement>("figure.facade");
  if (figure === null) return;
  const play = figure.querySelector<HTMLButtonElement>("button.play");
  const close = figure.querySelector<HTMLButtonElement>("button.close");
  if (play === null || close === null) return;
  // the frame's name is the section's own heading, the piece's name
  const heading = figure.closest("section")?.getAttribute("aria-labelledby");
  const name =
    heading === null || heading === undefined
      ? ""
      : (document.getElementById(heading)?.textContent ?? "");

  let frame: HTMLIFrameElement | undefined;

  const stop = (refocus: boolean) => {
    if (frame === undefined) return;
    frame.remove();
    frame = undefined;
    leaving.disconnect();
    document.removeEventListener("keydown", escape);
    close.hidden = true;
    play.hidden = false;
    // the play control is on the still the reader was looking at; the page is not scrolled to it
    if (refocus) play.focus({ preventScroll: true });
  };
  const held = () => figure.contains(document.activeElement);
  const escape = (event: KeyboardEvent) => {
    if (event.key === "Escape") stop(held());
  };
  const leaving = new IntersectionObserver((entries) => {
    if (entries.at(-1)?.isIntersecting === false) stop(held());
  });

  play.addEventListener("click", () => {
    if (frame !== undefined) return;
    frame = document.createElement("iframe");
    frame.src = PIECE;
    frame.title = name;
    close.after(frame);
    play.hidden = true;
    close.hidden = false;
    // the page is not scrolled to it: it stays as the reader left it
    close.focus({ preventScroll: true });
    document.addEventListener("keydown", escape);
    leaving.observe(figure);
  });
  close.addEventListener("click", () => {
    stop(true);
  });
  play.hidden = false;
}
