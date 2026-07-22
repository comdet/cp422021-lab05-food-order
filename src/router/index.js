import { createRouter, createWebHistory } from 'vue-router'
import TableView from '../views/TableView.vue'
import MenuView from '../views/MenuView.vue'
import CartView from '../views/CartView.vue'
import OrdersView from '../views/OrdersView.vue'

// เส้นทางของแอป: เลือกโต๊ะ -> เมนู -> ตะกร้า -> ติดตามออเดอร์/บิล
const routes = [
  { path: '/', name: 'table', component: TableView },
  { path: '/menu', name: 'menu', component: MenuView },
  { path: '/cart', name: 'cart', component: CartView },
  { path: '/orders', name: 'orders', component: OrdersView }
]

export default createRouter({
  history: createWebHistory(),
  routes
})
