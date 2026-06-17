<script setup lang="ts">
import type { Comment } from "@/lib/types";

defineProps<{ comments: Comment[] }>();
</script>

<template>
  <div class="space-y-3">
    <article
      v-for="comment in comments"
      :key="comment.id"
      class="rounded border border-slate-200 bg-white p-3"
    >
      <p class="mb-2 text-xs text-slate-500">
        {{ comment.user?.displayName || `Utilisateur ${comment.userId}` }}
      </p>
      <!-- Rendu texte échappé par défaut (interpolation Vue {{ ... }}).
           NE PAS utiliser v-html ici — la branche vulnerable l'utilise et
           est exploitable via <img onerror>. -->
      <p class="whitespace-pre-wrap text-sm text-slate-800">{{ comment.content }}</p>
    </article>
  </div>
</template>
