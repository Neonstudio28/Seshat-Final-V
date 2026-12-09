import type { CSSProperties, JSX } from 'react'

type LightfallProps = {
  colors?: string[]
  backgroundColor?: string
  speed?: number
  streakCount?: number
  streakWidth?: number
  streakLength?: number
  glow?: number
  density?: number
  twinkle?: number
  zoom?: number
  backgroundGlow?: number
  headGlow?: number
  depth?: number
  bloom?: number
  opacity?: number
  mouseInteraction?: boolean
  mouseStrength?: number
  mouseRadius?: number
  mouseDampening?: number
  lens?: number
  holdToWarp?: boolean
  intro?: boolean
  fade?: number
  lightMode?: boolean
  mixBlendMode?: string
  paused?: boolean
  dpr?: number
  className?: string
  style?: CSSProperties
}

declare function Lightfall(props: LightfallProps): JSX.Element
export default Lightfall
