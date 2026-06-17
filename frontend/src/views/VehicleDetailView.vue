<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import Navbar from "@/components/Navbar.vue";
import OrderCard from "@/components/OrderCard.vue";
import { api } from "@/lib/api";
import type { Vehicle } from "@/lib/types";

const route = useRoute();
const vehicle = ref<Vehicle | null>(null);
const error = ref("");

async function load(id: string) {
  error.value = "";
  try {
    vehicle.value = await api<Vehicle>(`/api/vehicles/${id}`);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
}

onMounted(() => load(String(route.params.id)));
watch(
  () => route.params.id,
  (id) => load(String(id))
);
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-5xl px-5 py-6">
    <h1 class="text-2xl font-bold">Détail véhicule</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <section v-if="vehicle" class="mt-6 space-y-6">
      <div class="rounded border border-slate-200 bg-white p-5">
        <h2 class="text-xl font-semibold">{{ vehicle.brand }} {{ vehicle.model }}</h2>
        <p class="mt-2 text-slate-600">{{ vehicle.plateNumber }} - {{ vehicle.vin }}</p>
        <p class="mt-1 text-slate-600">{{ vehicle.mileage.toLocaleString("fr-FR") }} km</p>
      </div>
      <div class="grid gap-4">
        <OrderCard
          v-for="order in vehicle.orders"
          :key="order.id"
          :order="{ ...order, vehicle }"
        />
      </div>
    </section>
  </main>
</template>
