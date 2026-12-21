import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { StoreProvider, useStore, type Screen } from "@/store"
import { HomeScreen } from "@/screens/home"
import { MethodScreen } from "@/screens/method"
import { AttachScreen } from "@/screens/attach"
import { ResultScreen } from "@/screens/result"
import { EditScreen } from "@/screens/edit"
import { FinalScreen } from "@/screens/final"
import { DoneScreen } from "@/screens/done"

const SCREENS: Record<Screen, () => JSX.Element> = {
  home: HomeScreen,
  method: MethodScreen,
  attach: AttachScreen,
  result: ResultScreen,
  edit: EditScreen,
  final: FinalScreen,
  done: DoneScreen,
}

function Router() {
  const { screen, state, toastMsg } = useStore()
  const Current = SCREENS[screen]
  // key로 화면마다 새로 마운트 (수정 화면은 항목별로)
  return (
    <>
      <div key={screen + (state.editing ?? "") + state.stack.length} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200">
        <Current />
      </div>
      <Toast msg={toastMsg} />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <PhoneFrame>
        <Router />
      </PhoneFrame>
    </StoreProvider>
  )
}
