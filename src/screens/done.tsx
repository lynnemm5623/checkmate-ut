import { CalendarDays, Check, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Body, BottomBar } from "@/components/shell"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/store"
import { FIELD_LABEL, FIELD_ORDER, TODAY, expectedPay, formatValue, monthWorkDays, won } from "@/data"

export function DoneScreen() {
  const { state, goHome } = useStore()
  const c = state.values
  const month = TODAY.getMonth() + 1
  return (
    <>
      <div className="h-14 shrink-0" />
      <Body className="pt-4">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-85 fill-mode-backwards duration-slow ease-enter [--tw-animation-delay:var(--transition-duration-normal)]">
            <Check className="size-8" strokeWidth={3} />
          </span>
          <h2 className="mt-5 text-2xl font-bold">근로조건 등록 완료</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            근로조건이 저장됐어요.
            <br />
            이제 근무 일정과 급여를 자동으로 관리할 수 있어요.
          </p>
        </div>

        <section className="mt-8 rounded-xl border p-4">
          <h3 className="text-sm font-semibold">등록된 근로조건</h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            {FIELD_ORDER.map((k) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{FIELD_LABEL[k]}</dt>
                <dd className="text-right font-medium">{formatValue(k, c)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-4 rounded-xl bg-muted p-4">
          <h3 className="text-sm font-semibold">자동으로 연동됐어요</h3>
          <div className="mt-3 flex items-start gap-3 text-sm">
            <CalendarDays className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-medium">정기 근무표</span>
              <span className="block text-muted-foreground">
                매주 {formatValue("days", c)} 근무 일정이 등록됐어요. {month}월 근무일은 {monthWorkDays(c)}일이에요.
              </span>
            </p>
          </div>
          <Separator className="my-3 bg-neutral-200" />
          <div className="flex items-start gap-3 text-sm">
            <Wallet className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-medium">급여 계산</span>
              <span className="block text-muted-foreground">
                {month}월 예상 급여 {won(expectedPay(c))}가 계산됐어요.
              </span>
            </p>
          </div>
        </section>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={goHome}>
          홈으로 돌아가기
        </Button>
      </BottomBar>
    </>
  )
}
