// Presenter mode: the main window and the speaker-notes window talk over a BroadcastChannel (same browser, same site).
export const CHANNEL = "wb-present";
export const TOUR_KEY = "wj-tour"; // sessionStorage: tour/presentation state survives reloads
export const NOTES_PATH = "/present/notes";

export type Mode = "tour" | "present";
export type PresentState = { type: "state"; active: boolean; mode: Mode; idx: number; startedAt: number; stepAt: number };
export type PresentCmd = { type: "hello" } | { type: "go"; d: number } | { type: "goto"; idx: number } | { type: "stop" };

/** Opens (or focuses) the speaker-notes window. Call from a click or key handler so the browser allows the popup. */
export function openNotesWindow() {
  return window.open(NOTES_PATH, "wb-presenter-notes", "popup,width=600,height=900");
}
