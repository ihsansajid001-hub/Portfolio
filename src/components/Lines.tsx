import { Dim } from "@/lib/dim";

/**
 * A headline whose lines rise into view. Pass lines explicitly so the
 * break points are designed, not left to chance. *Starred* text is dimmed.
 */
export default function Lines({
  lines,
  as: Tag = "h2",
  className = "",
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag data-lines className={className}>
      {lines.map((l, i) => (
        <span key={i} className="mask">
          <span>
            <Dim text={l} />
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Split "Lead *dim part*" into two designed lines at the asterisk. */
export function splitHeadline(text: string) {
  const i = text.indexOf("*");
  if (i <= 0) return [text];
  return [text.slice(0, i).trim(), text.slice(i)];
}
