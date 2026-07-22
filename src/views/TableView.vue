<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '../stores/order'

const router = useRouter()
const order = useOrderStore()

// รายชื่อโต๊ะจำลอง
const tables = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'B1', 'B2', 'B3', 'B4']
const picked = ref(order.table || null)

// เลือกโต๊ะแล้วไปหน้าเมนู
function confirmTable() {
  if (!picked.value) return
  order.selectTable(picked.value)
  router.push('/menu')
}

// จำลองการสแกน QR ที่โต๊ะ: ถ้าเลือกไว้แล้วใช้ค่านั้น ถ้ายังไม่เลือกใช้โต๊ะ A5
function scanTable() {
  const t = picked.value || 'A5'
  order.selectTable(t)
  picked.value = t
  router.push('/menu')
}
</script>

<template>
  <v-container class="py-8" style="max-width: 760px">
    <!-- ส่วนหัว: ลำดับชั้นชัด หัวข้อใหญ่ + คำอธิบายเล็ก (skill §2) -->
    <div class="text-h4 font-weight-bold mb-1">ยินดีต้อนรับ</div>
    <p class="text-body-1 text-medium-emphasis mb-6">
      กรุณาเลือกโต๊ะของคุณก่อนเริ่มสั่งอาหาร (จำลองการสแกน QR ที่โต๊ะ)
    </p>

    <v-card class="pa-6" border>
      <!-- ทางลัด: สแกน QR (ปุ่มหลัก เด่นสุดในหน้า) -->
      <v-btn
        size="large"
        block
        prepend-icon="mdi-qrcode-scan"
        class="mb-6"
        @click="scanTable"
      >
        สแกนโต๊ะ (จำลอง QR)
      </v-btn>

      <div class="d-flex align-center mb-4">
        <v-divider />
        <span class="text-caption text-medium-emphasis px-3 flex-shrink-0 text-no-wrap">หรือเลือกโต๊ะเอง</span>
        <v-divider />
      </div>

      <!-- ตารางโต๊ะ: กริดปรับตามจอ (มือถือ 4 ช่อง / จอกว้างขึ้น) — เลือกแล้วไฮไลต์ -->
      <v-row dense>
        <v-col v-for="t in tables" :key="t" cols="3" sm="2">
          <v-btn
            block
            :variant="picked === t ? 'flat' : 'outlined'"
            :aria-pressed="picked === t"
            @click="picked = t"
          >
            {{ t }}
          </v-btn>
        </v-col>
      </v-row>

      <!-- ยืนยัน: กดได้เมื่อเลือกแล้ว (ปิดกันพลาด) -->
      <v-expand-transition>
        <div v-if="picked" class="mt-6 d-flex flex-column flex-sm-row align-sm-center ga-3">
          <span class="text-body-2">
            กำลังจะสั่งอาหารสำหรับ <strong>โต๊ะ {{ picked }}</strong>
          </span>
          <v-spacer />
          <v-btn append-icon="mdi-arrow-right" @click="confirmTable">เลือกโต๊ะนี้</v-btn>
        </div>
      </v-expand-transition>
    </v-card>
  </v-container>
</template>
