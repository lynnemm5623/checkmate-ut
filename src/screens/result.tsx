import * as React from "react"
import { AlertCircle, FileSearch, ScanText } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { AppBar, Body, BottomBar, FrameContext, StatusBadge } from "@/components/shell"
import { ContractViewer } from "@/components/contract-viewer"
import { useStore } from "@/store"
import { CHECK_REASON, FIELD_LABEL, FIELD_ORDER, formatValue } from "@/data"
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
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ScanText className="size-4" /> 자동 추출 · 검증 완료
        </div>
        <h2 className="mt-2 text-xl leading-snug font-bold">계약서에서 근로조건을 찾았어요</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          자동으로 추출한 정보가 계약서와 같은지 검토해 주세요. 다른 부분은 수정할 수 있어요.
        </p>

        {pending.length > 0 ? (
          <Alert variant="attention" className="mt-5">
            <AlertCircle />
            <AlertTitle>확인이 필요한 항목이 {pending.length}개 있어요</AlertTitle>
            <AlertDescription>계약서 원본과 비교해서 정확한지 확인해 주세요.</AlertDescription>
          </Alert>
        ) : (
          <Alert variant="muted" className="mt-5">
            <AlertTitle>확인이 필요한 항목을 모두 검토했어요</AlertTitle>
          </Alert>
        )}

        <Button variant="outline" className="mt-4 h-11 w-full" onClick={() => setViewer(true)}>
          <FileSearch /> 계약서 원본 확인
        </Button>

        <ul className="mt-5 divide-y rounded-xl border">
          {FIELD_ORDER.map((k) => {
            const s = state.status[k]
            const check = s === "check"
            return (
              <li key={k} className={cn("flex items-start gap-3 p-4", check && "bg-attention-soft/60 first:rounded-t-xl last:rounded-b-xl")}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{FIELD_LABEL[k]}</span>
                    <StatusBadge status={s} />
                  </div>
                  <p className="mt-1 text-base font-semibold">{formatValue(k, state.values)}</p>
                  {check && CHECK_REASON[k] && (
                    <p className="mt-1.5 flex gap-1 text-xs leading-relaxed text-attention-foreground">
                      <AlertCircle className="mt-px size-3.5 shrink-0" />
                      {CHECK_REASON[k]}
                    </p>
                  )}
                </div>
                <Button variant="outline" size="sm" className="h-9 shrink-0" onClick={() => startEdit(k)}>
                  수정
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
