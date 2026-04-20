import * as React from "react";

import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = ({ className, ...props }: CardProps) => {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/70 bg-white/70 p-5 shadow-panel backdrop-blur",
        className,
      )}
      {...props}
    />
  );
};

export const CardHeader = ({ className, ...props }: CardHeaderProps) => {
  return (
    <div
      className={cn("mb-4 flex items-start justify-between gap-3", className)}
      {...props}
    />
  );
};

export const CardTitle = ({ className, ...props }: CardTitleProps) => {
  return (
    <h2
      className={cn("text-lg font-semibold tracking-tight text-ink", className)}
      {...props}
    />
  );
};

export const CardDescription = ({
  className,
  ...props
}: CardDescriptionProps) => {
  return <p className={cn("text-sm text-slate-500", className)} {...props} />;
};

export const CardContent = ({ className, ...props }: CardContentProps) => {
  return <div className={cn("space-y-4", className)} {...props} />;
};
