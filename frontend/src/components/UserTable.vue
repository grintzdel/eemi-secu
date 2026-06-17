<script setup lang="ts">
import type { User } from "@/lib/types";

defineProps<{ users: User[] }>();
</script>

<template>
  <div class="overflow-hidden rounded border border-slate-200 bg-white">
    <table class="w-full text-left text-sm">
      <thead class="bg-slate-100">
        <tr>
          <th class="p-3">Nom</th>
          <th class="p-3">Email</th>
          <th class="p-3">Téléphone</th>
          <th class="p-3">Détail</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id" class="border-t border-slate-100">
          <td class="p-3">{{ user.displayName }}</td>
          <td class="p-3">{{ user.email }}</td>
          <td class="p-3">{{ user.phone }}</td>
          <td class="p-3">
            <router-link class="font-medium text-slate-900" :to="`/admin/users/${user.id}`">
              Ouvrir
            </router-link>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
