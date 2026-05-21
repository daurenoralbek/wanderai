/**
 * Best-effort parser for partial JSON streams.
 * Attempts to close any open structures so the in-flight string can be parsed.
 * Returns null if parsing fails.
 */
export function parsePartialJson<T = any>(raw: string): T | null {
  if (!raw) return null;
  let s = raw.trim();

  // Strip leading markdown code fences if present (defensive)
  if (s.startsWith('```')) {
    s = s.replace(/^```(?:json)?\s*/i, '');
    const fenceEnd = s.lastIndexOf('```');
    if (fenceEnd !== -1) s = s.slice(0, fenceEnd);
    s = s.trim();
  }

  // Find first '{' or '['
  const firstObj = s.indexOf('{');
  const firstArr = s.indexOf('[');
  let start = -1;
  if (firstObj === -1) start = firstArr;
  else if (firstArr === -1) start = firstObj;
  else start = Math.min(firstObj, firstArr);
  if (start === -1) return null;
  s = s.slice(start);

  // Walk the string to balance brackets/quotes
  const stack: string[] = [];
  let inString = false;
  let escape = false;
  let lastSafeIndex = -1;

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (c === '\\') {
        escape = true;
      } else if (c === '"') {
        inString = false;
      }
      continue;
    }
    if (c === '"') {
      inString = true;
      continue;
    }
    if (c === '{') stack.push('}');
    else if (c === '[') stack.push(']');
    else if (c === '}' || c === ']') {
      stack.pop();
      if (stack.length === 0) lastSafeIndex = i;
    }
  }

  // Try parsing as-is first
  try {
    return JSON.parse(s) as T;
  } catch {
    /* fall through */
  }

  // If complete top-level object/array seen, try that
  if (lastSafeIndex !== -1) {
    try {
      return JSON.parse(s.slice(0, lastSafeIndex + 1)) as T;
    } catch {
      /* fall through */
    }
  }

  // Best effort: trim trailing partial token, close strings/structures
  let candidate = s;
  if (inString) {
    candidate += '"';
  }
  // Remove dangling comma before closing
  candidate = candidate.replace(/,\s*$/, '');
  // Remove trailing colon or partial key like ,"keyName
  candidate = candidate.replace(/,\s*"[^"]*$/, '');
  candidate = candidate.replace(/:\s*$/, ': null');
  candidate = candidate.replace(/"[^"]*$/, (m) => m + '"');

  // Close any open brackets in reverse
  for (let i = stack.length - 1; i >= 0; i--) {
    candidate += stack[i];
  }

  try {
    return JSON.parse(candidate) as T;
  } catch {
    return null;
  }
}
