import * as React from "react";

import { cn } from "@/lib/utils";

interface Props extends React.HTMLAttributes<HTMLSpanElement> {}

export const Badge = ({ className, ...props }: Props) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-ink px-2.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white",
        className,
      )}
      {...props}
    />
  );
};
