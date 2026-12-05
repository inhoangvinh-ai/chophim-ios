// Minimal WebVTT parser used for external subtitle tracks.
// expo-video cannot attach sidecar WebVTT files, so the player renders cues itself.

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

function parseTimestamp(value: string): number | null {
  const match = value.trim().match(/^(\d{1,2}:)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})$/);
  if (!match) return null;
  const [, hoursPart, minutesPart, secondsPart, msPart] = match;
  const hours = hoursPart ? Number(hoursPart.slice(0, -1)) : 0;
  const minutes = Number(minutesPart);
  const seconds = Number(secondsPart);
  const millis = Number(msPart.padEnd(3, '0'));
  return hours * 3600 + minutes * 60 + seconds + millis / 1000;
}

function cleanCueText(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export function parseVtt(source: string): SubtitleCue[] {
  const normalized = source.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').filter((line) => line.length > 0);
    if (lines.length === 0) continue;

    const timingIndex = lines.findIndex((line) => line.includes('-->'));
    if (timingIndex === -1) continue;

    const [rawStart, rawEnd] = lines[timingIndex].split('-->');
    const start = parseTimestamp(rawStart);
    const end = parseTimestamp((rawEnd ?? '').trim().split(/\s+/)[0] ?? '');
    if (start === null || end === null) continue;

    const text = cleanCueText(lines.slice(timingIndex + 1).join('\n'));
    if (text) cues.push({ start, end, text });
  }

  return cues.sort((a, b) => a.start - b.start);
}

export function findCue(cues: SubtitleCue[], time: number): SubtitleCue | null {
  // Cues are sorted; a linear scan is plenty for a subtitle file.
  for (const cue of cues) {
    if (time < cue.start) return null;
    if (time <= cue.end) return cue;
  }
  return null;
}
