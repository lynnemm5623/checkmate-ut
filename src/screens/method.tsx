import { Camera, ChevronRight, PencilLine } from "lucide-react"
import { AppBar, Body } from "@/components/shell"
import { useStore } from "@/store"

export function MethodScreen() {
  const { back, go, toast } = useStore()
  const options = [
    {
      icon: Camera,
      title: "계약서 첨부하기",
      desc: "사진·파일에서 근로조건 자동 추출",
      onClick: () => go("attach"),
    },
    {
      icon: PencilLine,
      title: "직접 입력하기",
      desc: "시급, 근무시간 등 직접 설정",
      onClick: () => toast("이번 테스트에서는 계약서 첨부하기만 사용할 수 있어요."),
    },
  ]
  return (
    <>
      <AppBar title="근로조건 등록" onBack={back} />
      <Body className="pt-4">
        <h2 className="text-2xl leading-snug font-bold">
          어떻게 등록할까요?
        </h2>
        <div className="mt-6 space-y-3">
          {options.map(({ icon: Icon, title, desc, onClick }) => (
            <button
              key={title}
              onClick={onClick}
              className="flex w-full items-center gap-4 rounded-xl border bg-card p-5 text-left shadow-xs transition-colors duration-fast ease-standard hover:bg-muted active:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
                <Icon className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{desc}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      </Body>
    </>
  )
}
