import type { ReactNode } from "react";
/** Splits "Cost (£)" into a clean label and a unit shown inside the box, and softens "(optional)". Screen readers still hear the unit. */
export function parts(label: string): { text: ReactNode; unit?: "£" | "%" } {
  const m = label.match(/^(.*?)\s\((£|%|optional)\)$/); if (!m) return { text: label };
  return m[2] === "optional" ? { text: <>{m[1]} <span className="hint">(optional)</span></> } : { text: <>{m[1]}<span className="sr"> ({m[2]})</span></>, unit: m[2] as "£" | "%" };
}
export const Unit = ({ u, children }: { u?: "£" | "%"; children: ReactNode }) => (u ? <div className={`unit ${u === "£" ? "pre" : "post"}`}><span aria-hidden="true">{u}</span>{children}</div> : <>{children}</>);
