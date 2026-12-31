import { CalendarDays, ChevronRight, ClipboardCheck, ClipboardList, Clock, FileText, Home, User, Wallet, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Body } from "@/components/shell"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/store"
import { TODAY, WORKPLACE_NAME, expectedPay, formatValue, hoursText, monthWorkDays, paidMinutes, won, worksToday, type Conditions } from "@/data"
import { cn } from "@/lib/utils"

const MONTH = TODAY.getMonth() + 1
const dateText = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${"일월화수목금토"[d.getDay()]})`

// 오늘 이후 가장 가까운 정기 근무일
function nextWorkDate(c: Conditions) {
  for (let i = 1; i <= 7; i++) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i)
    if (worksToday(c, d)) return d
  }
  return null
}

// 요약 + 상세 이동 카드. 카드 전체가 눌리고 우측 화살표로 이동을 알린다. disabled면 화살표를 숨기고 눌러도 반응하지 않는다 (제목·아이콘 색은 유지)
function LinkCard({
  icon: Icon,
  title,
  disabled,
  onClick,
  children,
}: {
  icon: LucideIcon
  title: string
  disabled: boolean
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Card aria-disabled={disabled || undefined} className={cn("relative", !disabled && "transition-colors duration-fast ease-standard active:bg-muted")}>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4" /> {title}
        </CardTitle>
        {!disabled && (
          <button
            type="button"
            aria-label={`${title} 자세히 보기`}
            onClick={onClick}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function HomeScreen() {
  const { state, go, toast } = useStore()
  const c = state.values
  const registered = state.registered
  const next = registered && !worksToday(c) ? nextWorkDate(c) : null
  const unavailable = () => toast("이번 테스트에서는 사용할 수 없는 메뉴예요.")

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between px-5">
        <span className="text-xl font-extrabold tracking-tight">CHECKMATE</span>
        {registered && (
          <span className="text-xs text-muted-foreground">
            {WORKPLACE_NAME} · 시급 {formatValue("wage", c)}
          </span>
        )}
      </header>
      <Body className="space-y-4 bg-neutral-50 pt-2">
        {!registered && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4" /> 근로조건을 등록해 주세요
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">근무 일정과 예상 급여를 자동으로 계산해 드려요.</p>
              <Button size="lg" className="w-full" onClick={() => go("method")}>
                근로조건 등록하기
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 오늘의 근무 + 근무 일정. 미등록이면 안내가 겹치지 않게 근무 일정 영역을 숨긴다 */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="size-4" /> 오늘의 근무
            </CardTitle>
            <span className="text-sm text-muted-foreground">{dateText(TODAY)}</span>
          </CardHeader>
          <CardContent>
            {registered && worksToday(c) ? (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xl font-bold tabular-nums">{formatValue("hours", c)}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  휴게 {formatValue("breakTime", c)} · {WORKPLACE_NAME}
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                {registered ? "오늘은 근무가 없는 날이에요." : "등록된 근무 일정이 없어요."}
                {next && (
                  <p className="mt-1 tabular-nums">
                    다음 근무 {dateText(next)} {formatValue("hours", c)}
                  </p>
                )}
              </div>
            )}
          </CardContent>
          {registered && (
            <>
              <div className="px-5">
                <Separator />
              </div>
              {/* 누르는 영역이 구분선 아래부터 카드 끝까지 차도록 카드 간격만큼 넓힌다 */}
              <section className="relative -mt-4 -mb-5 rounded-b-xl px-5 pt-4 pb-5 transition-colors duration-fast ease-standard active:bg-muted">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm leading-none font-medium">
                    <CalendarDays className="size-4" /> 근무 일정
                  </h3>
                  <button
                    type="button"
                    aria-label="근무 일정 자세히 보기"
                    onClick={unavailable}
                    className="outline-none after:absolute after:inset-0 after:rounded-b-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  매주 {formatValue("days", c)}
                  <br />주 {hoursText(paidMinutes(c) * c.days.length)} (휴게시간 제외)
                </p>
              </section>
            </>
          )}
        </Card>

        <LinkCard icon={Wallet} title={`${MONTH}월 예상 급여`} disabled={!registered} onClick={unavailable}>
          <p className={cn("text-3xl font-bold tracking-tight", !registered && "text-neutral-300")}>
            {registered ? won(expectedPay(c)) : "- 원"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {registered ? `근무 ${monthWorkDays(c)}일 · 하루 ${hoursText(paidMinutes(c))} 기준` : "근로조건을 등록하면 표시돼요."}
          </p>
        </LinkCard>

        {/* 급여 사전점검은 MVP1 범위 밖이라 등록 후에도 설명만 바뀌고 이동하지 않는다 */}
        <LinkCard icon={ClipboardCheck} title="급여 사전점검" disabled>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {registered ? "등록된 근로조건을 점검해요." : "근로조건을 등록하면 점검할 수 있어요."}
          </p>
        </LinkCard>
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
            onClick={() => !active && unavailable()}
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
