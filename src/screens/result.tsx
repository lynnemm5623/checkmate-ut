import * as React from "react"
import { AlertCircle, ChevronRight, FileSearch } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Alert, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { AppBar, Body, BottomBar, FrameContext, StatusBadge } from "@/components/shell"
import { ContractViewer } from "@/components/contract-viewer"
import { useStore } from "@/store"
import { FIELD_LABEL, FIELD_ORDER, formatValue } from "@/data"
import { durationMs, easing } from "@/lib/motion"
import { cn } from "@/lib/utils"

export function ResultScreen() {
  const { state, back, startEdit, go } = useStore()
  const frame = React.useContext(FrameContext)
  const [viewer, setViewer] = React.useState(false)
  const [warn, setWarn] = React.useState(false)
  const pending = FIELD_ORDER.filter((k) => state.status[k] === "check")

  const next = () => (pending.length ? setWarn(true) : go("final"))

  return (
    <>
      <AppBar title="근로조건 확인" onBack={back} />
      <Body className="pt-2">
        <h2 className="text-xl leading-snug font-bold">근로조건을 확인해 주세요</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">계약서 원본과 다른 내용은 수정해 주세요.</p>

        {pending.length > 0 ? (
          <Alert variant="attention" className="status-colors mt-4 py-2.5">
            <AlertCircle />
            <AlertTitle>확인이 필요한 항목이 {pending.length}개 있어요.</AlertTitle>
          </Alert>
        ) : (
          <Alert variant="muted" className="status-colors mt-4 py-2.5">
            <AlertTitle>확인이 필요한 항목을 모두 검토했어요.</AlertTitle>
          </Alert>
        )}

        <Button variant="outline" className="mt-3 h-11 w-full" onClick={() => setViewer(true)}>
          <FileSearch /> 계약서 원본 확인
        </Button>

        {/* 강조(배경색·배지)는 확인 필요 항목에만 쓴다. 불확실한 이유는 항목 수정 화면에서 안내한다 */}
        <ul className="mt-4 divide-y rounded-xl border">
          {FIELD_ORDER.map((k) => {
            const check = state.status[k] === "check"
            return (
              <li key={k} className={cn("status-colors flex items-center gap-3 px-4 py-3.5", check && "bg-attention-soft/60 first:rounded-t-xl last:rounded-b-xl")}>
                <div className="min-w-0 flex-1">
                  <div className="flex h-5.5 items-center gap-2">
                    <span className="text-sm text-muted-foreground">{FIELD_LABEL[k]}</span>
                    <AnimatePresence initial={false}>
                      {check && (
                        <motion.span
                          key="badge"
                          className="flex"
                          exit={{ opacity: 0, transition: { duration: durationMs("status") / 1000, delay: durationMs("normal") / 1000, ease: easing("standard") } }}
                        >
                          <StatusBadge status="check" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="mt-0.5 text-base font-semibold">{formatValue(k, state.values)}</p>
                </div>
                {/* 보이는 크기는 작게, 터치 영역은 44px 이상 */}
                <Button
                  variant="ghost"
                  aria-label={`${FIELD_LABEL[k]} 수정`}
                  className="-mr-2 h-11 min-w-11 shrink-0 gap-0.5 px-2 has-[>svg]:px-2"
                  onClick={() => startEdit(k)}
                >
                  수정
                  <ChevronRight className="text-muted-foreground" />
                </Button>
              </li>
            )
          })}
        </ul>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={next}>
          검토하고 계속하기
        </Button>
      </BottomBar>

      <ContractViewer open={viewer} onOpenChange={setViewer} url={state.attachment?.url ?? ""} highlightExtracted />

      <Sheet open={warn} onOpenChange={setWarn}>
        <SheetContent container={frame}>
          <SheetHeader className="pt-6">
            <SheetTitle>아직 확인하지 않은 항목이 있어요</SheetTitle>
            <SheetDescription>
              {pending.map((k) => FIELD_LABEL[k]).join(", ")} 항목을 확인하지 않았어요. 잘못된 정보는 근무표와 급여 계산에 그대로 반영돼요.
            </SheetDescription>
          </SheetHeader>
          <div className="flex gap-2 p-5 pb-7">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => {
                setWarn(false)
                go("final")
              }}
            >
              그대로 계속하기
            </Button>
            <Button size="lg" className="flex-1" onClick={() => setWarn(false)}>
              확인하러 가기
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
