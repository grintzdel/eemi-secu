<script setup lang="ts">
import { onMounted, ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const profile = ref<User | null>(null);
const message = ref("");
const error = ref("");

onMounted(async () => {
  try {
    profile.value = await api<User>("/api/auth/me");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
});

async function submit() {
  if (!profile.value) return;
  message.value = "";
  const data = await api<User>("/api/auth/me", {
    method: "PUT",
    json: {
      displayName: profile.value.displayName,
      phone: profile.value.phone
    }
  });
  profile.value = data;
  message.value = "Profil enregistré";
}
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-3xl px-5 py-6">
    <h1 class="text-2xl font-bold">Profil</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <form
      v-if="profile"
      @submit.prevent="submit"
      class="mt-6 rounded border border-slate-200 bg-white p-5"
    >
      <label class="mb-4 block text-sm font-medium">
        Nom affiché
        <input
          class="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          v-model="profile.displayName"
        />
      </label>
      <label class="mb-4 block text-sm font-medium">
        Téléphone
        <input
          class="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          v-model="profile.phone"
        />
      </label>
      <button class="rounded bg-slate-900 px-4 py-2 font-medium text-white">Enregistrer</button>
      <p v-if="message" class="mt-4 text-sm text-emerald-700">{{ message }}</p>
    </form>
  </main>
</template>
