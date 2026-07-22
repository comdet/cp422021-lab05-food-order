import { defineStore } from 'pinia'

// ศูนย์กลาง state ของทั้งแอป (ตรรกะครบและถูกต้อง — สิ่งที่ "เละ" คือหน้าตา ไม่ใช่ตรรกะ)
// เก็บ: โต๊ะที่เลือก, ตะกร้า (พร้อมตัวเลือกของแต่ละรายการ), การเรียกพนักงาน, ออเดอร์ที่ส่งครัว
//
// หมายเหตุ (Lab คาบ 4): ไฟล์นี้เหมือนกันทั้งฉบับ "ก่อน" และ "หลัง" — ต่างกันแค่หน้าตาที่หน้าเว็บ

// ลำดับสถานะของอาหารแต่ละรายการหลังส่งเข้าครัว (ไล่ไปข้างหน้าทีละขั้น)
export const ORDER_STATUSES = ['ส่งครัว', 'กำลังทำ', 'เสิร์ฟแล้ว']

// เหตุผลในการเรียกพนักงาน (เลือกได้ ไม่ใช่ปุ่มเดียวรวม ๆ)
export const STAFF_REASONS = ['ขอน้ำ', 'ขอช้อนส้อม/อุปกรณ์', 'ขอความช่วยเหลือ', 'ขอเช็คบิล']

// "ลายเซ็น" ของรายการในตะกร้า: เมนูเดียวกัน + ตัวเลือกเหมือนกัน = รวมเป็นรายการเดียว (เพิ่มจำนวน)
function lineSignature(menuId, spice, sweet, toppings, note) {
  const t = toppings.map((x) => x.name).sort().join(',')
  return [menuId, spice || '', sweet || '', t, (note || '').trim()].join('|')
}

export const useOrderStore = defineStore('order', {
  state: () => ({
    table: null,            // เลขโต๊ะที่เลือก (จำลองการสแกน QR)
    cart: [],               // รายการในตะกร้า (ยังไม่ส่งครัว) — เก็บตัวเลือกของแต่ละรายการด้วย
    staffRequests: [],      // การเรียกพนักงานที่ค้างอยู่ [{ id, reason, at }]
    orders: [],             // ออเดอร์ที่ส่งครัวแล้ว (สะสมทั้งมื้อ) [{ no, table, at, items:[...] }]
    orderCounter: 0,        // ตัวนับเลขออเดอร์
    lineCounter: 0,         // ตัวนับ id ของรายการในตะกร้า
    staffCounter: 0,        // ตัวนับ id ของการเรียกพนักงาน
    activeCat: 'จานหลัก'    // หมวดที่เลือกอยู่ (แชร์ระหว่างแถบนำทางกับหน้าเมนู)
  }),

  getters: {
    // จำนวนชิ้นรวมในตะกร้า (เอาไว้โชว์ badge)
    cartCount: (state) => state.cart.reduce((sum, item) => sum + item.qty, 0),

    // ราคารวมย่อยของตะกร้า (unitPrice = ราคาเมนู + ราคาท็อปปิ้ง)
    subtotal: (state) => state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),

    // VAT 7% ของตะกร้า
    vat: (state) => Math.round(state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0) * 0.50),

    // ยอดสุทธิของตะกร้า
    grandTotal() {
      return this.subtotal + this.vat
    },

    // ── บิลรวมทั้งมื้อ = ทุกรายการจากทุกออเดอร์ที่สั่งไปแล้ว (ใช้ตอนเช็คบิล/แยกบิล) ──
    billLines: (state) =>
      state.orders.flatMap((o) => o.items.map((it) => ({ ...it, orderNo: o.no }))),

    billSubtotal() {
      return this.billLines.reduce((sum, it) => sum + it.unitPrice * it.qty, 0)
    },
    billVat() {
      return Math.round(this.billSubtotal * 0.07)
    },
    billTotal() {
      return this.billSubtotal + this.billVat
    },
    hasOrders: (state) => state.orders.length > 0
  },

  actions: {
    selectTable(no) {
      this.table = no
    },

    setCategory(cat) {
      this.activeCat = cat
    },

    // เพิ่มลงตะกร้าพร้อมตัวเลือก: ถ้าเมนู+ตัวเลือกเหมือนรายการเดิม ให้เพิ่มจำนวน ไม่งั้นเพิ่มรายการใหม่
    // payload: { item, spice, sweet, toppings:[{name,price}], note, qty }
    addConfigured({ item, spice = null, sweet = null, toppings = [], note = '', qty = 1 }) {
      const unitPrice = item.price + toppings.reduce((sum, t) => sum + t.price, 0)
      const sig = lineSignature(item.id, spice, sweet, toppings, note)
      const found = this.cart.find((c) => c.sig === sig)
      if (found) {
        found.qty += qty
        return found
      }
      this.lineCounter += 1
      const line = {
        lineId: this.lineCounter,
        sig,
        menuId: item.id,
        name: item.name,
        img: item.img,
        basePrice: item.price,
        unitPrice,
        spice,
        sweet,
        toppings: toppings.map((t) => ({ ...t })),
        note: (note || '').trim(),
        qty
      }
      this.cart.push(line)
      return line
    },

    increase(lineId) {
      const item = this.cart.find((c) => c.lineId === lineId)
      if (item) item.qty += 1
    },

    // ลดจำนวน: ถ้าเหลือ 0 ให้เอาออกจากตะกร้า
    decrease(lineId) {
      const item = this.cart.find((c) => c.lineId === lineId)
      if (!item) return
      item.qty -= 1
      if (item.qty <= 0) this.removeLine(lineId)
    },

    removeLine(lineId) {
      this.cart = this.cart.filter((c) => c.lineId !== lineId)
    },

    // เรียกพนักงานพร้อมเหตุผล (สะสมเป็นรายการคำขอ)
    callStaff(reason) {
      this.staffCounter += 1
      this.staffRequests.push({ id: this.staffCounter, reason, at: new Date() })
    },

    resolveStaff(id) {
      this.staffRequests = this.staffRequests.filter((r) => r.id !== id)
    },

    // ส่งอาหารเข้าครัว: สร้างออเดอร์ใหม่จากตะกร้า (แต่ละรายการเริ่มที่สถานะ "ส่งครัว") แล้วล้างตะกร้า
    sendToKitchen() {
      if (this.cart.length === 0) return null
      this.orderCounter += 1
      const order = {
        no: this.orderCounter,
        table: this.table,
        at: new Date(),       // เวลาส่งครัว — ไว้แสดงเป็นปีพุทธผ่าน Intl
        items: this.cart.map((c) => ({
          lineId: c.lineId,
          name: c.name,
          qty: c.qty,
          unitPrice: c.unitPrice,
          spice: c.spice,
          sweet: c.sweet,
          toppings: c.toppings.map((t) => ({ ...t })),
          note: c.note,
          status: 'ส่งครัว'
        }))
      }
      this.orders.push(order)
      this.cart = []
      return order
    },

    // ไล่สถานะของรายการหนึ่งไปข้างหน้าทีละขั้น (จำลองครัวทำงาน — mock)
    advanceItem(orderNo, lineId) {
      const o = this.orders.find((x) => x.no === orderNo)
      if (!o) return
      const it = o.items.find((i) => i.lineId === lineId)
      if (!it) return
      const idx = ORDER_STATUSES.indexOf(it.status)
      if (idx >= 0 && idx < ORDER_STATUSES.length - 1) {
        it.status = ORDER_STATUSES[idx + 1]
      }
    }
  }
})
