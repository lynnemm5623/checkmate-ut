import * as React from "react"
import { cn } from "@/lib/utils"
import type { Region } from "@/contract"

// 근로계약서 원본 공통 뷰어
// - 한 손가락/마우스 드래그로 이동, 두 손가락 핀치·마우스 휠로 확대·축소 (중심점 기준)
// - 스크롤바 없이 transform으로 그리고, 이미지가 영역 밖으로 빠지지 않게 이동 범위를 제한
// - focus를 주면 처음에 그 영역(이미지 좌표)을 확대해서 보여 준다. 없으면 전체가 보이게 맞춘다
// - 확대 비율(%)은 "전체 맞춤"을 100%로 본 값

export interface ContractImageHandle {
  zoomBy: (factor: number) => void
}

interface View {
  s: number // 실제 배율 (이미지 원본 px → 화면 px)
  x: number
  y: number
}

const MAX_ZOOM = 10 // 전체 맞춤 대비 최대 배율
const FOCUS_PADDING = 0.85 // 자동 확대 시 영역 주변 여백

export const ContractImage = React.forwardRef<
  ContractImageHandle,
  {
    src: string
    alt: string
    focus?: Region | null
    onZoomChange?: (percent: number) => void
    /** 이미지 원본 좌표(px)로 그리는 SVG 내용. 이미지 위 별도 레이어에 그려져 이동·확대를 함께 따라간다 */
    overlay?: React.ReactNode
    className?: string
  }
>(function ContractImage({ src, alt, focus, onZoomChange, overlay, className }, ref) {
  const box = React.useRef<HTMLDivElement>(null)
  const [natural, setNatural] = React.useState<{ w: number; h: number } | null>(null)
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null)
  const [view, setView] = React.useState<View | null>(null)
  const viewRef = React.useRef<View | null>(null)
  const touched = React.useRef(false) // 사용자가 조작했는지 (영역 크기가 바뀔 때 초기화 여부)
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())
  const pinch = React.useRef<{ dist: number; cx: number; cy: number } | null>(null)
  const zoomCb = React.useRef(onZoomChange)
  zoomCb.current = onZoomChange

  const fit = natural && size ? Math.min(size.w / natural.w, size.h / natural.h) : 1

  // 배율·위치 제한: 이미지가 영역보다 크면 빈틈이 생기지 않게, 작으면 가운데 정렬
  const clamp = React.useCallback(
    (v: View): View => {
      if (!natural || !size) return v
      const s = Math.min(Math.max(v.s, fit), fit * MAX_ZOOM)
      const axis = (pos: number, img: number, vp: number) => (img <= vp ? (vp - img) / 2 : Math.min(0, Math.max(vp - img, pos)))
      return { s, x: axis(v.x, natural.w * s, size.w), y: axis(v.y, natural.h * s, size.h) }
    },
    [natural, size, fit]
  )

  const commit = React.useCallback(
    (v: View) => {
      const c = clamp(v)
      viewRef.current = c
      setView(c)
      zoomCb.current?.(Math.round((c.s / fit) * 100))
    },
    [clamp, fit]
  )

  // 초기 보기: focus 영역 확대 또는 전체 맞춤
  const initial = React.useCallback((): View | null => {
    if (!natural || !size) return null
    if (!focus) return { s: fit, x: 0, y: 0 }
    // 최대 배율을 넘지 않게 먼저 제한한 뒤, 그 배율로 영역 중심을 가운데에 둔다
    const s = Math.min(Math.min(size.w / focus.w, size.h / focus.h) * FOCUS_PADDING, fit * MAX_ZOOM)
    const cx = focus.x + focus.w / 2
    const cy = focus.y + focus.h / 2
    return { s, x: size.w / 2 - cx * s, y: size.h / 2 - cy * s }
  }, [natural, size, focus, fit])

  React.useEffect(() => {
    if (touched.current && viewRef.current) {
      commit(viewRef.current) // 영역 크기만 바뀐 경우 현재 보기를 유지한 채 다시 제한
      return
    }
    const v = initial()
    if (v) commit(v)
  }, [initial, commit])

  // 영역 크기 감시 (바텀시트가 열리는 동안 크기가 바뀐다)
  React.useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      if (width && height) setSize((p) => (p && p.w === width && p.h === height ? p : { w: width, h: height }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 새 이미지가 들어오면 다시 처음 보기로
  React.useEffect(() => {
    touched.current = false
  }, [src])

  // (px, py) 화면 점을 고정한 채 factor만큼 확대
  const zoomAt = React.useCallback(
    (factor: number, px: number, py: number) => {
      const v = viewRef.current
      if (!v) return
      const s = Math.min(Math.max(v.s * factor, fit), fit * MAX_ZOOM)
      const k = s / v.s
      touched.current = true
      commit({ s, x: px - (px - v.x) * k, y: py - (py - v.y) * k })
    },
    [commit, fit]
  )

  React.useImperativeHandle(
    ref,
    () => ({
      zoomBy: (f) => size && zoomAt(f, size.w / 2, size.h / 2),
    }),
    [zoomAt, size]
  )

  // 마우스 휠 (passive: false여야 페이지 스크롤을 막을 수 있다)
  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      zoomAt(Math.exp(-delta * 0.0015), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [zoomAt])

  const local = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const pinchInfo = () => {
    const [a, b] = [...pointers.current.values()]
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 캡처할 수 없는 포인터여도 조작은 계속한다
    }
    pointers.current.set(e.pointerId, local(e))
    pinch.current = pointers.current.size === 2 ? pinchInfo() : null
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId)
    const v = viewRef.current
    if (!prev || !v) return
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    touched.current = true
    if (pointers.current.size === 1) {
      commit({ ...v, x: v.x + p.x - prev.x, y: v.y + p.y - prev.y })
    } else if (pointers.current.size === 2 && pinch.current) {
      const now = pinchInfo()
      const before = pinch.current
      const s = Math.min(Math.max(v.s * (now.dist / before.dist), fit), fit * MAX_ZOOM)
      const k = s / v.s
      // 이전 중심점 기준으로 확대한 뒤 중심점이 움직인 만큼 이동
      commit({
        s,
        x: now.cx - (before.cx - v.x) * k,
        y: now.cy - (before.cy - v.y) * k,
      })
      pinch.current = now
    }
  }

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    // 두 손가락 → 한 손가락이 되면 남은 손가락 위치부터 다시 드래그 (점프 방지)
    pinch.current = pointers.current.size === 2 ? pinchInfo() : null
  }

  return (
    <div
      ref={box}
      className={cn("relative touch-none select-none overflow-hidden overscroll-contain bg-neutral-100 cursor-grab active:cursor-grabbing", className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth || 760, h: e.currentTarget.naturalHeight || 1040 })}
        className="pointer-events-none absolute top-0 left-0 max-w-none origin-top-left"
        style={{
          width: natural?.w,
          height: natural?.h,
          transform: view ? `translate(${view.x}px, ${view.y}px) scale(${view.s})` : undefined,
          visibility: view ? "visible" : "hidden",
        }}
      />
      {overlay && natural && view && (
        <svg
          aria-hidden
          width={natural.w}
          height={natural.h}
          viewBox={`0 0 ${natural.w} ${natural.h}`}
          className="pointer-events-none absolute top-0 left-0 origin-top-left overflow-visible"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
        >
          {overlay}
        </svg>
      )}
    </div>
  )
})
