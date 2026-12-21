import * as React from "react"
import { Clock } from "lucide-react"
import { Time } from "@internationalized/date"
import { DateInput, DateSegment, I18nProvider, Label, TimeField } from "react-aria-components"
type Segment = React.ComponentProps<typeof DateSegment>["segment"]
import WheelPicker, { type WheelColumn } from "@/components/ui/wheel-picker"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { FrameContext } from "@/components/shell"
import { cn } from "@/lib/utils"

// 시·분 세그먼트를 직접 입력(Origin UI Time Input) + 시계 아이콘으로 휠 피커 바텀시트(Kokonut UI Wheel Picker)
// 값은 "HH:mm" 문자열, 시·분 중 하나라도 비어 있으면 ""

const pad = (n: number) => String(n).padStart(2, "0")
const parse = (s: string) => {
  const m = /^(\d{2}):(\d{2})$/.exec(s)
  return m ? new Time(Number(m[1]), Number(m[2])) : null
}
const format = (t: Time) => `${pad(t.hour)}:${pad(t.minute)}`

const COLUMNS: WheelColumn[] = [
  { id: "hour", label: "시", loop: true, className: "w-20", options: Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: pad(i) })) },
  { id: "minute", label: "분", loop: true, className: "w-20", options: Array.from({ length: 60 }, (_, i) => ({ value: String(i), label: pad(i) })) },
]

// 세그먼트가 비었는지(placeholder) 부모에 알려 준다. react-aria는 일부만 지우면 onChange를 부르지 않기 때문
function Seg({ segment, report }: { segment: Segment; report: (type: string, empty: boolean) => void }) {
  const empty = segment.isEditable && segment.isPlaceholder
  React.useEffect(() => {
    if (segment.isEditable) report(segment.type, empty)
  }, [empty, segment.type, segment.isEditable, report])
  return (
    <DateSegment
      segment={segment}
      className={cn(
        "inline rounded px-0.5 tabular-nums text-foreground caret-transparent outline-none",
        "data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground",
        "data-[placeholder]:text-muted-foreground/70",
        "data-[focused]:bg-accent data-[focused]:text-foreground data-[focused]:data-[placeholder]:text-foreground"
      )}
    />
  )
}

export function TimeInput({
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
  // 직접 입력 필드는 비제어로 두고, 휠에서 값이 바뀌면 key를 바꿔 새 값으로 다시 그린다
  const [seed, setSeed] = React.useState<Time | null>(() => parse(value))
  const [version, setVersion] = React.useState(0)
  const current = React.useRef<Time | null>(parse(value))
  const lastValid = React.useRef(parse(value) ?? new Time(9, 0))
  const empties = React.useRef(new Set<string>())
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  const emit = React.useCallback(() => {
    const t = current.current
    onChangeRef.current(t && empties.current.size === 0 ? format(t) : "")
  }, [])

  const report = React.useCallback(
    (type: string, empty: boolean) => {
      const had = empties.current.has(type)
      if (empty === had) return
      if (empty) empties.current.add(type)
      else empties.current.delete(type)
      emit()
    },
    [emit]
  )

  const fromWheel = (t: Time) => {
    current.current = t
    lastValid.current = t
    empties.current.clear()
    setSeed(t)
    setVersion((v) => v + 1)
    onChange(format(t))
  }

  const wheelTime = parse(value) ?? lastValid.current

  return (
    <I18nProvider locale="ko-KR">
      <TimeField
        key={version}
        className="space-y-2"
        defaultValue={seed}
        onChange={(t) => {
          current.current = t
          if (t) lastValid.current = t
          emit()
        }}
        hourCycle={24}
        granularity="minute"
        shouldForceLeadingZeros
        isInvalid={invalid}
        aria-label={label}
      >
        <Label className="flex text-sm leading-none font-medium">{label}</Label>
        <div className="relative">
          <DateInput
            className={cn(
              "relative flex h-11 w-full items-center overflow-hidden rounded-md border border-input bg-transparent px-3 pe-11 text-base whitespace-nowrap shadow-xs transition-[color,box-shadow]",
              "data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/50",
              "data-[invalid]:border-destructive data-[invalid]:ring-destructive/20"
            )}
          >
            {(segment) => <Seg segment={segment} report={report} />}
          </DateInput>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`${label} 휠로 선택`}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-e-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
          >
            <Clock className="size-4" />
          </button>
        </div>
      </TimeField>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent container={frame}>
          <SheetHeader>
            <SheetTitle>{label} 선택</SheetTitle>
            <SheetDescription>시와 분을 위아래로 밀어서 선택해 주세요.</SheetDescription>
          </SheetHeader>
          <div className="flex items-center justify-center px-5 py-2">
            <WheelPicker
              label={label}
              columns={COLUMNS}
              value={{ hour: String(wheelTime.hour), minute: String(wheelTime.minute) }}
              onValueChange={(v) => fromWheel(new Time(Number(v.hour), Number(v.minute)))}
              className="w-full border-0 shadow-none"
            />
          </div>
          <div className="p-5 pb-7">
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                // 입력칸이 비어 있던 상태에서 휠을 열고 바로 완료하면 휠에 보이는 값으로 채운다
                if (!parse(value)) fromWheel(wheelTime)
                setOpen(false)
              }}
            >
              선택 완료
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </I18nProvider>
  )
}
