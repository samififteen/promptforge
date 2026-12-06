const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

export interface PromptSegment {
  text: string;
  variable: string | null;
}

export function extractVariableNames(content: string): string[] {
  if (!content) return [];
  const found = new Set<string>();
  const regex = new RegExp(VARIABLE_PATTERN.source, 'g');
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    found.add(match[1]);
  }
  return Array.from(found);
}

export function applyVariables(
  content: string,
  values: Record<string, string>
): string {
  if (!content) return '';
  return content.replace(new RegExp(VARIABLE_PATTERN.source, 'g'), (match, name: string) => {
    const value = values[name];
    return value && value.trim() ? value : match;
  });
}

export function unfilledVariables(
  content: string,
  values: Record<string, string>
): string[] {
  return extractVariableNames(content).filter((name) => {
    const value = values[name];
    return !value || !value.trim();
  });
}

/** Split prompt text into plain and variable segments for highlighting. */
export function toSegments(content: string): PromptSegment[] {
  if (!content) return [];
  const segments: PromptSegment[] = [];
  const regex = new RegExp(VARIABLE_PATTERN.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: content.slice(lastIndex, match.index), variable: null });
    }
    segments.push({ text: match[0], variable: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ text: content.slice(lastIndex), variable: null });
  }

  return segments;
}

export function countWords(content: string): number {
  const trimmed = content.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateTokens(content: string): number {
  if (!content) return 0;
  return Math.max(1, Math.ceil(content.length / 4));
}
