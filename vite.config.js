import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// การตั้งค่า Vite แบบมาตรฐาน — โหลด plugin ของ Vue พอให้ไฟล์ .vue ทำงานได้
// ค่าเริ่มต้น: dev server เปิดที่ http://localhost:5173 (ถ้าพอร์ตไม่ว่างจะขยับให้เอง)
export default defineConfig({
  plugins: [vue()]
})
