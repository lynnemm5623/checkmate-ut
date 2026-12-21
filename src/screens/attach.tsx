import * as React from "react"
import { Check, FileText, FolderOpen, ImageIcon, Loader2, RefreshCw, Trash2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { AppBar, Body, BottomBar, FrameContext } from "@/components/shell"
import { useStore } from "@/store"
import { SAMPLE_CONTRACT_NAME, SAMPLE_CONTRACT_URL } from "@/contract"
import { cn } from "@/lib/utils"

const STEPS = ["계약서 문서 분석 중", "근로조건 정보 추출 중", "추출한 정보 검증 중"]

export function AttachScreen() {
  const { state, back, attach, removeAttachment, finishExtraction } = useStore()
  const frame = React.useContext(FrameContext)
  const [picker, setPicker] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const a = state.attachment
  const alreadyExtracted = a && state.extractedFor === a.id

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    const r = new FileReader()
    r.onload = () => attach(String(r.result), f.name)
    r.readAsDataURL(f)
    setPicker(false)
  }

  const extract = () => {
    if (alreadyExtracted) return finishExtraction()
    setLoading(true)
    setStep(0)
    const t1 = window.setTimeout(() => setStep(1), 1100)
    const t2 = window.setTimeout(() => setStep(2), 2200)
    const t3 = window.setTimeout(() => {
      setLoading(false)
      finishExtraction()
    }, 3300)
    timers.current = [t1, t2, t3]
  }
  const timers = React.useRef<number[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const isPdf = a?.url.startsWith("data:application/pdf")

  return (
    <>
      <AppBar title="근로계약서 첨부" onBack={loading ? undefined : back} />
      <Body className="pt-4">
        <h2 className="text-xl font-bold">근로계약서를 첨부해 주세요</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          글자가 잘 보이도록 계약서 전체가 나온 사진을 올려 주세요.
        </p>

        {!a ? (
          <button
            onClick={() => setPicker(true)}
            className="mt-6 flex h-72 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-neutral-50 text-center transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-background shadow-xs">
              <Upload className="size-5" />
            </span>
            <span className="font-semibold">사진 또는 파일 업로드</span>
            <span className="text-xs text-muted-foreground">JPG, PNG, PDF · 최대 10MB</span>
          </button>
        ) : (
          <div className="mt-6">
            <div className="overflow-hidden rounded-xl border bg-neutral-100">
              {isPdf ? (
                <div className="flex h-72 flex-col items-center justify-center gap-2 text-muted-foreground">
                  <FileText className="size-10" />
                  PDF 문서
                </div>
              ) : (
                <img src={a.url} alt="첨부한 근로계약서 미리보기" className="mx-auto max-h-80 w-full object-contain" />
              )}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <ImageIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 truncate text-sm">{a.name}</span>
              <Button variant="outline" size="sm" onClick={() => setPicker(true)} disabled={loading}>
                <RefreshCw /> 다시 첨부
              </Button>
              <Button variant="outline" size="sm" onClick={removeAttachment} disabled={loading} aria-label="첨부 파일 삭제">
                <Trash2 /> 삭제
              </Button>
            </div>
          </div>
        )}
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" disabled={!a || loading} onClick={extract}>
          {alreadyExtracted ? "추출 결과 보기" : "근로조건 추출하기"}
        </Button>
      </BottomBar>

      <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={onFile} />

      <Sheet open={picker} onOpenChange={setPicker}>
        <SheetContent container={frame}>
          <SheetHeader>
            <SheetTitle>근로계약서 선택</SheetTitle>
            <SheetDescription>최근 사진에서 선택하거나 파일을 불러오세요.</SheetDescription>
          </SheetHeader>
          <div className="px-5">
            <p className="mb-2 text-sm font-medium">최근 사진</p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => {
                  attach(SAMPLE_CONTRACT_URL, SAMPLE_CONTRACT_NAME)
                  setPicker(false)
                }}
                className="relative aspect-square overflow-hidden rounded-md focus-visible:ring-[3px] focus-visible:ring-ring outline-none"
                aria-label="근로계약서 사진 선택"
              >
                <img src={SAMPLE_CONTRACT_URL} alt="" className="size-full object-cover" />
              </button>
              {["bg-neutral-300", "bg-neutral-200", "bg-neutral-400", "bg-neutral-200", "bg-neutral-300"].map((c, i) => (
                <div key={i} className={cn("flex aspect-square items-center justify-center rounded-md", c)} aria-hidden>
                  <ImageIcon className="size-5 text-white/70" />
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 pb-7">
            <Button variant="outline" size="lg" className="w-full" onClick={() => fileRef.current?.click()}>
              <FolderOpen /> 파일에서 선택
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/95 px-10 text-center">
          <Loader2 className="size-10 animate-spin" />
          <p className="mt-6 text-lg font-bold">근로계약서를 분석하고 있어요</p>
          <p className="mt-1 text-sm text-muted-foreground">잠시만 기다려 주세요.</p>
          <Progress value={((step + 1) / STEPS.length) * 100} className="mt-8" />
          <ul className="mt-6 w-full space-y-3 text-left text-sm">
            {STEPS.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-2", i > step && "text-muted-foreground")}>
                {i < step ? <Check className="size-4" /> : i === step ? <Loader2 className="size-4 animate-spin" /> : <span className="size-4" />}
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
