type ScenePosition = {
  x: number
  y: number
  width: number
  height: number
  index: number
  progress: number
  spatial: boolean
}

export const doorPositions = new Map<string, ScenePosition>()
