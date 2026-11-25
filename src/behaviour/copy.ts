/** How long the copy control says that it has copied (docs/visual.md §6). */
const CONFIRMATION_MS = 2000;

/**
 * The copy control beside the e-mail address (FR-17). It is shown only
 * where the browser can write to the clipboard, which takes a secure
 * context; elsewhere, as without a script (FR-07), the address stays a
 * plain `mailto:` link and visible text. Activated, it copies the address
 * the link leads to and, for 2 s, its label becomes the confirmation the
 * page holds in its own language (`data-copied`), which a status region
 * also gives to assistive technology. The region is the only element this
 * module adds: empty, and drawn nowhere. Nothing is said when the browser
 * refuses the copy.
 */
export function enableCopy(document: Document): void {
  const button = document.querySelector<HTMLButtonElement>("button.copy");
  if (button === null) return;
  const link =
    button.parentElement?.querySelector<HTMLAnchorElement>(
      'a[href^="mailto:"]',
    ) ?? null;
  const copied = button.dataset.copied;
  if (
    link === null ||
    copied === undefined ||
    !window.isSecureContext ||
    !("clipboard" in navigator)
  ) {
    return;
  }
  const address = decodeURIComponent(link.href.slice("mailto:".length));
  const label = button.textContent;
  const status = document.createElement("span");
  status.className = "copy-status";
  status.setAttribute("role", "status");
  button.after(status);

  let timer: number | undefined;
  button.addEventListener("click", () => {
    navigator.clipboard.writeText(address).then(
      () => {
        button.textContent = copied;
        status.textContent = copied;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          button.textContent = label;
          status.textContent = "";
        }, CONFIRMATION_MS);
      },
      () => undefined,
    );
  });
  button.hidden = false;
}
