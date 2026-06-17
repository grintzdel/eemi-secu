<script setup lang="ts">
import { onMounted, ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import UserTable from "@/components/UserTable.vue";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const users = ref<User[]>([]);
const error = ref("");

onMounted(async () => {
  try {
    users.value = await api<User[]>("/api/users");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
});
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-6xl px-5 py-6">
    <h1 class="text-2xl font-bold">Utilisateurs</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <div class="mt-6">
      <UserTable :users="users" />
    </div>
  </main>
</template>
