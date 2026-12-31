import * as React from "react"
import { Clock } from "lucide-react"
import { Time } from "@internationalized/date"
import { DateInput, DateSegment, I18nProvider, TimeField } from "react-aria-components"
import WheelPicker, { type WheelColumn } from "@/components/ui/wheel-picker"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { FrameContext } from "@/components/shell"
import { cn } from "@/lib/utils"

// 숫자 직접 입력과 휠 피커를 바텀시트 하나로 모은 시간 선택 (MVP2의 time-sheet와 같은 컴포넌트).
// 확인을 눌러야 값이 반영되고, 닫으면 취소된다.

const pad = (n: number) => String(n).padStart(2, "0")
const parse = (s: string) => {
  const m = /^(\d{2}):(\d{2})$/.exec(s)
  return m ? new Time(Number(m[1]), Number(m[2])) : null
}
const format = (t: Time) => `${pad(t.hour)}:${pad(t.minute)}`
const DEFAULT_TIME = new Time(9, 0)

const COLUMNS: WheelColumn[] = [
  { id: "hour", label: "시", loop: true, className: "w-20", options: Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: pad(i) })) },
  { id: "minute", label: "분", loop: true, className: "w-20", options: Array.from({ length: 60 }, (_, i) => ({ value: String(i), label: pad(i) })) },
]

type Segment = React.ComponentProps<typeof DateSegment>["segment"]

// react-aria는 시·분 중 일부만 지우면 onChange를 부르지 않으므로 빈 칸 여부를 직접 알린다
function Seg({ segment, report }: { segment: Segment; report: (type: string, empty: boolean) => void }) {
  const empty = segment.isEditable && segment.isPlaceholder
  React.useEffect(() => {
    if (segment.isEditable) report(segment.type, empty)
  }, [empty, segment.type, segment.isEditable, report])
  return (
    <DateSegment
      segment={segment}
      className={cn(
        "inline rounded-md px-2 py-1 tabular-nums caret-transparent outline-none",
        "data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground",
        "data-[placeholder]:text-muted-foreground/70",
        "data-[focused]:bg-neutral-200"
      )}
    />
  )
}

// 휴대폰 키보드가 화면 아래를 가린 높이. 바텀시트를 그만큼 올려 입력칸과 확인 버튼이 가려지지 않게 한다
function useKeyboardInset(active: boolean) {
  const [box, setBox] = React.useState({ inset: 0, height: 0 })
  React.useEffect(() => {
    const vv = window.visualViewport
    if (!active || !vv) return
    const update = () => {
      const inset = Math.round(window.innerHeight - vv.height - vv.offsetTop)
      // 주소창 변화나 확대는 무시하고, 키보드만큼 크게 줄었을 때만 반응한다
      setBox(inset > 120 && vv.scale === 1 ? { inset, height: Math.round(vv.height) } : { inset: 0, height: 0 })
    }
    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)
    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
      setBox({ inset: 0, height: 0 })
    }
  }, [active])
  return box
}

function Editor({ label, value, onConfirm }: { label: string; value: string; onConfirm: (v: string) => void }) {
  const [time, setTime] = React.useState(() => parse(value) ?? DEFAULT_TIME)
  const [empties, setEmpties] = React.useState<string[]>([])
  // 일부만 지운 상태에서 휠을 돌리면 key를 바꿔 빈 칸까지 새 값으로 다시 그린다
  const [version, setVersion] = React.useState(0)
  const incomplete = empties.length > 0

  const report = React.useCallback((type: string, empty: boolean) => {
    setEmpties((e) => (e.includes(type) === empty ? e : empty ? [...e, type] : e.filter((x) => x !== type)))
  }, [])

  // 붙여넣기처럼 여러 글자가 한 번에 들어오면 표시와 실제 값이 어긋나므로 막는다 (한 글자씩 입력은 그대로)
  const body = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = body.current
    const block = (e: InputEvent) => {
      const pasted = e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop"
      if (pasted || (e.inputType === "insertText" && (e.data?.length ?? 0) > 1)) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    el?.addEventListener("beforeinput", block, true)
    return () => el?.removeEventListener("beforeinput", block, true)
  }, [])

  return (
    <I18nProvider locale="ko-KR">
      <div ref={body} className="overflow-y-auto px-5">
        <TimeField
          key={version}
          value={time}
          onChange={(t) => t && setTime(t)}
          hourCycle={24}
          granularity="minute"
          shouldForceLeadingZeros
          isInvalid={incomplete}
          aria-label={`${label} 직접 입력`}
        >
          <DateInput
            className={cn(
              "flex h-14 w-full items-center justify-center rounded-md border border-input text-2xl font-semibold whitespace-nowrap shadow-xs transition-[color,border-color,box-shadow] duration-fast ease-standard",
              "data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/50",
              "data-[invalid]:border-destructive"
            )}
          >
            {(segment) => <Seg segment={segment} report={report} />}
          </DateInput>
        </TimeField>
        <p role={incomplete ? "alert" : undefined} className={cn("mt-2 text-center text-xs", incomplete ? "text-destructive" : "text-muted-foreground")}>
          {incomplete ? "시와 분을 모두 입력해 주세요." : "숫자를 눌러 직접 입력할 수 있어요. (24시간제)"}
        </p>
        <WheelPicker
          label={`${label} 휠`}
          columns={COLUMNS}
          value={{ hour: String(time.hour), minute: String(time.minute) }}
          onValueChange={(v) => {
            setTime(new Time(Number(v.hour), Number(v.minute)))
            if (incomplete) {
              setEmpties([])
              setVersion((n) => n + 1)
            }
          }}
          className="mt-1 w-full border-0 shadow-none"
        />
      </div>
      <div className="shrink-0 p-5 pb-7">
        <Button size="lg" className="w-full" disabled={incomplete} onClick={() => onConfirm(format(time))}>
          확인
        </Button>
      </div>
    </I18nProvider>
  )
}

// 시간 표시란. 숫자와 시계 아이콘 어디를 눌러도 바텀시트가 열린다
export function TimeButton({
  label,
  value,
  onChange,
  invalid,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  invalid?: boolean
}) {
  const frame = React.useContext(FrameContext)
  const [open, setOpen] = React.useState(false)
  const keyboard = useKeyboardInset(open)
  return (
    <div className="space-y-2">
      <span className="flex text-sm leading-none font-medium">{label}</span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${label} ${value || "미입력"}`}
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-base tabular-nums shadow-xs transition-[color,border-color,box-shadow] duration-fast ease-standard outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          !value && "text-muted-foreground/70",
          invalid && "border-destructive"
        )}
      >
        {value || "--:--"}
        <Clock className="size-4 text-muted-foreground" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        {/* 열리자마자 휴대폰 키보드가 올라오지 않도록 입력칸 자동 포커스를 막는다 */}
        <SheetContent
          container={frame}
          aria-describedby={undefined}
          style={keyboard.inset ? { bottom: keyboard.inset, maxHeight: keyboard.height - 8 } : undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            // 시트가 아직 화면 아래에 있을 때라, 스크롤을 막지 않으면 브라우저가 화면 전체를 밀어 올려 등장 모션이 깨진다
            ;(e.currentTarget as HTMLElement).focus({ preventScroll: true })
          }}
          className="outline-none"
        >
          <SheetHeader className="pr-12">
            <SheetTitle>{label} 선택</SheetTitle>
          </SheetHeader>
          <Editor
            label={label}
            value={value}
            onConfirm={(v) => {
              onChange(v)
              setOpen(false)
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
