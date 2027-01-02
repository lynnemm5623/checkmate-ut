import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { viteSingleFile } from "vite-plugin-singlefile"

// 단일 HTML 파일로 빌드해 아티팩트로 공유할 수 있게 한다.
export default defineConfig({
  // 상대 경로: GitHub Pages의 /checkmate-ut/ 아래에서도, 로컬 루트에서도 그대로 동작한다
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
})
