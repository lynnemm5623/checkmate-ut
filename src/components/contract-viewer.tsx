import * as React from "react"
import { Minus, Plus } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { FrameContext } from "@/components/shell"
import { ContractImage, type ContractImageHandle } from "@/components/contract-image"

const STEP = 1.25 // -, + 버튼 한 번에 바뀌는 배율

// 계약서 원본을 전체 화면 바텀 시트로 본다. 처음에는 계약서 전체가 보이게 맞춘다
export function ContractViewer({ open, onOpenChange, url }: { open: boolean; onOpenChange: (o: boolean) => void; url: string }) {
  const frame = React.useContext(FrameContext)
  const viewer = React.useRef<ContractImageHandle>(null)
  const [zoom, setZoom] = React.useState(100)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent container={frame} className="h-[88%]">
        <SheetHeader>
          <SheetTitle>계약서 원본</SheetTitle>
          <SheetDescription>확대해서 내용을 확인할 수 있어요.</SheetDescription>
        </SheetHeader>
        <ContractImage
          ref={viewer}
          src={url}
          alt="첨부한 근로계약서 원본"
          onZoomChange={setZoom}
          className="mx-5 flex-1 rounded-lg border"
        />
        <div className="flex items-center justify-center gap-3 p-4 pb-6">
          <Button variant="outline" size="icon" aria-label="축소" disabled={zoom <= 100} onClick={() => viewer.current?.zoomBy(1 / STEP)}>
            <Minus />
          </Button>
          <span className="w-14 text-center text-sm tabular-nums" aria-live="polite">
            {zoom}%
          </span>
          <Button variant="outline" size="icon" aria-label="확대" disabled={zoom >= 1000} onClick={() => viewer.current?.zoomBy(STEP)}>
            <Plus />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
