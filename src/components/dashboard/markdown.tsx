import { Fragment, type ReactNode } from "react";

/** Render markdown sederhana (## judul, - list, **tebal**, `rumus`) tanpa HTML mentah. */
export function SimpleMarkdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      blocks.push(
        <ul key={blocks.length}>
          {list.map((l, i) => (
            <li key={i}>{inline(l)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  text.split("\n").forEach((raw) => {
    const line = raw.trim();
    if (line.startsWith("- ")) return list.push(line.slice(2));
    flush();
    if (!line) return;
    if (line.startsWith("## ")) blocks.push(<h2 key={blocks.length}>{inline(line.slice(3))}</h2>);
    else blocks.push(<p key={blocks.length}>{inline(line)}</p>);
  });
  flush();
  return <div className="prose-eduwikan text-[15px] text-slate-700">{blocks}</div>;
}

function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part.length > 2 && part.startsWith("`") && part.endsWith("`") ? <code key={i} className="rounded bg-light px-1.5 py-0.5 text-[0.92em] font-semibold text-navy">{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>,
  );
}
