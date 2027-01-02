import * as React from "react"
import { EXTRACTED, INITIAL_STATUS, matchesContract, type Conditions, type FieldKey, type Status } from "@/data"

export type Screen = "home" | "method" | "attach" | "result" | "edit" | "final" | "done"

export interface Attachment {
  id: number
  url: string
  name: string
}

export interface AppState {
  stack: Screen[]
  registered: boolean
  attachment: Attachment | null
  extractedFor: number | null // 어떤 첨부 파일로 추출했는지
  values: Conditions
  status: Record<FieldKey, Status>
  editing: FieldKey | null
}

const initial: AppState = {
  stack: ["home"],
  registered: false,
  attachment: null,
  extractedFor: null,
  values: EXTRACTED,
  status: INITIAL_STATUS,
  editing: null,
}

interface Store {
  state: AppState
  screen: Screen
  go: (s: Screen) => void
  back: () => void
  goHome: () => void
  attach: (url: string, name: string) => void
  removeAttachment: () => void
  finishExtraction: () => void
  startEdit: (k: FieldKey) => void
  saveField: (k: FieldKey, next: Conditions) => void
  register: () => void
  toast: (msg: string) => void
  toastMsg: string | null
}

const Ctx = React.createContext<Store | null>(null)

// 프로토타입이 다시 게시될 때 진행 상태를 복원 (새로고침하면 처음 상태)
type Hot = { snapshot: (fn: () => unknown) => void; data?: unknown }
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AppState>(() => {
    const saved = hot?.data as AppState | undefined
    return saved && Array.isArray(saved.stack) ? saved : initial
  })
  const [toastMsg, setToast] = React.useState<string | null>(null)
  const ref = React.useRef(state)
  ref.current = state

  React.useEffect(() => {
    hot?.snapshot(() => ref.current)
  }, [])

  const timer = React.useRef<number>(0)
  const toast = React.useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const set = (fn: (s: AppState) => AppState) => setState((s) => fn(s))

  const store: Store = {
    state,
    screen: state.stack[state.stack.length - 1],
    toastMsg,
    toast,
    go: (sc) => set((s) => ({ ...s, stack: [...s.stack, sc] })),
    back: () => set((s) => ({ ...s, stack: s.stack.length > 1 ? s.stack.slice(0, -1) : s.stack })),
    goHome: () => set((s) => ({ ...s, stack: ["home"] })),
    attach: (url, name) => set((s) => ({ ...s, attachment: { id: Date.now(), url, name } })),
    removeAttachment: () => set((s) => ({ ...s, attachment: null })),
    // 새 파일로 추출하면 값과 상태를 추출 결과로 초기화, 같은 파일이면 수정 내용 유지
    finishExtraction: () =>
      set((s) => {
        const same = s.attachment && s.extractedFor === s.attachment.id
        return {
          ...s,
          extractedFor: s.attachment?.id ?? null,
          values: same ? s.values : EXTRACTED,
          status: same ? s.status : INITIAL_STATUS,
          stack: [...s.stack, "result"],
        }
      }),
    startEdit: (k) => set((s) => ({ ...s, editing: k, stack: [...s.stack, "edit"] })),
    saveField: (k, next) =>
      set((s) => {
        const changed = JSON.stringify(next[k]) !== JSON.stringify(EXTRACTED[k])
        const prev = s.status[k]
        const st: Status = changed ? "edited" : prev === "check" || prev === "edited" ? "confirmed" : prev
        return {
          ...s,
          values: { ...s.values, [k]: next[k] },
          status: { ...s.status, [k]: st },
          editing: null,
          stack: s.stack.slice(0, -1),
        }
      }),
    register: () => {
      // Useberry UT 판별용 해시. Useberry는 화면이 바뀔 때 주소를 비교하므로 완료 화면을 그리기 전에 바꾼다 (뒤로 가기 기록은 늘리지 않는다)
      history.replaceState(history.state, "", matchesContract(state.values) ? "#ut-done-correct" : "#ut-done-incorrect")
      set((s) => ({ ...s, registered: true, stack: [...s.stack, "done"] }))
    },
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// 퇴장 중인 화면은 나가기 직전 상태로 고정한다 (전환 중에 내용이 바뀌거나 editing이 비는 것을 막는다)
export function FreezeStore({ frozen, children }: { frozen: boolean; children: React.ReactNode }) {
  const store = useStore()
  const last = React.useRef(store)
  if (!frozen) last.current = store
  return <Ctx.Provider value={last.current}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = React.useContext(Ctx)
  if (!s) throw new Error("StoreProvider 필요")
  return s
}
