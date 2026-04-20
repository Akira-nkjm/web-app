"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-1 font-medium whitespace-nowrap transition-all duration-[120ms] outline-none cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // pill item inside Segmented — active: white card, inactive: transparent
        default:
          "rounded-full text-[12px] text-[#6B655E] font-[500] bg-transparent border-none aria-pressed:bg-white aria-pressed:text-[#2C2A28] aria-pressed:font-[600] aria-pressed:shadow-[0_1px_2px_rgba(60,40,30,0.08)]",
        // standalone bordered toggle
        outline:
          "rounded-lg border border-[rgba(60,40,30,0.16)] bg-white text-[#2C2A28] text-[13px] hover:bg-[#EFEAE0] aria-pressed:bg-[#EDE7DC] aria-pressed:text-[#2C2A28]",
      },
      size: {
        default: "h-7 px-3 py-1.5",
        sm: "h-6 px-2.5 py-1 text-[11px]",
        lg: "h-8 px-3.5 py-2 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
