// Compare by position only when the verse boundaries still line up.
export function lineReview(original: string, current: string) {
  const before = original.split("\n");
  const after = current.split("\n");
  const marker = (line: string) => /^\s*\[[^\]]+\]\s*$/.test(line);
  if (before.length !== after.length || before.some((line, index) =>
    (marker(line) || marker(after[index])) && line !== after[index])) return null;
  return before.flatMap((line, index) => {
    const now = after[index];
    if (line === now) return [];
    const size = current.length - now.length + line.length;
    return [{ index, line, now, size }];
  });
}

export function restoreLine(original: string, current: string, index: number) {
  const change = lineReview(original, current)?.find(item => item.index === index);
  if (!change || change.size > 3500) return current;
  const lines = current.split("\n");
  lines[index] = change.line;
  return lines.join("\n");
}
