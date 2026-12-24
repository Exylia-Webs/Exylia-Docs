"use client";

import { createContext, useContext, type KeyboardEvent, type ReactNode } from "react";
import { useCopy } from "@exylia-webs/ui";
import { useDict } from "@/content/useDict";
import type { Lang } from "@/content/registry";

/** Set by `CodeBlock`, so the `<code>` inside a fenced block stays untouched. */
const InsidePre = createContext(false);

export const PreBoundary = InsidePre.Provider;

/** The click-to-copy chip. Only copyable values become a client component. */
export function CopyableCode({
  children,
  className,
  value,
  lang: _lang,
  ...props
}: {
  children?: ReactNode;
  className?: string;
  value: string;
  lang: Lang;
}) {
  const d = useDict();
  const insidePre = useContext(InsidePre);
  const [state, copyText] = useCopy();
  const copied = state === "copied";

  if (insidePre)
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );

  const copy = () => copyText(value);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    copy();
  }

  return (
    <code
      {...props}
      className={className ? `${className} copyable` : "copyable"}
      data-copied={copied ? "" : undefined}
      role="button"
      tabIndex={0}
      title={copied ? d.docs.copied : d.docs.copyValue}
      aria-label={`${d.docs.copyValue}: ${value}`}
      onClick={copy}
      onKeyDown={onKeyDown}
    >
      {children}
    </code>
  );
}
