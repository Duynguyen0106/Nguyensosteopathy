/** Minimum “thinking” time so fast SSOT answers still feel considered. */
export const MIN_THINKING_MS = 700;

/** Urgent / red-flag replies skip the extra thinking pause. */
export const URGENT_THINKING_MS = 0;

const TARGET_MS_PER_CHAR = 16;
const MIN_TYPE_MS = 1_100;
const MAX_TYPE_MS = 4_200;

/** Clock helper kept out of the widget so event timing stays lint-clean. */
export function clockMs(): number {
  return Date.now();
}

/**
 * Wait only for whatever remains of the minimum thinking window.
 * A slow model reply already covered the pause, so do not add another one.
 */
export function remainingThinkingMs(
  startedAt: number,
  now: number,
  urgent: boolean,
): number {
  if (urgent) return 0;
  return Math.max(0, MIN_THINKING_MS - (now - startedAt));
}

/**
 * How long the visible typewriter should take for `length` characters.
 * Longer clinic answers speed up so patients are not left waiting.
 */
export function typewriterDurationMs(length: number): number {
  if (length <= 0) return 0;
  const raw = length * TARGET_MS_PER_CHAR;
  const capped = Math.min(MAX_TYPE_MS, Math.max(MIN_TYPE_MS, raw));
  return Math.round(capped);
}

function isWordChar(char: string): boolean {
  return /[\p{L}\p{N}'’]/u.test(char);
}

function isCurrencyPrefix(char: string): boolean {
  return char === "£" || char === "$" || char === "€";
}

function isAmountChar(char: string): boolean {
  return /[\d.,]/.test(char);
}

/**
 * Next reveal index: finish the current word, price, or punctuation run so
 * the bubble does not flash half a clinic fee or path.
 */
export function nextRevealIndex(text: string, current: number): number {
  if (current >= text.length) return text.length;

  let index = current;

  if (isCurrencyPrefix(text[index]!)) {
    index += 1;
    while (index < text.length && isAmountChar(text[index]!)) {
      index += 1;
    }
    while (index < text.length && text[index] === " ") {
      index += 1;
    }
    return index;
  }

  // Always advance at least one character (spaces / newlines included).
  if (!isWordChar(text[index]!)) {
    index += 1;
    while (
      index < text.length &&
      !isWordChar(text[index]!) &&
      text[index] !== "\n" &&
      !isCurrencyPrefix(text[index]!)
    ) {
      index += 1;
    }
    return index;
  }

  while (index < text.length && isWordChar(text[index]!)) {
    index += 1;
  }
  // Keep trailing punctuation / space with the word, but leave £75 intact.
  while (
    index < text.length &&
    !isWordChar(text[index]!) &&
    text[index] !== "\n" &&
    !isCurrencyPrefix(text[index]!)
  ) {
    index += 1;
  }
  return index;
}

/** First visible slice so the typing bubble never opens empty. */
export function initialRevealCount(text: string): number {
  if (!text) return 0;
  return nextRevealIndex(text, 0);
}

/** Characters to reveal on this frame given elapsed time. */
export function revealCountAt(
  text: string,
  elapsedMs: number,
  durationMs: number,
): number {
  if (!text) return 0;
  if (durationMs <= 0 || elapsedMs >= durationMs) return text.length;

  const floor = initialRevealCount(text);
  if (elapsedMs <= 0) return floor;

  const target = Math.max(
    floor,
    Math.min(text.length, Math.ceil((elapsedMs / durationMs) * text.length)),
  );

  // Snap forward to a word boundary at or after the time-based target.
  let index = 0;
  while (index < target) {
    const next = nextRevealIndex(text, index);
    if (next <= index) break;
    index = next;
  }
  return Math.min(text.length, Math.max(target, index));
}

/** True when the transcript is close enough to the bottom to keep following. */
export function shouldStickToBottom(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  thresholdPx = 48,
): boolean {
  return scrollHeight - scrollTop - clientHeight <= thresholdPx;
}
