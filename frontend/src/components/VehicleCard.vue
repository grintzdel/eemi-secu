<script setup lang="ts">
import type { Vehicle } from "@/lib/types";

defineProps<{ vehicle: Vehicle }>();
</script>

<template>
  <router-link
    :to="`/vehicles/${vehicle.id}`"
    class="block rounded border border-slate-200 bg-white p-4 shadow-sm"
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="text-lg font-semibold">{{ vehicle.brand }} {{ vehicle.model }}</h2>
        <p class="text-sm text-slate-500">{{ vehicle.plateNumber }}</p>
      </div>
      <span class="rounded bg-slate-100 px-2 py-1 text-sm">
        {{ vehicle.mileage.toLocaleString("fr-FR") }} km
      </span>
    </div>
    <p class="mt-3 text-sm text-slate-600">VIN {{ vehicle.vin }}</p>
  </router-link>
</template>
