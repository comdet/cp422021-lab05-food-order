<script setup>
import { ref } from 'vue'
import { useOrderStore } from '../stores/order'
import StaffDialog from '../components/StaffDialog.vue'
import BillDialog from '../components/BillDialog.vue'

const order = useOrderStore()

const snackbar = ref(false)
const snackText = ref('')
const staffOpen = ref(false)
const billOpen = ref(false)

function showSnack(text) {
  snackText.value = text
  snackbar.value = true
}

// สถานะแต่ละขั้น: มีทั้งสี + ไอคอน + คำ (ไม่สื่อด้วยสีอย่างเดียว §8.3)
const statusMeta = {
  'ส่งครัว': { color: 'info', icon: 'mdi-clipboard-text-clock-outline' },
  'กำลังทำ': { color: 'warning', icon: 'mdi-pot-steam-outline' },
  'เสิร์ฟแล้ว': { color: 'success', icon: 'mdi-check-circle-outline' }
}

// เวลารูปแบบไทย (ปีพุทธ) ให้ระบบทำเอง ไม่บวก +543 (skill §3.4)
function thaiDateTime(d) {
  if (!d) return ''
  return new Intl.DateTimeFormat('th-TH', { dateStyle: 'long', timeStyle: 'short' }).format(d)
}

function optionText(it) {
  const parts = []
  if (it.spice) parts.push(it.spice)
  if (it.sweet) parts.push(it.sweet)
  if (it.toppings && it.toppings.length) parts.push('+ ' + it.toppings.map((t) => t.name).join(', '))
  return parts.join(' · ')
}

function onStaffCall(reason) {
  order.callStaff(reason)
  showSnack('เรียกพนักงานแล้ว: ' + reason)
}
</script>

<template>
  <v-container class="py-6" style="max-width: 900px">
    <div class="d-flex align-center flex-wrap ga-2 mb-4">
      <span class="text-h4 font-weight-bold">ติดตามออเดอร์</span>
      <v-spacer />
      <v-btn v-if="order.hasOrders" variant="tonal" prepend-icon="mdi-plus" to="/menu">สั่งเพิ่ม</v-btn>
    </div>

    <!-- สถานะว่าง: ไอคอน + ข้อความ + ทางออก -->
    <div v-if="!order.hasOrders" class="text-center py-12 text-medium-emphasis">
      <v-icon size="56" class="mb-2">mdi-receipt-text-clock-outline</v-icon>
      <div class="text-body-1 mb-4">ยังไม่มีออเดอร์ที่ส่งเข้าครัว</div>
      <v-btn to="/menu" prepend-icon="mdi-silverware-fork-knife">ไปสั่งอาหาร</v-btn>
    </div>

    <template v-else>
      <!-- แต่ละออเดอร์ -->
      <v-card v-for="o in order.orders" :key="o.no" border class="mb-4">
        <v-card-item>
          <div class="d-flex align-center flex-wrap ga-2">
            <v-chip color="primary" size="small" prepend-icon="mdi-silverware">ออเดอร์ #{{ o.no }}</v-chip>
            <span class="text-body-2">โต๊ะ {{ o.table }}</span>
            <v-spacer />
            <span class="text-caption text-medium-emphasis">ส่งเมื่อ {{ thaiDateTime(o.at) }}</span>
          </div>
        </v-card-item>
        <v-divider />

        <!-- รายการในออเดอร์ + สถานะรายเมนู + ปุ่มไล่สถานะ -->
        <v-list lines="two" density="comfortable">
          <template v-for="(it, idx) in o.items" :key="it.lineId">
            <v-divider v-if="idx > 0" />
            <v-list-item>
              <v-list-item-title class="font-weight-medium">{{ it.name }} × {{ it.qty }}</v-list-item-title>
              <v-list-item-subtitle v-if="optionText(it)">{{ optionText(it) }}</v-list-item-subtitle>
              <v-list-item-subtitle v-if="it.note" class="text-secondary">หมายเหตุ: {{ it.note }}</v-list-item-subtitle>

              <template #append>
                <div class="d-flex flex-column flex-sm-row align-end align-sm-center ga-2">
                  <v-chip
                    :color="statusMeta[it.status].color"
                    :prepend-icon="statusMeta[it.status].icon"
                    size="small"
                    variant="tonal"
                  >
                    {{ it.status }}
                  </v-chip>
                  <v-btn
                    v-if="it.status !== 'เสิร์ฟแล้ว'"
                    size="small"
                    variant="text"
                    append-icon="mdi-arrow-right"
                    @click="order.advanceItem(o.no, it.lineId)"
                  >
                    ไล่สถานะ
                  </v-btn>
                </div>
              </template>
            </v-list-item>
          </template>
        </v-list>
      </v-card>

      <!-- ปุ่มการกระทำ: เรียกพนักงาน + เช็คบิล -->
      <div class="d-flex flex-column flex-sm-row ga-3 mt-2">
        <v-btn variant="tonal" prepend-icon="mdi-bell-outline" @click="staffOpen = true">เรียกพนักงาน</v-btn>
        <v-spacer class="d-none d-sm-block" />
        <v-btn prepend-icon="mdi-receipt-text-outline" @click="billOpen = true">เช็คบิล / แยกบิล</v-btn>
      </div>
    </template>

    <!-- คำขอเรียกพนักงานที่ค้างอยู่ -->
    <template v-if="order.staffRequests.length > 0">
      <div class="text-subtitle-2 mt-8 mb-2">กำลังเรียกพนักงาน</div>
      <v-chip
        v-for="r in order.staffRequests"
        :key="r.id"
        color="warning"
        variant="tonal"
        class="me-2 mb-2"
        closable
        prepend-icon="mdi-bell-ring-outline"
        @click:close="order.resolveStaff(r.id)"
      >
        {{ r.reason }}
      </v-chip>
    </template>

    <StaffDialog v-model="staffOpen" @call="onStaffCall" />
    <BillDialog v-model="billOpen" />
    <v-snackbar v-model="snackbar" :timeout="2000" location="bottom">{{ snackText }}</v-snackbar>
  </v-container>
</template>
