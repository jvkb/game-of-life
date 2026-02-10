<script setup lang="ts">
import { useEngineStore } from '@/stores/engine.store.ts'
import { computed } from 'vue'

const store = useEngineStore()

const toggleButtonText = computed(() => {
  if (store.running) {
    return 'Stop'
  }

  return 'Start'
})

const toggleButtonIcon = computed(() => {
  if (store.running) {
    return 'mdi-stop'
  }

  return 'mdi-play'
})

const toggleButtonColor = computed(() => {
  if (store.running) {
    return 'error'
  }

  return 'success'
})

const nextStepText = computed(() => {
  return 'Next Step'
})

const randomizeText = computed(() => {
  return 'Randomize'
})

const clearText = computed(() => {
  return 'Clear Grid'
})
</script>

<template>
  <v-btn
    :prepend-icon="toggleButtonIcon"
    :color="toggleButtonColor"
    class="mr-2"
    size="small"
    variant="tonal"
    @click="store.toggle()"
  >
    {{ toggleButtonText }}
  </v-btn>
  <v-btn
    prepend-icon="mdi-skip-forward"
    class="mr-2"
    size="small"
    variant="tonal"
    @click="store.step()"
    :disabled="store.running"
  >
    {{ nextStepText }}
  </v-btn>
  <v-btn
    prepend-icon="mdi-dice-5"
    class="mr-2"
    size="small"
    variant="tonal"
    @click="store.randomize()"
    :disabled="store.running"
  >
    {{ randomizeText }}
  </v-btn>
  <v-btn
    prepend-icon="mdi-broom"
    class="mr-2"
    size="small"
    variant="tonal"
    @click="store.clear()"
    :disabled="store.running"
  >
    {{ clearText }}
  </v-btn>
</template>

<style scoped></style>
