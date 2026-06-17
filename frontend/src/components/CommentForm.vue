<script setup lang="ts">
import { ref } from "vue";
import { api } from "@/lib/api";
import type { Comment } from "@/lib/types";

const props = defineProps<{ orderId: number }>();
const emit = defineEmits<{ (e: "created", comment: Comment): void }>();

const content = ref("");
const error = ref("");

async function submit() {
  error.value = "";
  try {
    const comment = await api<Comment>(`/api/orders/${props.orderId}/comments`, {
      method: "POST",
      json: { content: content.value }
    });
    content.value = "";
    emit("created", comment);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur d'envoi";
  }
}
</script>

<template>
  <form @submit.prevent="submit" class="rounded border border-slate-200 bg-white p-4">
    <textarea
      class="min-h-28 w-full rounded border border-slate-300 px-3 py-2"
      v-model="content"
      placeholder="Ajouter un commentaire"
    ></textarea>
    <button class="mt-3 rounded bg-slate-900 px-4 py-2 font-medium text-white">Ajouter</button>
    <p v-if="error" class="mt-3 text-sm text-red-700">{{ error }}</p>
  </form>
</template>
