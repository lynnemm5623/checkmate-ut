import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AppBar, Body, BottomBar, StatusBadge } from "@/components/shell"
import { useStore } from "@/store"
import { FIELD_LABEL, FIELD_ORDER, formatValue } from "@/data"
import { cn } from "@/lib/utils"

export function FinalScreen() {
  const { state, back, startEdit, register } = useStore()
  return (
    <>
      <AppBar title="근로조건 최종 확인" onBack={back} />
      <Body className="pt-2">
        <h2 className="text-xl leading-snug font-bold">이 내용으로 등록할까요?</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          등록한 근로조건은 정기 근무표와 급여 계산에 사용돼요.
        </p>
        <ul className="mt-6 divide-y rounded-xl border">
          {FIELD_ORDER.map((k) => {
            const check = state.status[k] === "check"
            return (
              <li key={k} className={cn("status-colors flex items-center gap-3 p-4", check && "bg-attention-soft/60 first:rounded-t-xl last:rounded-b-xl")}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{FIELD_LABEL[k]}</span>
                    {(check || state.status[k] === "edited") && <StatusBadge status={state.status[k]} />}
                  </div>
                  <p className="mt-1 text-base font-semibold">{formatValue(k, state.values)}</p>
                  {check && (
                    <p className="mt-1 flex gap-1 text-xs text-attention-foreground">
                      <AlertCircle className="mt-px size-3.5 shrink-0" /> 아직 확인하지 않은 항목이에요.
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
        <Button size="lg" className="w-full" onClick={register}>
          근로조건 등록하기
        </Button>
      </BottomBar>
    </>
  )
}
