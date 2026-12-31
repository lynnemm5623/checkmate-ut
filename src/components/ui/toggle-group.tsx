import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"
import { cn } from "@/lib/utils"

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("flex w-full items-center gap-1.5", className)} {...props} />
  )
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex h-11 flex-1 items-center justify-center rounded-md border bg-background text-sm font-medium shadow-xs transition-colors duration-fast ease-standard outline-none",
        "hover:bg-muted focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
