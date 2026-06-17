<script setup lang="ts">
import { ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import { api } from "@/lib/api";

type SearchRow = {
  id: number;
  title: string;
  description: string;
  status: string;
  totalPrice: number;
  plateNumber: string;
};

const q = ref("");
const rows = ref<SearchRow[]>([]);
const error = ref("");

async function submit() {
  error.value = "";
  try {
    rows.value = await api<SearchRow[]>(`/api/search?q=${encodeURIComponent(q.value)}`);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de recherche";
  }
}
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-5xl px-5 py-6">
    <h1 class="text-2xl font-bold">Recherche</h1>
    <form @submit.prevent="submit" class="mt-6 flex gap-3">
      <input
        class="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2"
        v-model="q"
        placeholder="Titre ou description"
      />
      <button class="rounded bg-slate-900 px-4 py-2 font-medium text-white">Rechercher</button>
    </form>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <div class="mt-6 grid gap-3">
      <article
        v-for="row in rows"
        :key="row.id"
        class="rounded border border-slate-200 bg-white p-4"
      >
        <div class="flex justify-between gap-4">
          <h2 class="font-semibold">{{ row.title }}</h2>
          <span>{{ row.totalPrice?.toFixed?.(2) || row.totalPrice }} EUR</span>
        </div>
        <p class="text-sm text-slate-600">{{ row.description }}</p>
        <p class="mt-2 text-xs text-slate-500">{{ row.plateNumber }} - {{ row.status }}</p>
      </article>
    </div>
  </main>
</template>
