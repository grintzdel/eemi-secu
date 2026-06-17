<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import Navbar from "@/components/Navbar.vue";
import CommentForm from "@/components/CommentForm.vue";
import CommentList from "@/components/CommentList.vue";
import { api } from "@/lib/api";
import type { Comment, RepairOrder } from "@/lib/types";

const route = useRoute();
const order = ref<RepairOrder | null>(null);
const error = ref("");

async function load(id: string) {
  error.value = "";
  try {
    order.value = await api<RepairOrder>(`/api/orders/${id}`);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur de chargement";
  }
}

function addComment(comment: Comment) {
  if (!order.value) return;
  order.value = {
    ...order.value,
    comments: [...(order.value.comments || []), comment]
  };
}

onMounted(() => load(String(route.params.id)));
watch(
  () => route.params.id,
  (id) => load(String(id))
);
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-5xl px-5 py-6">
    <h1 class="text-2xl font-bold">Détail intervention</h1>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <section v-if="order" class="mt-6 space-y-6">
      <div class="rounded border border-slate-200 bg-white p-5">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-xl font-semibold">{{ order.title }}</h2>
            <p class="mt-2 text-slate-600">{{ order.description }}</p>
            <p class="mt-2 text-sm text-slate-500">
              {{ order.vehicle?.brand }} {{ order.vehicle?.model }} -
              {{ order.vehicle?.plateNumber }}
            </p>
          </div>
          <div class="text-right">
            <p class="font-semibold">{{ order.totalPrice.toFixed(2) }} EUR</p>
            <p class="text-sm text-slate-500">{{ order.status }}</p>
          </div>
        </div>
      </div>
      <CommentForm :order-id="order.id" @created="addComment" />
      <CommentList :comments="order.comments || []" />
    </section>
  </main>
</template>
