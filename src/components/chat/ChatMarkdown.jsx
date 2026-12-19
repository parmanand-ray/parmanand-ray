/**
 * ============================================================
 *  ChatMarkdown.jsx — AI ke jawab ka chhota markdown renderer
 * ============================================================
 *  LLM jawab me **bold**, "- " bullets, [text](link) jaisa markdown bhejta hai.
 *  Poori markdown library (bhaari) ki jagah ye chhota renderer:
 *   - Blank line → naya paragraph
 *   - "- " / "* " / "1. " wali lines → list
 *   - **bold**, _italic_, `code`, [text](url), seedhe URL aur email → link
 *
 *  SECURITY: HTML kabhi inject nahi hota (dangerouslySetInnerHTML use nahi kiya),
 *  aur link sirf http(s) / mailto ho sakta hai — "javascript:" jaisi cheez nahi chalegi.
 * ============================================================
 */

// Ek line ke andar ke tokens pakadne wala regex
const INLINE =
  /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|mailto:)[^)\s]+\)|https?:\/\/[^\s)<]+|[\w.+-]+@[\w-]+\.[\w.-]+|`[^`]+`|(?<![\w])_[^_]+_(?![\w]))/g;

const linkCls = "font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary";

function Inline({ text }) {
  const parts = text.split(INLINE);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-border/60 px-1 font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
    if (/^_.+_$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    const md = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (md) return <a key={i} href={md[2]} target="_blank" rel="noopener noreferrer" className={linkCls}>{md[1]}</a>;
    if (/^https?:\/\//.test(part)) {
      const clean = part.replace(/[.,;:!?]+$/, ""); // line ke end ka "." link me na jaaye
      return (
        <span key={i}>
          <a href={clean} target="_blank" rel="noopener noreferrer" className={`${linkCls} break-all`}>{clean.replace(/^https?:\/\/(www\.)?/, "")}</a>
          {part.slice(clean.length)}
        </span>
      );
    }
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(part)) {
      const clean = part.replace(/\.+$/, "");
      return <a key={i} href={`mailto:${clean}`} className={linkCls}>{clean}</a>;
    }
    return part;
  });
}

export default function ChatMarkdown({ text }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className="space-y-2.5">
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l));
        if (isList) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const Tag = ordered ? "ol" : "ul";
          return (
            <Tag key={bi} className={`space-y-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-primary`}>
              {lines.map((l, li) => (
                <li key={li}>
                  <Inline text={l.replace(/^\s*([-*•]|\d+\.)\s+/, "")} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <span key={li}>
                {li > 0 && <br />}
                <Inline text={l} />
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
