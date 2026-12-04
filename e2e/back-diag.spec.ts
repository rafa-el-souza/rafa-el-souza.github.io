import { PAGE_COPY } from "../src/content/page/copy.ts";
import { designed, expect, sectionOf, settled, test } from "./designed.ts";

// A diagnostic, not a test of the page: what Back from the Balcão demo does
// to the scroll in each engine, with the click right after the page is
// scrolled to the demo's link or half a second later, from the top or from
// the end of the page. Each run prints one line, BACK-DIAG, with the
// timeline of both loads. It asserts nothing about the scroll.

const LOCAL = "127.0.0.1:4173";

test.use({ viewport: { width: 1280, height: 720 } });

for (const from of ["top", "end"] as const) {
  for (const wait of [0, 500]) {
    test(`diagnostic: Back from the demo, from the ${from}, clicking ${String(wait)} ms after the scroll`, async ({
      page,
      away,
    }, info) => {
      await page.addInitScript((local) => {
        if (location.host !== local) return;
        const log: unknown[] = [];
        Object.assign(window, { log });
        const t = () => Math.round(performance.now());
        const state = () => ({
          y: Math.round(scrollY),
          // null at the start of a load, whatever the type says
          h:
            (document.documentElement as HTMLElement | null)?.scrollHeight ?? 0,
          css: document.styleSheets.length,
          ready: document.readyState,
          fonts: document.fonts.status,
        });
        const note = (what: string, extra = {}) =>
          log.push({ t: t(), what, ...state(), ...extra });
        const navigation = performance.getEntriesByType("navigation")[0] as
          PerformanceNavigationTiming | undefined;
        note("init", {
          type: navigation?.type,
          restoration: history.scrollRestoration,
          pagehideY: sessionStorage.getItem("diag-pagehide"),
        });
        addEventListener("pageshow", (event) =>
          note("pageshow", { persisted: event.persisted }),
        );
        addEventListener("pagehide", (event) => {
          sessionStorage.setItem("diag-pagehide", String(Math.round(scrollY)));
          note("pagehide", { persisted: event.persisted });
        });
        document.addEventListener("readystatechange", () => note("ready"));
        document.addEventListener("DOMContentLoaded", () => note("dcl"));
        addEventListener("load", () => note("load"));
        addEventListener("scroll", () => note("scroll"));
        addEventListener("scrollend", () => note("scrollend"));
        void document.fonts.ready.then(() => note("fonts"));
        let frames = 0;
        const frame = () => {
          note("frame");
          if (++frames < 8) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }, LOCAL);

      await page.goto(designed("pt"));
      await settled(page);
      if (from === "end") {
        await page.keyboard.press("End");
        await page.waitForTimeout(300);
      }
      const demo = sectionOf(page, "pt", "balcao").getByRole("link", {
        name: PAGE_COPY.pt.balcao.actions.demo,
      });
      await demo.scrollIntoViewIfNeeded();
      const left = await page.evaluate(() => Math.round(scrollY));
      if (wait > 0) await page.waitForTimeout(wait);
      const beforeClick = await page.evaluate(() => Math.round(scrollY));
      const first = await page.evaluate(
        () => (window as unknown as { log: unknown[] }).log,
      );
      await demo.click();
      await page.waitForURL((url) => url.hostname.startsWith("balcao."));
      expect(away).toHaveLength(1);
      await page.goBack();
      const samples: number[] = [];
      for (let i = 0; i < 15; i++) {
        samples.push(await page.evaluate(() => Math.round(scrollY)));
        await page.waitForTimeout(100);
      }
      const second = await page.evaluate(
        () => (window as unknown as { log: unknown[] }).log,
      );
      console.log(
        "BACK-DIAG",
        JSON.stringify({
          engine: info.project.name,
          from,
          wait,
          left,
          beforeClick,
          samples,
          first: first
            .filter((each) => (each as { what: string }).what !== "frame")
            .slice(-6),
          second,
        }),
      );
    });
  }
}
