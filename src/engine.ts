type GameEngineOptions = {
  /**
   * HTML Canvas element where to draw
   */
  el: HTMLCanvasElement
  /**
   * Rows of the Canvas Element (default to 120)
   */
  rows?: number
  /**
   * Cols of the Canvas Element (default to 180)
   */
  cols?: number

  /**
   * Cell size in pixels (CSS scale)
   */
  cellSize?: number

  /**
   * Target speed of simulation in ms (default set to 60)
   */
  speedMs?: number
}

export class GameEngine {
  /**
   * Reference point to HTML Canvas Element
   * @private
   */
  private readonly element: HTMLCanvasElement

  /**
   * Canvas rendering context
   * @private
   */
  private ctx: CanvasRenderingContext2D | null = null

  /**
   * Interface that represents the underlying pixel data of an area of a canvas element.
   * @private
   */
  private imageData: ImageData | null = null

  /**
   * Boolean flag that indicates if simulation runs or not
   * @private
   */
  public isRunning = false

  /**
   * Cell grid based on Uint8Array
   * @private
   */
  private grid: Uint8Array

  /**
   * Cell grid based on Uint8Array
   * @private
   */
  private next: Uint8Array

  /**
   * Number of columns
   * @private
   */
  private cols: number

  /**
   * Number of rows
   * @private
   */
  private rows: number

  /**
   * Target speed of simulation
   * @private
   */
  private speedMs: number

  /**
   * Request animation frame ID
   * @private
   */
  private rafId: number | null = null

  private lastTs = 0
  private acc = 0

  /**
   * Returns the full size of the grid
   * @private
   */
  private get size() {
    return this.cols * this.rows
  }

  constructor(options: GameEngineOptions) {
    this.element = options.el
    this.cols = options.cols ?? 180
    this.rows = options.rows ?? 120
    this.speedMs = options.speedMs ?? 60
    this.grid = new Uint8Array(0)
    this.next = new Uint8Array(0)
    this.loop = this.loop.bind(this)
  }

  /**
   * Draw image in canvas element
   */
  private draw() {
    if (!this.ctx || !this.imageData) return

    const data = this.imageData.data
    for (let i = 0; i < this.grid.length; i++) {
      const v = this.grid[i] ? 0 : 255 // alive -> 0, dead -> 255
      const p = i * 4
      data[p] = v
      data[p + 1] = v
      data[p + 2] = v
      data[p + 3] = 255
    }

    this.ctx.putImageData(this.imageData, 0, 0)
  }

  /**
   * Returns the index based on row index and column index
   * @param r
   * @param c
   * @private
   */
  private idx(r: number, c: number) {
    return r * this.cols + c
  }

  /**
   * Count neighbours - without wrapping (walls allowed)
   * @param r
   * @param c
   * @private
   */
  private countNeighbors(r: number, c: number) {
    let n = 0
    for (let dr = -1; dr <= 1; dr++) {
      const rr = r + dr
      if (rr < 0 || rr >= this.rows) continue

      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue
        const cc = c + dc
        if (cc < 0 || cc >= this.cols) continue
        const index = this.idx(rr, cc)

        if (this.grid[index]) {
          n += this.grid[index]
        }
      }
    }
    return n
  }

  /**
   * Count the next "generations"
   * @private
   */
  private stepOnce() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const i = this.idx(r, c)
        const alive = this.grid[i] === 1
        const n = this.countNeighbors(r, c)

        if (alive) this.next[i] = n === 2 || n === 3 ? 1 : 0
        else this.next[i] = n === 3 ? 1 : 0
      }
    }

    const tmp = this.grid
    this.grid = this.next
    this.next = tmp
    this.draw()
  }

  /**
   * Loop through - perform as many steps as needed to upkeep the tempo
   * @param ts
   * @private
   */
  private loop(ts: number) {
    if (!this.isRunning) return

    if (!this.lastTs) this.lastTs = ts
    const dt = ts - this.lastTs
    this.lastTs = ts

    this.acc += dt
    const step = this.speedMs

    while (this.acc >= step) {
      this.stepOnce()
      this.acc -= step
    }

    this.rafId = requestAnimationFrame(this.loop)
  }

  /**
   * Ensure buffers
   * @private
   */
  public ensureBuffers() {
    this.grid = new Uint8Array(this.size)
    this.next = new Uint8Array(this.size)

    const canvas = this.element

    canvas.width = this.cols
    canvas.height = this.rows

    this.ctx = canvas.getContext('2d', { alpha: false })
    if (!this.ctx) return

    this.ctx.imageSmoothingEnabled = false

    this.imageData = this.ctx.createImageData(this.cols, this.rows)
    this.draw()
  }

  /**
   * Go to next step manually
   */
  public step() {
    if (this.isRunning) return
    this.stepOnce()
  }

  /**
   * Clear grid
   */
  public clearGrid() {
    stop()
    this.grid.fill(0)
    this.draw()
  }

  /**
   * Set randomized points in canvas
   * @param density
   */
  public randomize(density = 0.1) {
    this.stop()
    for (let i = 0; i < this.grid.length; i++) {
      this.grid[i] = Math.random() < density ? 1 : 0
    }
    this.draw()
  }

  /**
   * Toggle cell status
   * @param r
   * @param c
   * @param forceTo
   */
  public toggleCell(r: number, c: number, forceTo?: 0 | 1) {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return
    const i = this.idx(r, c)
    if (forceTo !== undefined) this.grid[i] = forceTo
    else this.grid[i] = this.grid[i] ? 0 : 1
    this.draw()
  }

  /**
   * Returns the clicked point (index of row and col)
   * @param e
   */
  public canvasToCell(e: PointerEvent) {
    const canvas = this.element
    const rect = canvas.getBoundingClientRect()

    const x = (e.clientX - rect.left) * (canvas.width / rect.width)
    const y = (e.clientY - rect.top) * (canvas.height / rect.height)

    return { c: Math.floor(x), r: Math.floor(y) }
  }

  /**
   * Returns the "painting value" that can be used when pointer is "down"
   * @param e
   */
  public getPaintingValue(e: PointerEvent) {
    const { r, c } = this.canvasToCell(e)
    const v = this.grid[this.idx(r, c)] === 1 ? 0 : 1
    this.toggleCell(r, c, v)
    return v
  }

  /**
   * Changes the rows of the engine
   * @param rows
   */
  public setRows(rows: number) {
    this.rows = rows
    this.stop()
    this.ensureBuffers()
  }

  /**
   * Changes the rows of the engine
   * @param cols
   */
  public setCols(cols: number) {
    this.cols = cols
    this.stop()
    this.ensureBuffers()
  }

  /**
   * Changes speed of execution of the engine
   * @param speed
   */
  public setSpeed(speed: number) {
    this.speedMs = speed
    this.stop()
    this.ensureBuffers()
  }

  /**
   * Start the engine
   */
  public start() {
    if (this.isRunning) return
    this.isRunning = true
    this.lastTs = 0
    this.acc = 0
    this.rafId = requestAnimationFrame(this.loop)
  }

  /**
   * Stops the game engine
   */
  public stop() {
    this.isRunning = false
    if (this.rafId !== null) cancelAnimationFrame(this.rafId)
    this.rafId = null
    this.lastTs = 0
    this.acc = 0
  }
}
