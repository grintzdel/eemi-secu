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
      <!-- FAIL volontaire (vulnerable) :
           v-html injecte le contenu brut → XSS stocké trivial.
           Exemple de payload : <img src=x onerror=alert(document.cookie)>
           La branche `secure` remplace par {{ comment.content }} (échappé par défaut). -->
      <div class="text-sm text-slate-800" v-html="comment.content"></div>
    </article>
  </div>
</template>
