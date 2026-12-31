import * as React from "react"
import { AlertCircle, ChevronDown, Maximize2 } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AppBar, Body, BottomBar, FrameContext, StatusBadge } from "@/components/shell"
import { ContractViewer } from "@/components/contract-viewer"
import { ContractImage } from "@/components/contract-image"
import { CONTRACT_REGIONS, SAMPLE_CONTRACT_URL } from "@/contract"
import { useStore } from "@/store"
import { TimeButton } from "@/components/time-sheet"
import { BREAK_OPTIONS, CHECK_REASON, FIELD_LABEL, PAYDAY_OPTIONS, WEEKDAYS, validate, type Conditions, type FieldKey } from "@/data"
import { durationMs, easing } from "@/lib/motion"
import { cn } from "@/lib/utils"

const HINT: Record<FieldKey, string> = {
  wage: "1시간당 받는 금액을 숫자로 입력해 주세요.",
  days: "매주 정해진 근무 요일을 모두 선택해 주세요.",
  hours: "출근 시각과 퇴근 시각을 입력해 주세요.",
  breakTime: "근무 중 쉬는 시간을 선택해 주세요.",
  payday: "급여를 받는 날짜를 선택해 주세요.",
}

export function EditScreen() {
  const { state, back, saveField, toast } = useStore()
  const key = state.editing!
  const [draft, setDraft] = React.useState<Conditions>(state.values)
  const [touched, setTouched] = React.useState(false)
  const [open, setOpen] = React.useState(true)
  const [viewer, setViewer] = React.useState(false)
  const reduced = useReducedMotion()
  const error = validate(key, draft)
  const showError = touched && error
  const update = (patch: Partial<Conditions>) => {
    setTouched(true)
    setDraft((d) => ({ ...d, ...patch }))
  }

  const submit = () => {
    setTouched(true)
    if (error) return
    const changed = JSON.stringify(draft[key]) !== JSON.stringify(state.values[key])
    saveField(key, draft)
    toast(changed ? `${FIELD_LABEL[key]} 정보가 변경됐어요.` : `${FIELD_LABEL[key]} 정보를 확인했어요.`)
  }

  return (
    <>
      <AppBar title="근로조건 수정" onBack={back} />
      <Body className="pt-2">
        {/* 계약서 원본 확인 영역 */}
        <section className="rounded-xl border">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex h-12 w-full items-center justify-between px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
          >
            계약서 원본
            <ChevronDown className={cn("size-4 transition-transform duration-normal ease-standard motion-reduce:transition-none", open && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                className="overflow-hidden"
                initial={{ height: reduced ? "auto" : 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: reduced ? "auto" : 0, opacity: 0 }}
                transition={{ duration: durationMs("normal") / 1000, ease: easing("standard") }}
              >
                <div className="px-3 pb-3">
                  {/* 수정하려는 항목이 기재된 위치를 처음부터 확대해서 보여 준다 (더미 계약서일 때) */}
                  <ContractImage
                    src={state.attachment?.url ?? ""}
                    alt="근로계약서 원본"
                    focus={state.attachment?.url === SAMPLE_CONTRACT_URL ? CONTRACT_REGIONS[key] : null}
                    className="h-56 rounded-lg"
                  />
                  <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setViewer(true)}>
                    <Maximize2 /> 크게 보기
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <div className="mt-6 flex items-center gap-2">
          <h2 className="text-xl font-bold">{FIELD_LABEL[key]}</h2>
          <StatusBadge status={state.status[key]} />
        </div>
        {state.status[key] === "check" && CHECK_REASON[key] ? (
          <p className="mt-1.5 flex gap-1 text-sm leading-relaxed text-attention-foreground">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {CHECK_REASON[key]}
          </p>
        ) : (
          <p className="mt-1.5 text-sm text-muted-foreground">{HINT[key]}</p>
        )}

        <div className="mt-5">
          <FieldInput k={key} draft={draft} update={update} invalid={!!showError} />
          {showError && (
            <p role="alert" className="mt-2 flex gap-1 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          )}
        </div>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={submit}>
          수정 완료
        </Button>
      </BottomBar>
      <ContractViewer open={viewer} onOpenChange={setViewer} url={state.attachment?.url ?? ""} />
    </>
  )
}

function FieldInput({
  k,
  draft,
  update,
  invalid,
}: {
  k: FieldKey
  draft: Conditions
  update: (p: Partial<Conditions>) => void
  invalid: boolean
}) {
  const frame = React.useContext(FrameContext)
  switch (k) {
    case "wage":
      return (
        <div>
          <Label htmlFor="wage" className="mb-2">시급 (원)</Label>
          <div className="relative">
            <Input
              id="wage"
              inputMode="numeric"
              value={draft.wage}
              aria-invalid={invalid}
              onChange={(e) => update({ wage: e.target.value.replace(/,/g, "").trim() })}
              className="pr-10"
            />
            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground">원</span>
          </div>
        </div>
      )
    case "days":
      return (
        <div>
          <Label className="mb-2">근무 요일</Label>
          <ToggleGroup type="multiple" value={draft.days} onValueChange={(v) => update({ days: v })} aria-label="근무 요일">
            {WEEKDAYS.map((d) => (
              <ToggleGroupItem key={d} value={d} aria-label={`${d}요일`}>
                {d}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )
    case "hours":
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            {(["start", "end"] as const).map((p, i) => (
              <React.Fragment key={p}>
                {i === 1 && <span className="pb-3 text-muted-foreground">~</span>}
                <TimeButton
                  label={p === "start" ? "시작 시각" : "종료 시각"}
                  value={draft.hours[p]}
                  invalid={invalid}
                  onChange={(v) => update({ hours: { ...draft.hours, [p]: v } })}
                />
              </React.Fragment>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="relative flex size-4">
              <input
                type="checkbox"
                className="size-4 accent-neutral-900"
                checked={draft.hours.overnight}
                onChange={(e) => update({ hours: { ...draft.hours, overnight: e.target.checked } })}
              />
              {/* 체크 표시 Fade: 기본 체크박스 모양을 유지하려고 빈 체크박스를 덮었다가 걷어낸다 (장식용) */}
              <input
                type="checkbox"
                checked={false}
                readOnly
                aria-hidden
                tabIndex={-1}
                className={cn("pointer-events-none absolute inset-0 size-4 transition-opacity duration-fast ease-standard", draft.hours.overnight && "opacity-0")}
              />
            </span>
            자정을 넘겨 다음 날까지 근무해요
          </label>
        </div>
      )
    case "breakTime":
      return (
        <RadioGroup value={draft.breakTime} onValueChange={(v) => update({ breakTime: v })} aria-label="휴게시간">
          {BREAK_OPTIONS.map((o) => (
            <Label key={o.value} htmlFor={`b${o.value}`} className="flex h-12 items-center gap-3 rounded-lg border px-4 font-normal transition-colors duration-fast ease-standard has-[[data-state=checked]]:border-primary">
              <RadioGroupItem id={`b${o.value}`} value={o.value} />
              {o.label}
            </Label>
          ))}
        </RadioGroup>
      )
    case "payday":
      return (
        <div>
          <Label className="mb-2">급여 지급일</Label>
          <Select value={draft.payday} onValueChange={(v) => update({ payday: v })}>
            <SelectTrigger aria-invalid={invalid} aria-label="급여 지급일">
              <SelectValue placeholder="선택해 주세요" />
            </SelectTrigger>
            <SelectContent container={frame}>
              {PAYDAY_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )
  }
}
