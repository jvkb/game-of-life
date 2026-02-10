<script setup lang="ts">
import GameWrapper from '@/components/GameWrapper.vue'
import GameWrapperSettings from '@/components/GameSettings.vue'
import GameButtons from '@/components/GameButtons.vue'
import { onMounted, ref } from 'vue'
import type { VMain } from 'vuetify/components'
import { useEngineStore } from '@/stores/engine.store.ts'

const main = ref<VMain>()
const store = useEngineStore()

function setGameSizeBaseOnWindow() {
  if (!main.value) {
    return
  }

  const styles = window.getComputedStyle(main.value.$el)

  const gameWrapperWidth = parseInt(styles.width)
  const gameWrapperHeight = parseInt(styles.height) - 64

  store.rows = Math.floor(gameWrapperHeight / store.cellSize)
  store.cols = Math.floor(gameWrapperWidth / store.cellSize)
}

onMounted(() => {
  setGameSizeBaseOnWindow()
  window.addEventListener('resize', () => setGameSizeBaseOnWindow())
})
</script>

<template>
  <v-app theme="dark">
    <v-app-bar>
      <v-app-bar-title> Conway’s Game of Life </v-app-bar-title>
      <GameButtons />
      <GameWrapperSettings activator-class="mr-2" />
      <v-btn
        class="mr-2"
        icon="mdi-information"
        size="small"
        variant="tonal"
        href="https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life"
        target="_blank"
        color="primary"
      />
    </v-app-bar>

    <v-main ref="main">
      <GameWrapper />
    </v-main>
  </v-app>
</template>
