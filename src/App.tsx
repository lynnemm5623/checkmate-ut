import * as React from "react"
import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { ScreenStack } from "@/components/screen-stack"
import { FreezeStore, StoreProvider, useStore, type Screen } from "@/store"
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
  const { state, toastMsg } = useStore()
  // 추출이 막 끝나 결과 화면으로 갈 때만 Fade, 나머지 이동은 Slide
  const extracted = React.useRef(state.extractedFor)
  const fade = extracted.current !== state.extractedFor
  React.useEffect(() => {
    extracted.current = state.extractedFor
  }, [state.extractedFor])
  return (
    <>
      <ScreenStack stack={state.stack} fade={fade}>
        {(screen, leaving) => {
          const Current = SCREENS[screen]
          return (
            <FreezeStore frozen={leaving}>
              {/* 등록하면 홈 구성이 바뀌므로 홈을 새로 그려 맨 위부터 보여 준다 */}
              <Current key={screen === "home" ? String(state.registered) : screen} />
            </FreezeStore>
          )
        }}
      </ScreenStack>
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
