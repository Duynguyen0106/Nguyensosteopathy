/** Minimum “thinking” time so fast SSOT answers still feel considered. */
export const MIN_THINKING_MS = 700;

/** Shorter pause for urgent / red-flag replies. */
export const URGENT_THINKING_MS = 220;

const TARGET_MS_PER_CHAR = 16;
const MIN_TYPE_MS = 1_100;
const MAX_TYPE_MS = 4_200;
const URGENT_MAX_TYPE_MS = 1_600;

/**
 * How long the visible typewriter should take for `length` characters.
 * Longer clinic answers speed up so patients are not left waiting.
 */
export function typewriterDurationMs(
  length: number,
  urgent = false,
): number {
  if (length <= 0) return 0;
  const raw = length * TARGET_MS_PER_CHAR;
  const capped = Math.min(urgent ? URGENT_MAX_TYPE_MS : MAX_TYPE_MS, Math.max(MIN_TYPE_MS, raw));
  return Math.round(capped);
}

function isWordChar(char: string): boolean {
  return /[\p{L}\p{N}'’]/u.test(char);
}

/**
 * Next reveal index: finish the current word (or punctuation run) so the
 * bubble does not flash half a clinic fee or path.
 */
export function nextRevealIndex(text: string, current: number): number {
  if (current >= text.length) return text.length;

  let index = current;
  // Always advance at least one character (spaces / newlines included).
  if (!isWordChar(text[index]!)) {
    index += 1;
    while (index < text.length && !isWordChar(text[index]!) && text[index] !== "\n") {
      index += 1;
    }
    return index;
  }

  while (index < text.length && isWordChar(text[index]!)) {
    index += 1;
  }
  // Keep trailing punctuation / space with the word for a natural cadence.
  while (
    index < text.length &&
    !isWordChar(text[index]!) &&
    text[index] !== "\n"
  ) {
    index += 1;
  }
  return index;
}

/** Characters to reveal on this frame given elapsed time. */
export function revealCountAt(
  text: string,
  elapsedMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0 || elapsedMs >= durationMs) return text.length;
  if (elapsedMs <= 0) return 0;

  const target = Math.max(
    1,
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
