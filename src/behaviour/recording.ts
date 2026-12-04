import poster from "../media/pendulum-start-first.webp?no-inline";
import av1 from "../media/pendulum-start.av1.mp4?no-inline";
import h264 from "../media/pendulum-start.h264.mp4?no-inline";

/**
 * The recording's two files: AV1 first, for the browsers that play it, then
 * H.264, which the three engines have played for years. A browser fetches
 * the first one it can play, and only that one.
 */
const SOURCES = [
  { src: av1, type: 'video/mp4; codecs="av01.0.05M.08"' },
  { src: h264, type: 'video/mp4; codecs="avc1.640020"' },
] as const;

/** How much of the figure must be in view for the recording to start, or to go on after a pause. */
const IN_VIEW = 0.6;

/** How far ahead the recording is asked for: a viewport's height before the figure comes into view. */
const NEARING = "100% 0px 100% 0px";

/**
 * Pendulum's recording (FR-15, decision 28): the piece's first ten seconds,
 * played once, without sound, over the still, which is its last frame. The
 * video is made here, as the figure nears the viewport, with the first frame
 * as its poster, and laid over the still's own box, so that nothing moves;
 * while it is there the play control is hidden and the stop control shows.
 * It plays while at least 60 % of the figure is in view and the tab is
 * visible, pauses when the figure has left the viewport or the tab is
 * hidden, and goes on when both hold again. When it ends, is stopped, or
 * cannot play, it is removed, at once and without a word, and the still
 * and the play control are there; the focus goes to the play control when
 * the stop control was used or had the focus.
 *
 * Nothing is asked for when the reader asks for reduced motion (FR-10) or
 * the browser asks to save data, nor without this module (FR-07): the still
 * and its play control are simply there. Every file comes from this site
 * (NFR-05, S-3).
 */
export function playRecording(document: Document): void {
  const figure = document.querySelector<HTMLElement>("figure.facade");
  if (figure === null) return;
  const still = figure.querySelector("img");
  const play = figure.querySelector<HTMLButtonElement>("button.play");
  const stop = figure.querySelector<HTMLButtonElement>("button.stop");
  const close = figure.querySelector<HTMLButtonElement>("button.close");
  if (still === null || play === null || stop === null || close === null) {
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (reduced.matches || connection?.saveData === true) return;

  const arrive = () => {
    const video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.poster = poster;
    video.disablePictureInPicture = true;
    // what it shows is the still's, which keeps its alternative text; and it is no stop of the keyboard's
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;
    for (const { src, type } of SOURCES) {
      const source = document.createElement("source");
      source.src = src;
      source.type = type;
      video.append(source);
    }
    const lastSource = video.lastElementChild;

    const playWasHidden = play.hidden;
    const done = new AbortController();
    const { signal } = done;
    let inView = false;

    const end = (refocus: boolean) => {
      if (signal.aborted) return;
      const held = refocus || document.activeElement === stop;
      done.abort();
      seen.disconnect();
      video.pause();
      // the files are let go, so that nothing more is fetched
      video.replaceChildren();
      video.load();
      video.remove();
      stop.hidden = true;
      play.hidden = playWasHidden;
      if (held) play.focus({ preventScroll: true });
    };

    const shown = () => inView && document.visibilityState === "visible";

    const follow = () => {
      if (shown()) {
        video.play().catch((error: unknown) => {
          // a pause that interrupts a start is not a failure
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            end(false);
          }
        });
      } else {
        video.pause();
      }
    };

    const seen = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1);
        if (latest === undefined) return;
        if (!latest.isIntersecting) inView = false;
        else if (latest.intersectionRatio >= IN_VIEW) inView = true;
        follow();
      },
      { threshold: [0, IN_VIEW] },
    );

    video.addEventListener(
      "ended",
      () => {
        end(false);
      },
      { signal },
    );
    // the browser may take playback up again by itself (WebKit was seen to, a
    // moment after the page's pause, while it fetched the file again): it
    // plays only while both hold
    video.addEventListener(
      "play",
      () => {
        if (!shown()) video.pause();
      },
      { signal },
    );
    // a source's error reaches the video only on the way down; the last one means none could play
    video.addEventListener(
      "error",
      (event) => {
        if (event.target === video || event.target === lastSource) end(false);
      },
      { capture: true, signal },
    );
    stop.addEventListener(
      "click",
      () => {
        end(true);
      },
      { signal },
    );
    document.addEventListener("visibilitychange", follow, { signal });
    reduced.addEventListener(
      "change",
      () => {
        if (reduced.matches) end(false);
      },
      { signal },
    );

    still.after(video);
    play.hidden = true;
    stop.hidden = false;
    seen.observe(figure);
  };

  const nearing = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      nearing.disconnect();
      // not over the live piece, nor once the reader has asked for less motion
      if (close.hidden && !reduced.matches) arrive();
    },
    { rootMargin: NEARING },
  );
  nearing.observe(figure);
}
