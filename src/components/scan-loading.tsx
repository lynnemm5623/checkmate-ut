import { Check, Circle, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

// 근로계약서 추출 로딩 화면: 업로드한 계약서 위에서 스캔 라인이 반복해서 내려간다
// 스캔 프레임, 스캔 라인, 프로그레스바, 진행 중 단계에 같은 인디고(indigo-600)를 쓴다

export const SCAN_STEPS = ["계약서 문서 분석", "근로조건 정보 추출", "추출한 정보 검증"]

// ㄱ자 모서리 프레임 (선 3px, 길이 24px, 바깥 모서리 라운딩 6px)
const CORNERS = [
  "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-md",
  "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-md",
  "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-md",
  "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-md",
]

export function ScanLoading({ url, isPdf, step }: { url: string; isPdf?: boolean; step: number }) {
  return (
    <div className="absolute inset-x-0 top-11 bottom-0 z-50 flex flex-col items-center justify-center bg-background px-8 text-center">
      {/* 이미지 스캔 영역 */}
      <div className="relative p-3">
        {CORNERS.map((c) => (
          <span key={c} aria-hidden className={cn("absolute size-6 border-indigo-600", c)} />
        ))}
        <div className="relative overflow-hidden rounded-sm border border-neutral-200 bg-white">
          {isPdf ? (
            <div className="flex h-[280px] w-[205px] items-center justify-center text-sm text-muted-foreground">PDF 문서</div>
          ) : (
            <img src={url} alt="분석 중인 근로계약서" className="block h-auto max-h-[280px] w-auto max-w-[240px]" />
          )}
          {/* 스캔 라인(2px)과 위쪽으로 옅어지는 그라데이션, 이미지 영역 안에서만 움직인다 */}
          <div aria-hidden className="scan-line pointer-events-none absolute inset-x-0 h-2/5">
            <div className="h-full bg-gradient-to-b from-indigo-600/0 to-indigo-600/20" />
            <div className="h-0.5 bg-indigo-600" />
          </div>
        </div>
      </div>

      <p className="mt-8 text-xl font-bold">근로계약서를 분석하고 있어요</p>
      <p className="mt-1.5 text-sm text-muted-foreground">잠시만 기다려 주세요.</p>

      <Progress
        value={((step + 1) / SCAN_STEPS.length) * 100}
        className="mt-7 h-2 bg-indigo-600/15"
        indicatorClassName="bg-indigo-600"
      />

      <ul className="mt-7 w-full space-y-4 text-left text-[15px]">
        {SCAN_STEPS.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <li
              key={s}
              className={cn(
                "flex items-center gap-3",
                done && "text-foreground",
                active && "font-medium text-indigo-600",
                !done && !active && "text-muted-foreground"
              )}
            >
              {done ? (
                <Check className="size-5" />
              ) : active ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Circle className="size-5 text-neutral-300" />
              )}
              {done ? `${s} 완료` : active ? `${s} 중` : s}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
