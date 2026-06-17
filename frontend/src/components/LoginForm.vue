<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { api } from "@/lib/api";
import { saveSession } from "@/lib/auth";
import type { User } from "@/lib/types";

const router = useRouter();
const email = ref("user1@test.local");
const password = ref("Password123!");
const error = ref("");

async function submit() {
  error.value = "";
  try {
    const data = await api<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      json: { email: email.value, password: password.value }
    });
    saveSession(data.token, data.user);
    router.push("/dashboard");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Login failed";
  }
}
</script>

<template>
  <form @submit.prevent="submit" class="mx-auto mt-16 max-w-sm rounded border border-slate-200 bg-white p-6 shadow-sm">
    <h1 class="mb-6 text-2xl font-bold">Connexion GarageHub</h1>
    <label class="mb-3 block text-sm font-medium">
      Email
      <input class="mt-1 w-full rounded border border-slate-300 px-3 py-2" v-model="email" />
    </label>
    <label class="mb-4 block text-sm font-medium">
      Mot de passe
      <input class="mt-1 w-full rounded border border-slate-300 px-3 py-2" type="password" v-model="password" />
    </label>
    <button class="w-full rounded bg-slate-900 px-4 py-2 font-semibold text-white">Se connecter</button>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
  </form>
</template>
