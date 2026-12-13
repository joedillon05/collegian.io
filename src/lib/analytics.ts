/**
 * Thin wrapper around Vercel Web Analytics custom events.
 *
 * Vercel Web Analytics is cookieless and stores no personal data, so there is
 * no consent banner to show. Page views are counted automatically by the
 * <Analytics /> component in the root layout. The events below need the
 * Vercel project to be on a plan with custom events; on other plans they are
 * simply not recorded. Nothing here can throw into the game.
 */
import { track } from "@vercel/analytics";

type Props = Record<string, string | number | boolean | null>;

export type EventName = "game_start" | "game_finish" | "share_text" | "share_card";

export function trackEvent(name: EventName, props: Props = {}): void {
  try {
    track(name, props);
  } catch {
    /* analytics must never break play */
  }
}
