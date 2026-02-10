<script setup lang="ts">
import { useEngineStore } from '@/stores/engine.store.ts'

type Props = {
  activatorClass?: string
}

defineProps<Props>()

const store = useEngineStore()
</script>

<template>
  <v-menu width="400px" :offset="20" :close-on-content-click="false">
    <template v-slot:activator="{ props }">
      <v-btn variant="tonal" size="small" :class="activatorClass" v-bind="props" icon="mdi-cog" />
    </template>
    <v-card>
      <v-card-title> Game Settings </v-card-title>
      <v-card-text>
        <v-form>
          <v-number-input
            v-model="store.speedMs"
            class="mb-3"
            hide-details
            variant="outlined"
            label="Speed (ms)"
          />
        </v-form>
      </v-card-text>
    </v-card>
  </v-menu>
</template>

<style scoped></style>
