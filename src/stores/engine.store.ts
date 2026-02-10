import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { GameEngine } from '@/engine.ts'

export const useEngineStore = defineStore('engine', () => {
  const rows = ref(120)
  const cols = ref(200)
  const cellSize = ref(6)
  const speedMs = ref(60)
  const engine = ref<GameEngine>()

  watch(rows, (v) => {
    if (engine.value) {
      engine.value.setRows(v)
    }
  })

  watch(cols, (v) => {
    if (engine.value) {
      engine.value.setCols(v)
    }
  })

  watch(speedMs, (v) => {
    if (engine.value) {
      engine.value.setSpeed(v)
    }
  })

  /**
   * Computed for "running"
   */
  const running = computed(() => engine.value?.isRunning ?? false)

  /**
   * Initialize game engine
   * @param el
   */
  function initialize(el: HTMLCanvasElement) {
    if (!engine.value)
      engine.value = new GameEngine({
        el,
        rows: rows.value,
        cols: cols.value,
        cellSize: cellSize.value,
        speedMs: speedMs.value,
      })

    engine.value.ensureBuffers()
    return engine.value
  }

  /**
   * Randomize the grid
   */
  function randomize() {
    if (engine.value) {
      engine.value.randomize()
    }
  }

  /**
   * Clears the grid
   */
  function clear() {
    if (engine.value) {
      engine.value.clearGrid()
    }
  }

  /**
   * Toggle game state
   */
  function toggle() {
    if (engine.value) {
      if (engine.value.isRunning) {
        engine.value.stop()
      } else {
        engine.value.start()
      }
    }
  }

  /**
   * Starts the simulation
   */
  function start() {
    if (engine.value) {
      engine.value.start()
    }
  }

  /**
   * Manually goes to next step in simulation
   */
  function step() {
    if (engine.value) {
      engine.value.step()
    }
  }

  /**
   * Stop everything!
   */
  function stop() {
    if (engine.value) {
      engine.value.stop()
    }
  }

  return {
    rows,
    cols,
    cellSize,
    speedMs,
    engine,
    running,
    initialize,
    stop,
    start,
    toggle,
    clear,
    step,
    randomize,
  }
})
