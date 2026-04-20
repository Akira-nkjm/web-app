import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-[background,transform] duration-[120ms] outline-none select-none cursor-pointer active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // clay primary (#D97757 → hover #B85D3E)
        solid:
          "bg-[#D97757] text-white border border-transparent hover:bg-[#B85D3E]",
        // elevated surface, body ink, lineStrong border
        ghost:
          "bg-white text-[#2C2A28] border border-[rgba(60,40,30,0.16)] hover:bg-[#EFEAE0]",
        // transparent, clay text, clay border
        outline:
          "bg-transparent text-[#D97757] border border-[#D9775799] hover:bg-[#D9775714]",
        destructive:
          "bg-[#A14A3A]/10 text-[#A14A3A] border border-transparent hover:bg-[#A14A3A]/20",
        link: "text-[#D97757] underline-offset-4 hover:underline border border-transparent",
      },
      size: {
        sm: "h-7 px-[11px] py-[6px] text-[12px]",
        default: "h-8 px-[14px] py-[9px]",
        lg: "h-9 px-[18px] py-[11px] text-[14px]",
        icon: "size-8",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "ghost",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
