<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useOrderStore } from './stores/order'
import { CATEGORIES } from './data/menu'

const order = useOrderStore()
const router = useRouter()
const route = useRoute()

// โครงหน้ามาตรฐาน (skill §5): แถบข้างเป็นหมวดหมู่ — permanent บนจอกว้าง, hamburger บนมือถือ (§6)
const { mdAndUp } = useDisplay()
const drawer = ref(mdAndUp.value)

// ไอคอนประจำหมวด (ช่วยการเข้าถึง: ไม่สื่อด้วยข้อความอย่างเดียว)
const catIcon = {
  'ทั้งหมด': 'mdi-silverware-fork-knife',
  'จานหลัก': 'mdi-rice',
  'ของทานเล่น': 'mdi-food-drumstick',
  'ของหวาน': 'mdi-cupcake',
  'เครื่องดื่ม': 'mdi-cup',
}

// เลือกหมวด: ตั้งค่าที่ store (แชร์กับหน้าเมนู) แล้วพาไปหน้าเมนู
function pickCategory(cat) {
  order.setCategory(cat)
  if (route.path !== '/menu') router.push('/menu')
  if (!mdAndUp.value) drawer.value = false
}
</script>

<template>
  <v-app>
    <!-- แถบบน: แบรนด์ + โต๊ะปัจจุบัน + ตะกร้า (ปุ่มเปิดแถบข้างเฉพาะมือถือ) -->
    <v-app-bar color="primary" flat>
      <!-- สำคัญ (design.md §2): ปุ่มบนแถบสี primary ต้องตั้ง color="white" ให้ตัดกับพื้น
           — vuetify.js ตั้ง defaults.VBtn.color='primary' ไว้ ถ้าไม่ทับ ปุ่มจะเป็นสีส้มบนพื้นส้ม = มองไม่เห็น -->
      <v-app-bar-nav-icon color="white" class="d-md-none" aria-label="เปิดเมนูหมวดหมู่" @click="drawer = !drawer" />
      <!-- ไม่ใส่ v-spacer: v-app-bar-title grow กินที่ว่างเองแล้วดันปุ่มไปขวา
           (ถ้าใส่ spacer จะไปแย่ง flex-grow กับ title ทำให้ชื่อร้านถูกบีบจนตัด) -->
      <v-app-bar-title class="text-white">
        <span class="font-weight-bold">ครัวคุณสมชาย</span>
        <span class="text-caption d-none d-sm-inline ms-2" style="opacity:.85">สั่งอาหารที่โต๊ะ</span>
      </v-app-bar-title>

      <!-- โต๊ะปัจจุบัน (คลิกไปหน้าเลือกโต๊ะ) — บนมือถือย่อเหลือไอคอน+รหัสโต๊ะ กันแถบแน่นจนชื่อร้านถูกตัด -->
      <v-btn to="/" variant="text" color="white" prepend-icon="mdi-table-chair" aria-label="เลือกโต๊ะ">
        <span class="d-none d-sm-inline">{{ order.table ? 'โต๊ะ ' + order.table : 'เลือกโต๊ะ' }}</span>
        <span class="d-sm-none">{{ order.table || '' }}</span>
      </v-btn>

      <!-- ตะกร้า พร้อมป้ายจำนวน -->
      <v-btn to="/cart" icon aria-label="ตะกร้า" color="white">
        <!-- ป้ายจำนวนต้องตัดกับแถบสี primary (ม่วง) → ใช้ error (แดง) = ป้ายแจ้งเตือนมาตรฐาน มองเห็นชัด
             (ถ้าใช้ secondary ซึ่งเป็นม่วงเข้มโทนเดียวกับแถบ จะกลืนแถบจนอ่านจำนวนไม่ออก) -->
        <v-badge :content="order.cartCount" :model-value="order.cartCount > 0" color="error">
          <v-icon>mdi-cart</v-icon>
        </v-badge>
      </v-btn>
    </v-app-bar>

    <!-- แถบนำทางด้านข้าง: หมวดหมู่อาหาร (เรียงตามลำดับที่ผู้ใช้มองหา) -->
    <v-navigation-drawer v-model="drawer" :permanent="mdAndUp">
      <v-list nav density="comfortable">
        <v-list-item to="/" prepend-icon="mdi-table-chair" title="เลือกโต๊ะ" />
        <v-list-item to="/menu" prepend-icon="mdi-silverware-fork-knife" title="เมนูอาหาร" />
        <v-list-item to="/orders" prepend-icon="mdi-receipt-text-clock-outline" title="ติดตามออเดอร์" />
        <v-divider class="my-2" />
        <v-list-subheader>หมวดหมู่</v-list-subheader>
        <v-list-item
          v-for="c in CATEGORIES"
          :key="c"
          :prepend-icon="catIcon[c]"
          :title="c"
          :active="route.path === '/menu' && order.activeCat === c"
          color="primary"
          @click="pickCategory(c)"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>

    <v-footer color="surface" class="border-t">
      <div class="text-center text-caption text-medium-emphasis w-100 py-2">
        ครัวคุณสมชาย · ระบบสั่งอาหารที่โต๊ะ
      </div>
    </v-footer>
  </v-app>
</template>
