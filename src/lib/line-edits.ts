/** Keep source line indices so edits never move section labels or blank lines. */
export function writtenLines(text: string) {
  return text.split("\n").flatMap((line, index) =>
    !line.trim() || /^\[[^\]\n]{1,64}\]$/.test(line.trim()) ? [] : [{ line, index }]);
}

export function splitEnding(line: string) {
  const match = /[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*[^\p{L}\p{M}\p{N}]*$/u.exec(line);
  if (!match) return;
  const tail = match[0].match(/[^\p{L}\p{M}\p{N}]*$/u)![0];
  return { prefix: line.slice(0, match.index), word: match[0].slice(0, match[0].length-tail.length), tail };
}

export function changeEnding(text: string, index: number, word: string) {
  const found = writtenLines(text).find(row => row.index === index);
  const parts = found && splitEnding(found.line);
  const next = word.trim();
  if (!parts || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*$/u.test(next)) return;
  const rows = text.split("\n");
  rows[index] = parts.prefix + next + parts.tail;
  const result = rows.join("\n");
  if (result !== text && result.length <= 3500) return result;
}

export function introFor(name: string, pattern: string) {
  if (pattern.split("{name}").length !== 2) return;
  const line = pattern.trim().replace("{name}", name);
  return line.length >= 20 ? line : undefined;
}
