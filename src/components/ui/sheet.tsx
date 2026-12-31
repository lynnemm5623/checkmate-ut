import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

// 모바일 프레임 안에 고정된 바텀 시트 (container로 프레임 요소를 넘긴다)
function SheetContent({
  className,
  children,
  container,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { container?: HTMLElement | null }) {
  return (
    <SheetPrimitive.Portal container={container ?? undefined}>
      <SheetPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:fill-mode-forwards data-[state=open]:duration-dim-in data-[state=closed]:duration-dim-out data-[state=open]:ease-enter data-[state=closed]:ease-exit absolute inset-0 z-50 bg-black/50" />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom absolute inset-x-0 bottom-0 z-50 flex max-h-[88%] flex-col rounded-t-2xl border-t shadow-lg data-[state=closed]:fill-mode-forwards data-[state=open]:duration-slow data-[state=closed]:duration-normal data-[state=open]:ease-enter data-[state=closed]:ease-exit",
          className
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="press absolute top-4 right-4 rounded-sm p-1 opacity-70 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring outline-none">
          <XIcon className="size-5" />
          <span className="sr-only">닫기</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1 p-5 pb-3", className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn("text-foreground text-lg font-semibold", className)} {...props} />
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn("text-muted-foreground text-sm", className)} {...props} />
}

export { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription }
