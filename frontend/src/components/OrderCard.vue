<script setup lang="ts">
import type { RepairOrder } from "@/lib/types";

defineProps<{ order: RepairOrder }>();
</script>

<template>
  <router-link
    :to="`/orders/${order.id}`"
    class="block rounded border border-slate-200 bg-white p-4 shadow-sm"
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="font-semibold">{{ order.title }}</h2>
        <p class="text-sm text-slate-500">{{ order.vehicle?.plateNumber }} - {{ order.status }}</p>
      </div>
      <p class="font-semibold">{{ order.totalPrice.toFixed(2) }} EUR</p>
    </div>
    <p class="mt-3 text-sm text-slate-600">{{ order.description }}</p>
  </router-link>
</template>
