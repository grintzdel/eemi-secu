<script setup lang="ts">
import { onMounted, ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import OrderCard from "@/components/OrderCard.vue";
import { api } from "@/lib/api";
import type { RepairOrder } from "@/lib/types";

const orders = ref<RepairOrder[]>([]);
const error = ref("");

onMounted(async () => {
  try {
    orders.value = await api<RepairOrder[]>("/api/orders");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
});
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-6xl px-5 py-6">
    <h1 class="text-2xl font-bold">Interventions</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <div class="mt-6 grid gap-4">
      <OrderCard v-for="order in orders" :key="order.id" :order="order" />
    </div>
  </main>
</template>
