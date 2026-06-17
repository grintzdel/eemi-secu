<script setup lang="ts">
import { ref } from "vue";
import Navbar from "@/components/Navbar.vue";
import { api } from "@/lib/api";

type DiagnosticResult = {
  command: string;
  output: string;
  error: string;
  stderr: string;
};

const host = ref("127.0.0.1");
const result = ref<DiagnosticResult | null>(null);
const error = ref("");

async function submit() {
  error.value = "";
  try {
    result.value = await api<DiagnosticResult>("/api/diagnostic/ping", {
      method: "POST",
      json: { host: host.value }
    });
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Erreur diagnostic";
  }
}
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-5xl px-5 py-6">
    <h1 class="text-2xl font-bold">Diagnostic réseau</h1>
    <form @submit.prevent="submit" class="mt-6 flex gap-3">
      <input
        class="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2"
        v-model="host"
        placeholder="Hôte"
      />
      <button class="rounded bg-slate-900 px-4 py-2 font-medium text-white">Tester</button>
    </form>
    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>
    <pre
      v-if="result"
      class="mt-6 overflow-auto rounded bg-slate-950 p-4 text-sm text-slate-100"
    >{{ result.command }}

{{ result.output }}
{{ result.stderr }}
{{ result.error }}</pre>
  </main>
</template>
