<script setup lang="ts">
import { useRouter } from "vue-router";
import { api } from "@/lib/api";
import { clearSession, getStoredUser } from "@/lib/auth";

const router = useRouter();
const user = getStoredUser();

async function logout() {
  await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  clearSession();
  router.push("/login");
}
</script>

<template>
  <nav class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
      <router-link to="/dashboard" class="text-xl font-bold">GarageHub</router-link>
      <div class="flex flex-wrap items-center gap-3 text-sm text-slate-700">
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link to="/profile">Profil</router-link>
        <router-link to="/vehicles">Véhicules</router-link>
        <router-link to="/orders">Interventions</router-link>
        <router-link to="/search">Recherche</router-link>
        <router-link to="/diagnostic">Diagnostic</router-link>
        <router-link v-if="user?.isAdmin" to="/admin/users">Utilisateurs</router-link>
        <button @click="logout" class="rounded bg-slate-900 px-3 py-2 text-white">Logout</button>
      </div>
    </div>
  </nav>
</template>
