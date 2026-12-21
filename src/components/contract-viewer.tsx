import * as React from "react"
import { Minus, Plus } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { FrameContext } from "@/components/shell"

// 계약서 원본을 확대해서 보는 바텀 시트
export function ContractViewer({ open, onOpenChange, url }: { open: boolean; onOpenChange: (o: boolean) => void; url: string }) {
  const frame = React.useContext(FrameContext)
  const [zoom, setZoom] = React.useState(1.4)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent container={frame} className="h-[88%]">
        <SheetHeader>
          <SheetTitle>계약서 원본</SheetTitle>
          <SheetDescription>확대해서 내용을 확인할 수 있어요.</SheetDescription>
        </SheetHeader>
        <div className="mx-5 flex-1 overflow-auto rounded-lg border bg-neutral-100">
          <img src={url} alt="첨부한 근로계약서 원본" style={{ width: `${zoom * 100}%`, maxWidth: "none" }} className="block" />
        </div>
        <div className="flex items-center justify-center gap-3 p-4 pb-6">
          <Button variant="outline" size="icon" aria-label="축소" onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(1)))}>
            <Minus />
          </Button>
          <span className="w-14 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="icon" aria-label="확대" onClick={() => setZoom((z) => Math.min(3, +(z + 0.3).toFixed(1)))}>
            <Plus />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
