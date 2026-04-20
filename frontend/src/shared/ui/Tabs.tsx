"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

interface TabsListProps extends React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.List
> {}

interface TabsTriggerProps extends React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.Trigger
> {}

interface TabsContentProps extends React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.Content
> {}

export const TabsList = ({ className, ...props }: TabsListProps) => {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex rounded-2xl border border-slate-200 bg-white p-1",
        className,
      )}
      {...props}
    />
  );
};

export const TabsTrigger = ({ className, ...props }: TabsTriggerProps) => {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "rounded-xl px-3 py-2 text-sm text-slate-500 transition data-[state=active]:bg-ink data-[state=active]:text-white",
        className,
      )}
      {...props}
    />
  );
};

export const TabsContent = ({ className, ...props }: TabsContentProps) => {
  return (
    <TabsPrimitive.Content
      className={cn("mt-4 outline-none", className)}
      {...props}
    />
  );
};
