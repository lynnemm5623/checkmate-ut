// 더미 근로계약서 이미지 (가상의 사업장·인물). 휴대폰으로 찍은 사진처럼 살짝 기울어진 종이로 표현한다.
// 계약서 원본 값: 시급 10,320원 / 월·수·금 / 18:00~23:00 / 휴게 30분 / 매월 10일

const rows: [string, string][] = [
  ["1. 근로계약기간", "2026년 12월 1일부터 2027년 5월 31일까지"],
  ["2. 근무장소", "카페 소소한하루 망원점 (서울시 마포구 망원로 12)"],
  ["3. 업무의 내용", "음료 제조, 매장 정리 및 마감 업무"],
]

function svg() {
  const font = `font-family="'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"`
  const t = (x: number, y: number, s: string, size = 15, weight = 400, fill = "#222") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${font}>${s}</text>`

  let y = 168
  const body: string[] = []
  for (const [k, v] of rows) {
    body.push(t(60, y, k, 15, 700), t(220, y, v, 15))
    y += 40
  }
  // 4. 근로일 및 근로시간 (표)
  body.push(t(60, y, "4. 근로일 및 근로시간", 15, 700))
  y += 18
  const tableTop = y
  const cols = [60, 170, 300, 430, 600]
  const head = ["근로일", "시업 시각", "종업 시각", "휴게시간"]
  const vals = ["월 · 수 · 금", "18시 00분", "23시 00분", "20시 00분 ~ 20시 30분 (30분)"]
  body.push(`<rect x="60" y="${tableTop}" width="540" height="72" fill="none" stroke="#555" stroke-width="1.2"/>`)
  body.push(`<line x1="60" y1="${tableTop + 34}" x2="600" y2="${tableTop + 34}" stroke="#555" stroke-width="1"/>`)
  body.push(`<rect x="60" y="${tableTop}" width="540" height="34" fill="#eeeae2"/>`)
  for (let i = 1; i < 4; i++) body.push(`<line x1="${cols[i]}" y1="${tableTop}" x2="${cols[i]}" y2="${tableTop + 72}" stroke="#555" stroke-width="1"/>`)
  head.forEach((h, i) => body.push(t(cols[i] + 12, tableTop + 23, h, 14, 700)))
  vals.forEach((v, i) => body.push(t(cols[i] + 12, tableTop + 59, v, i === 3 ? 12.5 : 14)))
  y = tableTop + 72 + 30
  body.push(t(76, y, "- 주휴일: 매주 일요일", 14, 400, "#333"))
  y += 44

  body.push(t(60, y, "5. 임금", 15, 700))
  y += 32
  body.push(t(76, y, "- 시간급: 10,320원", 15))
  y += 30
  body.push(t(76, y, "- 임금지급일: 매월 10일 (휴일의 경우 전일 지급)", 15))
  y += 30
  body.push(t(76, y, "- 지급방법: 근로자 명의 예금통장에 입금", 15))
  y += 44
  body.push(t(60, y, "6. 연차유급휴가: 근로기준법에서 정하는 바에 따라 부여함", 15, 700))
  y += 40
  body.push(t(60, y, "7. 사회보험 적용여부: ☑ 고용보험  ☑ 산재보험  ☐ 국민연금  ☐ 건강보험", 14, 700))
  y += 40
  body.push(t(60, y, "8. 기타: 이 계약에 정함이 없는 사항은 근로기준법령에 의함", 15, 700))
  y += 58
  body.push(t(250, y, "2026년  11월  28일", 16, 700))
  y += 50
  body.push(t(60, y, "(사업주)  사업체명: 카페 소소한하루    대표자: 박서진  (서명)", 14))
  y += 34
  body.push(t(60, y, "(근로자)  성      명: 김하늘    연락처: 010-0000-0000  (서명)", 14))
  // 서명 낙서
  body.push(`<path d="M520 ${y - 52} c10 -18 22 6 30 -10 s14 12 24 -4" stroke="#1d3c8f" stroke-width="2" fill="none"/>`)
  body.push(`<path d="M500 ${y - 12} c8 -16 18 8 26 -8 s12 10 22 -6 s10 4 16 0" stroke="#1d3c8f" stroke-width="2" fill="none"/>`)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="1040" viewBox="0 0 760 1040">
  <defs>
    <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b8579"/><stop offset="1" stop-color="#5f5a52"/></linearGradient>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.08"/></linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-opacity="0.35"/></filter>
  </defs>
  <rect width="760" height="1040" fill="url(#desk)"/>
  <g transform="translate(50 40) rotate(-1.2 330 480)" filter="url(#sh)">
    <rect width="660" height="960" fill="#fbfaf6"/>
    ${t(170, 80, "표준근로계약서 (단시간근로자)", 26, 800, "#111")}
    ${t(60, 122, "카페 소소한하루(이하 \"사업주\")와 김하늘(이하 \"근로자\")은 다음과 같이 근로계약을 체결한다.", 12.5, 400, "#333")}
    ${body.join("\n    ")}
    <rect width="660" height="960" fill="url(#light)"/>
  </g>
</svg>`
}

// ── 항목별 원본 위치 (뷰어 자동 확대용) ─────────────────────────────
// 종이 좌표(위 svg()의 x, y)를 이미지 좌표로 바꾼다: translate(50 40) 후 (330,480) 기준 -1.2도 회전
export const CONTRACT_SIZE = { width: 760, height: 1040 }

export interface Region {
  x: number
  y: number
  w: number
  h: number
}

function paperToImage(x: number, y: number) {
  const a = (-1.2 * Math.PI) / 180
  const dx = x - 330
  const dy = y - 480
  return { x: 50 + 330 + dx * Math.cos(a) - dy * Math.sin(a), y: 40 + 480 + dx * Math.sin(a) + dy * Math.cos(a) }
}

// 종이 좌표의 사각형 → 회전을 반영해 모서리 네 점을 감싸는 이미지 좌표 사각형
function paperRect(x1: number, y1: number, x2: number, y2: number): Region {
  const pts = [paperToImage(x1, y1), paperToImage(x2, y1), paperToImage(x1, y2), paperToImage(x2, y2)]
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  return { x: minX, y: minY, w: Math.max(...xs) - minX, h: Math.max(...ys) - minY }
}

// 표: y 306~378 (머리행 306~340, 값 행 340~378), 열 경계 x 60 / 170 / 300 / 430 / 600
// 임금: 시간급 기준선 y 484, 임금지급일 기준선 y 514 (글자 높이 약 15px)
export const CONTRACT_REGIONS = {
  wage: paperRect(60, 462, 300, 494), // "- 시간급: 10,320원"
  days: paperRect(60, 306, 170, 378), // 근로일 칸
  hours: paperRect(170, 306, 430, 378), // 시업·종업 시각 칸
  breakTime: paperRect(430, 306, 600, 378), // 휴게시간 칸
  payday: paperRect(60, 492, 330, 524), // "- 임금지급일: 매월 10일"
} as const

// ── 자동 추출된 텍스트 위치 (원본 보기 하이라이트용) ────────────────────
// 위 svg()를 브라우저에서 그려 각 값 글자의 위치를 잰 종이 좌표(getStartPositionOfChar / getSubStringLength / getBBox)
// 종이 그룹과 같은 transform(PAPER_TRANSFORM) 안에 그리면 기울기까지 원본과 맞는다
export const PAPER_TRANSFORM = "translate(50 40) rotate(-1.2 330 480)"

export const CONTRACT_HIGHLIGHTS: { key: string; x: number; y: number; w: number; h: number }[] = [
  { key: "wage", x: 141, y: 468, w: 59.6, h: 19.3 }, // 10,320원
  { key: "days", x: 72, y: 349.7, w: 67.8, h: 18.7 }, // 월 · 수 · 금
  { key: "hours-start", x: 182, y: 349.7, w: 63.8, h: 18.7 }, // 18시 00분
  { key: "hours-end", x: 312, y: 349.7, w: 63.8, h: 18.7 }, // 23시 00분
  { key: "breakTime", x: 442, y: 351.7, w: 169.7, h: 16.7 }, // 20시 00분 ~ 20시 30분 (30분)
  { key: "payday", x: 171, y: 498, w: 66.8, h: 19.3 }, // 매월 10일
]

export const SAMPLE_CONTRACT_URL ="data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg())
export const SAMPLE_CONTRACT_NAME = "IMG_2041.jpg"
