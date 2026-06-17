<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import Navbar from "@/components/Navbar.vue";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const route = useRoute();
const user = ref<User | null>(null);
const message = ref("");
const error = ref("");

async function load(id: string) {
  error.value = "";
  try {
    user.value = await api<User>(`/api/users/${id}`);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
}

async function submit() {
  if (!user.value) return;
  const id = String(route.params.id);
  const updated = await api<User>(`/api/users/${id}`, {
    method: "PUT",
    json: {
      displayName: user.value.displayName,
      phone: user.value.phone,
      internalNote: user.value.internalNote
    }
  });
  user.value = updated;
  message.value = "Utilisateur enregistré";
}

onMounted(() => load(String(route.params.id)));
watch(
  () => route.params.id,
  (id) => load(String(id))
);
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-3xl px-5 py-6">
    <h1 class="text-2xl font-bold">Détail utilisateur</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <form
      v-if="user"
      @submit.prevent="submit"
      class="mt-6 rounded border border-slate-200 bg-white p-5"
    >
      <label class="mb-4 block text-sm font-medium">
        Nom affiché
        <input
          class="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          v-model="user.displayName"
        />
      </label>
      <label class="mb-4 block text-sm font-medium">
        Téléphone
        <input
          class="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          v-model="user.phone"
        />
      </label>
      <label class="mb-4 block text-sm font-medium">
        Note interne
        <textarea
          class="mt-1 min-h-24 w-full rounded border border-slate-300 px-3 py-2"
          v-model="user.internalNote"
        ></textarea>
      </label>
      <button class="rounded bg-slate-900 px-4 py-2 font-medium text-white">Enregistrer</button>
      <p v-if="message" class="mt-4 text-sm text-emerald-700">{{ message }}</p>
    </form>
  </main>
</template>
