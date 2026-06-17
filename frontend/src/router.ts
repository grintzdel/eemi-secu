import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  { path: "/", redirect: "/login" },
  { path: "/login", component: () => import("./views/LoginView.vue") },
  { path: "/dashboard", component: () => import("./views/DashboardView.vue") },
  { path: "/profile", component: () => import("./views/ProfileView.vue") },
  { path: "/vehicles", component: () => import("./views/VehiclesView.vue") },
  { path: "/vehicles/:id", component: () => import("./views/VehicleDetailView.vue") },
  { path: "/orders", component: () => import("./views/OrdersView.vue") },
  { path: "/orders/:id", component: () => import("./views/OrderDetailView.vue") },
  { path: "/search", component: () => import("./views/SearchView.vue") },
  { path: "/diagnostic", component: () => import("./views/DiagnosticView.vue") },
  { path: "/admin/users", component: () => import("./views/AdminUsersView.vue") },
  { path: "/admin/users/:id", component: () => import("./views/AdminUserDetailView.vue") }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});
