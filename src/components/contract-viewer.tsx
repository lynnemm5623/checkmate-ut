import * as React from "react"
import { Minus, Plus } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { FrameContext } from "@/components/shell"
import { ContractImage, type ContractImageHandle } from "@/components/contract-image"
import { CONTRACT_HIGHLIGHTS, PAPER_TRANSFORM, SAMPLE_CONTRACT_URL } from "@/contract"

const STEP = 1.25 // -, + 버튼 한 번에 바뀌는 배율

// 자동 추출된 글자 위치에 형광펜처럼 칠하는 반투명 인디고 하이라이트 (원본 이미지는 그대로 두고 위 레이어에 그린다)
const highlightLayer = (
  <g transform={PAPER_TRANSFORM}>
    {CONTRACT_HIGHLIGHTS.map((h) => (
      <rect key={h.key} x={h.x - 3} y={h.y - 1} width={h.w + 6} height={h.h + 2} rx={3} className="fill-indigo-600" fillOpacity={0.15} />
    ))}
  </g>
)

// 계약서 원본을 전체 화면 바텀 시트로 본다. 처음에는 계약서 전체가 보이게 맞춘다
// highlightExtracted: 더미 계약서일 때만 추출 위치 하이라이트와 범례를 보여 준다 (다른 이미지는 위치를 알 수 없어 표시하지 않음)
export function ContractViewer({
  open,
  onOpenChange,
  url,
  highlightExtracted = false,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  url: string
  highlightExtracted?: boolean
}) {
  const frame = React.useContext(FrameContext)
  const viewer = React.useRef<ContractImageHandle>(null)
  const [zoom, setZoom] = React.useState(100)
  const showHighlights = highlightExtracted && url === SAMPLE_CONTRACT_URL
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
          overlay={showHighlights ? highlightLayer : undefined}
          className="mx-5 flex-1 rounded-lg border"
        />
        {showHighlights && (
          <p className="mx-5 mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden className="h-3 w-5 rounded-[3px] bg-indigo-600/15" />
            자동 추출된 정보
          </p>
        )}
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
