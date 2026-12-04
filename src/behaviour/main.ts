import { revealCapture } from "./capture.ts";
import { enableCopy } from "./copy.ts";
import { countVisit } from "./count.ts";
import { enableFacade } from "./facade.ts";
import { watchHeader } from "./header.ts";
import { carryFragment } from "./languages.ts";
import { playRecording } from "./recording.ts";

/**
 * The designed page's behaviour in the browser (docs/design.md §6.5): small
 * independent modules in one deferred bundle, each started on its own, so
 * that one that fails leaves the others and the page as they were. The
 * page is complete without any of them (FR-07): each shows a control that
 * the HTML holds hidden, sets a state the stylesheet already knows, or
 * changes where a link leads, and Pendulum's recording is a video of this
 * site's own. None renders content or stores anything; the facade frames
 * Pendulum's site only when the reader asks (FR-15), and the counter makes
 * the one call to another origin, at the site's own address alone
 * (FR-23).
 */
const MODULES: readonly ((document: Document) => void)[] = [
  watchHeader,
  carryFragment,
  enableCopy,
  enableFacade,
  playRecording,
  revealCapture,
  countVisit,
];

for (const start of MODULES) {
  try {
    start(document);
  } catch (error) {
    console.error(error);
  }
}
