// src/motion.css의 공통 모션 토큰을 스크립트에서 읽는다 (값을 두 곳에 적지 않기 위해)
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export type Duration = "instant" | "fast" | "normal" | "slow" | "extended" | "status"
export type Easing = "enter" | "exit" | "standard"

export function durationMs(name: Duration) {
  const v = token(`--transition-duration-${name}`)
  return v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000
}

export function easing(name: Easing) {
  return (token(`--ease-${name}`).match(/\(([^)]*)\)/)?.[1] ?? "0,0,1,1").split(",").map(Number) as [number, number, number, number]
}

// 화면 전환이 끝났다고 보는 시점. 첫 프레임이 늦게 그려져도 마지막이 잘리지 않게 조금 여유를 둔다
export const screenTransitionMs = () => durationMs("normal") + 50
