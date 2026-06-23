export function wrapCjkText(text: string, maxCharsPerLine: number): string {
  if (!text) return '';
  const normalized = text.replace(/\s+/g, '');
  const lines: string[] = [];
  for (let index = 0; index < normalized.length; index += maxCharsPerLine) {
    lines.push(normalized.slice(index, index + maxCharsPerLine));
  }
  return lines.join('\n');
}

export function estimateWrappedLineCount(text: string, maxCharsPerLine: number): number {
  if (!text) return 1;
  return Math.max(1, Math.ceil(text.replace(/\s+/g, '').length / maxCharsPerLine));
}
