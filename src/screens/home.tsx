import { CalendarDays, ChevronRight, ClipboardList, Home, User, Wallet, Clock, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Body } from "@/components/shell"
import { useStore } from "@/store"
import { expectedPay, formatValue, hoursText, monthWorkDays, paidMinutes, won, worksToday } from "@/data"

export function HomeScreen() {
  const { state, go, toast } = useStore()
  const c = state.values
  const now = new Date()
  const month = now.getMonth() + 1
  const today = `${month}월 ${now.getDate()}일 (${"일월화수목금토"[now.getDay()]})`

  return (
    <>
      <header className="flex h-14 shrink-0 items-center px-5">
        <span className="text-xl font-extrabold tracking-tight">CHECKMATE</span>
      </header>
      <Body className="space-y-4 bg-neutral-50 pt-2">
        {!state.registered ? (
          <Card className="gap-4">
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
                <FileText className="size-5" />
              </div>
              <CardTitle className="text-lg leading-snug">아직 근로조건이 등록되지 않았어요</CardTitle>
              <p className="text-sm leading-relaxed text-muted-foreground">
                근로조건을 등록하면 근무 일정과 예상 급여를 자동으로 계산해 드려요.
              </p>
            </CardHeader>
            <CardContent>
              <Button size="lg" className="w-full" onClick={() => go("method")}>
                근로조건 등록하기
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="gap-3">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>내 근로조건</CardTitle>
              <span className="text-xs text-muted-foreground">카페 소소한하루</span>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              시급 {formatValue("wage", c)} · {formatValue("days", c)} · {formatValue("hours", c)}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Wallet className="size-4" /> {month}월 예상 급여
            </CardTitle>
            <ChevronRight className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {state.registered ? (
              <>
                <p className="text-3xl font-bold tracking-tight">{won(expectedPay(c, now))}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  근무 {monthWorkDays(c, now)}일 · 하루 {hoursText(paidMinutes(c))} 기준
                </p>
              </>
            ) : (
              <>
                <p className="text-3xl font-bold tracking-tight text-neutral-300">- 원</p>
                <p className="mt-1 text-sm text-muted-foreground">근로조건을 등록하면 표시돼요.</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="size-4" /> 오늘의 근무
            </CardTitle>
            <span className="text-sm text-muted-foreground">{today}</span>
          </CardHeader>
          <CardContent>
            {!state.registered ? (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                등록된 근무 일정이 없어요.
              </div>
            ) : worksToday(c, now) ? (
              <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
                <Clock className="size-5" />
                <div>
                  <p className="font-semibold">{formatValue("hours", c)}</p>
                  <p className="text-sm text-muted-foreground">휴게 {formatValue("breakTime", c)} · 카페 소소한하루</p>
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
                오늘은 근무가 없는 날이에요.
              </div>
            )}
          </CardContent>
        </Card>
      </Body>

      <nav className="grid shrink-0 grid-cols-4 border-t bg-background pb-5 pt-2">
        {[
          { icon: Home, label: "홈", active: true },
          { icon: ClipboardList, label: "근무" },
          { icon: Wallet, label: "급여" },
          { icon: User, label: "마이페이지" },
        ].map(({ icon: Icon, label, active }) => (
          <button
            key={label}
            onClick={() => !active && toast("이번 테스트에서는 사용할 수 없는 메뉴예요.")}
            className={`flex h-12 flex-col items-center justify-center gap-1 text-[11px] ${active ? "font-semibold text-foreground" : "text-muted-foreground"}`}
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </nav>
    </>
  )
}
