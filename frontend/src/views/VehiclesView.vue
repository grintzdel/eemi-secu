<script setup lang="ts">
import { onMounted, ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import VehicleCard from "@/components/VehicleCard.vue";
import { api } from "@/lib/api";
import type { Vehicle } from "@/lib/types";

const vehicles = ref<Vehicle[]>([]);
const error = ref("");

onMounted(async () => {
  try {
    vehicles.value = await api<Vehicle[]>("/api/vehicles");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
});
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-6xl px-5 py-6">
    <h1 class="text-2xl font-bold">Véhicules</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <VehicleCard v-for="vehicle in vehicles" :key="vehicle.id" :vehicle="vehicle" />
    </div>
  </main>
</template>
