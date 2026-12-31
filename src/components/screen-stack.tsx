import * as React from "react"
import { screenTransitionMs } from "@/lib/motion"
import { cn } from "@/lib/utils"

// 화면 스택 전환. 하위 화면은 오른쪽에서 들어오고(push), 뒤로 가면 오른쪽으로 나간다(pop).
// 아래에 쌓인 화면은 숨긴 채 유지해서 돌아왔을 때 스크롤 위치와 선택 상태가 그대로 남는다.
// 전환 중에는 모든 화면을 inert로 막아 중복 클릭으로 여러 번 이동하지 않게 한다.

type Kind = "push" | "pop" | "fade"

interface Layer<S> {
  id: number
  screen: S
}

interface Nav<S> {
  stack: S[]
  layers: Layer<S>[]
  leaving: Layer<S> | null
  kind: Kind | null
  nextId: number
}

function move<S>(nav: Nav<S>, stack: S[], fade: boolean): Nav<S> {
  let same = 0
  while (same < stack.length && same < nav.stack.length && stack[same] === nav.stack[same]) same++
  const added = stack.slice(same).map((screen, i) => ({ id: nav.nextId + i, screen }))
  const kind: Kind | null = stack.length > nav.stack.length ? (fade ? "fade" : "push") : stack.length < nav.stack.length ? "pop" : null
  return {
    stack,
    layers: [...nav.layers.slice(0, same), ...added],
    leaving: kind === "pop" ? nav.layers[nav.layers.length - 1] : null,
    kind,
    nextId: nav.nextId + added.length,
  }
}

const SLIDE = "transition-none fill-mode-both duration-normal"
// 위 화면: 화면 너비만큼 이동. 아래 화면: 같은 방향으로 1/4만 이동해 이어진 느낌을 준다 (모션 감소 설정에서는 움직이지 않는다)
const TOP: Record<Kind, string> = {
  push: `${SLIDE} ease-enter animate-in slide-in-from-right`,
  pop: `${SLIDE} ease-exit animate-in slide-in-from-left-[25%] motion-reduce:animate-none`,
  fade: `${SLIDE} ease-standard animate-in fade-in-0`,
}
const UNDER: Record<Kind, string> = {
  push: `${SLIDE} ease-enter animate-out slide-out-to-left-[25%] motion-reduce:animate-none`,
  pop: "invisible",
  fade: "",
}
const LEAVING = `${SLIDE} ease-exit animate-out slide-out-to-right`

export function ScreenStack<S extends string>({
  stack,
  fade,
  children,
}: {
  stack: S[]
  fade: boolean // 이번 진입을 Slide 대신 Fade로 (추출 로딩 → 추출 결과)
  children: (screen: S, leaving: boolean) => React.ReactNode
}) {
  const [nav, setNav] = React.useState<Nav<S>>(() => ({
    stack,
    layers: stack.map((screen, id) => ({ id, screen })),
    leaving: null,
    kind: null,
    nextId: stack.length,
  }))
  if (nav.stack !== stack) setNav(move(nav, stack, fade))

  const { layers, leaving, kind } = nav
  React.useEffect(() => {
    if (!kind) return
    const t = window.setTimeout(() => setNav((n) => ({ ...n, leaving: null, kind: null })), screenTransitionMs())
    return () => window.clearTimeout(t)
  }, [kind, stack])

  const top = layers.length - 1
  return (
    <div className="relative isolate min-h-0 flex-1 overflow-hidden">
      {[...layers, ...(leaving ? [leaving] : [])].map((l, i) => (
        <div
          key={l.id}
          inert={kind !== null || i !== top}
          className={cn(
            "absolute inset-0 isolate flex flex-col bg-background",
            i > top ? LEAVING : i === top ? kind && TOP[kind] : i === top - 1 && kind ? UNDER[kind] : "invisible"
          )}
        >
          {children(l.screen, i > top)}
        </div>
      ))}
    </div>
  )
}
