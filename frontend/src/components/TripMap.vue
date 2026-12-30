<script setup lang="ts">
import { ref, watch } from 'vue'
import { getEmbedUrl } from '../lib/mapy'

const props = defineProps<{ link: string }>()

const src = ref('')
const failed = ref(false)

watch(() => props.link, async (link) => {
  src.value = ''
  failed.value = false
  try {
    const url = await getEmbedUrl(link)
    if (link === props.link) src.value = url
  } catch {
    if (link === props.link) failed.value = true
  }
}, { immediate: true })
</script>

<template>
  <div class="map">
    <iframe v-if="src" :src="src" title="Mapa výletu" allowfullscreen></iframe>
    <span v-else>{{ failed ? 'Mapu se nepodařilo načíst.' : 'Načítám mapu…' }}</span>
  </div>
</template>

<style scoped>
.map {
  height: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
  color: var(--color-text-muted);
}

iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
