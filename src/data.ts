// 근로조건 데이터 모델, 더미 추출 결과, 검증·표시 함수

export type FieldKey = "wage" | "days" | "hours" | "breakTime" | "payday"

export interface Conditions {
  wage: string // 숫자 문자열 (원)
  days: string[] // ["월","수","금"]
  hours: { start: string; end: string; overnight: boolean } // "18:00"
  breakTime: string // "0" | "30" | "60" | "90" (분)
  payday: string // "1"~"31" | "last"
}

// 추출 상태: extracted(추출 완료) / check(확인 필요) / confirmed(확인 완료) / edited(수정됨)
export type Status = "extracted" | "check" | "confirmed" | "edited"

export const FIELD_ORDER: FieldKey[] = ["wage", "days", "hours", "breakTime", "payday"]

export const FIELD_LABEL: Record<FieldKey, string> = {
  wage: "시급",
  days: "정기 근무 요일",
  hours: "근무시간",
  breakTime: "휴게시간",
  payday: "급여 지급일",
}

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"]

// 테스트 기준 날짜 고정 (월요일, 근무일). 참가자마다 같은 화면을 보도록 실제 날짜를 쓰지 않는다
export const TODAY = new Date(2026, 11, 21)

// 계약서에 적힌 근무지 (홈 화면 표시용)
export const WORKPLACE_NAME = "카페 소소한하루"

// 더미 OCR 결과. 근무시간 종료 시각을 일부러 계약서(23:00)와 다르게 넣었다.
export const EXTRACTED: Conditions = {
  wage: "10320",
  days: ["월", "수", "금"],
  hours: { start: "18:00", end: "22:00", overnight: false },
  breakTime: "30",
  payday: "10",
}

// 계약서 원본 값 (src/contract.ts의 이미지와 같다). UT 성공 판별에만 쓰고 화면에는 보여 주지 않는다
const CONTRACT_VALUES: Conditions = {
  ...EXTRACTED,
  hours: { start: "18:00", end: "23:00", overnight: false },
}

// 등록한 값이 계약서 원본과 모두 같은지. 입력 형식 차이(앞자리 0, 요일 선택 순서, 결과에 영향이 없는 자정 체크)는 무시한다
export function matchesContract(c: Conditions) {
  const t = CONTRACT_VALUES
  return (
    Number(c.wage) === Number(t.wage) &&
    formatValue("days", c) === formatValue("days", t) &&
    c.hours.start === t.hours.start &&
    c.hours.end === t.hours.end &&
    c.breakTime === t.breakTime &&
    c.payday === t.payday
  )
}

// 확인 필요 항목: 근무시간(실제 오류), 휴게시간(인식 불확실, 실제 값은 맞음)
export const INITIAL_STATUS: Record<FieldKey, Status> = {
  wage: "extracted",
  days: "extracted",
  hours: "check",
  breakTime: "check",
  payday: "extracted",
}

// 확인 필요 사유. 올바른 값은 알려주지 않는다.
export const CHECK_REASON: Partial<Record<FieldKey, string>> = {
  hours: "글자 인식이 불확실해요. 계약서 원본과 같은지 확인해 주세요.",
  breakTime: "표 안의 글씨가 작아 정확하지 않을 수 있어요. 원본과 비교해 주세요.",
}

export const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0")
  return `${h}:${i % 2 ? "30" : "00"}`
})

export const BREAK_OPTIONS = [
  { value: "0", label: "없음" },
  { value: "30", label: "30분" },
  { value: "60", label: "1시간" },
  { value: "90", label: "1시간 30분" },
]

export const PAYDAY_OPTIONS = [
  ...Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: `매월 ${i + 1}일` })),
  { value: "last", label: "매월 말일" },
]

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

// 하루 근무 시간(분), 휴게시간 제외 전
export function shiftMinutes(h: Conditions["hours"]) {
  let d = toMin(h.end) - toMin(h.start)
  if (d <= 0) d += 24 * 60
  return d
}

export function paidMinutes(c: Conditions) {
  return Math.max(0, shiftMinutes(c.hours) - Number(c.breakTime || 0))
}

export const won = (n: number) => n.toLocaleString("ko-KR") + "원"

export function formatValue(key: FieldKey, c: Conditions): string {
  switch (key) {
    case "wage":
      return c.wage ? won(Number(c.wage)) : "-"
    case "days":
      return c.days.length ? WEEKDAYS.filter((d) => c.days.includes(d)).join(" · ") : "-"
    case "hours": {
      const tail = toMin(c.hours.end) <= toMin(c.hours.start) ? " (다음 날)" : ""
      return `${c.hours.start} ~ ${c.hours.end}${tail}`
    }
    case "breakTime":
      return BREAK_OPTIONS.find((o) => o.value === c.breakTime)?.label ?? "-"
    case "payday":
      return PAYDAY_OPTIONS.find((o) => o.value === c.payday)?.label ?? "-"
  }
}

export function isSame(key: FieldKey, a: Conditions, b: Conditions) {
  return JSON.stringify(a[key]) === JSON.stringify(b[key])
}

// 형식 검증. 오류 메시지 또는 null
export function validate(key: FieldKey, c: Conditions): string | null {
  switch (key) {
    case "wage": {
      if (!c.wage) return "시급을 입력해 주세요."
      if (!/^\d+$/.test(c.wage)) return "숫자만 입력해 주세요."
      const n = Number(c.wage)
      if (n < 1000 || n > 100000) return "시급은 1,000원 ~ 100,000원 사이로 입력해 주세요."
      return null
    }
    case "days":
      return c.days.length ? null : "근무 요일을 하나 이상 선택해 주세요."
    case "hours": {
      if (!c.hours.start || !c.hours.end) return "시작·종료 시각의 시와 분을 모두 입력해 주세요."
      if (c.hours.start === c.hours.end) return "시작 시각과 종료 시각이 같아요."
      if (toMin(c.hours.end) < toMin(c.hours.start) && !c.hours.overnight)
        return "종료 시각이 시작 시각보다 빨라요. 자정을 넘는 근무라면 아래에서 체크해 주세요."
      return null
    }
    case "breakTime": {
      if (c.breakTime === "") return "휴게시간을 선택해 주세요."
      if (Number(c.breakTime) >= shiftMinutes(c.hours)) return "휴게시간이 근무시간보다 길어요."
      return null
    }
    case "payday":
      return c.payday ? null : "급여 지급일을 선택해 주세요."
  }
}

// 이번 달 근무 일수 / 오늘 근무 여부 (정기 근무표 연동 더미 계산)
const DAY_INDEX: Record<string, number> = { 일: 0, 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6 }

export function monthWorkDays(c: Conditions, now = TODAY) {
  const y = now.getFullYear()
  const m = now.getMonth()
  const last = new Date(y, m + 1, 0).getDate()
  const set = new Set(c.days.map((d) => DAY_INDEX[d]))
  let n = 0
  for (let d = 1; d <= last; d++) if (set.has(new Date(y, m, d).getDay())) n++
  return n
}

export function expectedPay(c: Conditions, now = TODAY) {
  return Math.round((monthWorkDays(c, now) * paidMinutes(c) * Number(c.wage || 0)) / 60)
}

export function worksToday(c: Conditions, now = TODAY) {
  const name = Object.keys(DAY_INDEX).find((k) => DAY_INDEX[k] === now.getDay())!
  return c.days.includes(name)
}

export const hoursText = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}시간 ${m}분` : `${h}시간`
}
