import { reviewDraft } from "./draft-review";

// Keep separators in place, including leading whitespace and the final newline.
export function songParts(text: string) {
  const { groups } = reviewDraft(text);
  const parts = groups.map((group, i) => {
    const raw = text.slice(group.start, groups[i + 1]?.start);
    const body = raw.replace(/(?:\n[ \t]*)+$/, "");
    return { ...group, body, gap: raw.slice(body.length) };
  });
  return {
    parts,
    render(order: number[]) {
      if (order.length !== parts.length || new Set(order).size !== parts.length ||
          order.some(id => !Number.isInteger(id) || !parts[id])) throw Error("Invalid song order");
      return text.slice(0, parts[0]?.start) + order.map((id, i) => parts[id].body + parts[i].gap).join("");
    },
  };
}
