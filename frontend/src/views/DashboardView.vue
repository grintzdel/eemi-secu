<script setup lang="ts">
import { onMounted, ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import { api } from "@/lib/api";
import type { RepairOrder, User, Vehicle } from "@/lib/types";

const me = ref<User | null>(null);
const vehicles = ref<Vehicle[]>([]);
const orders = ref<RepairOrder[]>([]);
const error = ref("");

onMounted(async () => {
  try {
    const [profile, vehicleList, orderList] = await Promise.all([
      api<User>("/api/auth/me"),
      api<Vehicle[]>("/api/vehicles"),
      api<RepairOrder[]>("/api/orders")
    ]);
    me.value = profile;
    vehicles.value = vehicleList;
    orders.value = orderList;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
});
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-6xl px-5 py-6">
    <h1 class="text-2xl font-bold">Tableau de bord</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <div class="mt-6 grid gap-4 md:grid-cols-3">
      <section class="rounded border border-slate-200 bg-white p-4">
        <p class="text-sm text-slate-500">Profil</p>
        <p class="mt-2 text-xl font-semibold">{{ me?.displayName || "-" }}</p>
      </section>
      <section class="rounded border border-slate-200 bg-white p-4">
        <p class="text-sm text-slate-500">Véhicules</p>
        <p class="mt-2 text-3xl font-bold">{{ vehicles.length }}</p>
      </section>
      <section class="rounded border border-slate-200 bg-white p-4">
        <p class="text-sm text-slate-500">Interventions</p>
        <p class="mt-2 text-3xl font-bold">{{ orders.length }}</p>
      </section>
    </div>
  </main>
</template>
