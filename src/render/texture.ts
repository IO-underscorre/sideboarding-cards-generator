/**
 * @file The patterns on a card's frame, one for each kind of frame, after the textures of
 * Magic's frames but drawn here: light rays for white, bubbles for blue, smoke for black,
 * cracks and embers for red, leaves for green, filigree for gold, brushed metal for colourless.
 * They are drawn in mm from a fixed seed per kind, so a frame looks the same on every card, at
 * any size, on screen and on paper. Only the frame shows them: the bars and the text box cover
 * the rest.
 */
import type { FrameKind } from '@/domain/colors'
import type { Painter } from './painter'

/** A rectangle in mm. */
export interface Area {
  x: number
  y: number
  w: number
  h: number
}

/** A source of numbers in [0, 1) that always gives the same sequence for the same seed. */
export type Random = () => number

/** A small seeded random generator (mulberry32). */
export function seeded(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A number between `min` and `max`. */
const between = (random: Random, min: number, max: number) => min + random() * (max - min)

/** An "r,g,b" triple with an alpha, as a CSS colour. */
const rgba = (rgb: string, alpha: number) => `rgba(${rgb},${alpha.toFixed(3)})`

const WHITE = '255,255,255'
const BLACK = '0,0,0'

/** A point somewhere in `area`. */
function anywhere(random: Random, area: Area): [number, number] {
  return [between(random, area.x, area.x + area.w), between(random, area.y, area.y + area.h)]
}

/**
 * Soft light and dark patches, the uneven ground every pattern sits on: `light` and `dark` are
 * "r,g,b" triples, painted at up to `alpha` opacity.
 */
function mottle(p: Painter, random: Random, area: Area, light: string, dark: string, alpha = 0.3) {
  const { ctx } = p
  for (let i = 0; i < 46; i++) {
    const [x, y] = anywhere(random, area)
    const r = between(random, 2.5, 9)
    const rgb = random() < 0.5 ? light : dark
    const glow = ctx.createRadialGradient(p.px(x), p.px(y), 0, p.px(x), p.px(y), p.px(r))
    glow.addColorStop(0, rgba(rgb, between(random, alpha * 0.4, alpha)))
    glow.addColorStop(1, rgba(rgb, 0))
    ctx.fillStyle = glow
    ctx.fillRect(p.px(x - r), p.px(y - r), p.px(2 * r), p.px(2 * r))
  }
}

/** Tiny dots, like grain in paper or dust in light. */
function specks(p: Painter, random: Random, area: Area, count: number, rgb: string, alpha: number) {
  const { ctx } = p
  for (let i = 0; i < count; i++) {
    const [x, y] = anywhere(random, area)
    ctx.beginPath()
    ctx.arc(p.px(x), p.px(y), p.px(between(random, 0.05, 0.16)), 0, Math.PI * 2)
    ctx.fillStyle = rgba(rgb, between(random, alpha * 0.4, alpha))
    ctx.fill()
  }
}

/** A four-pointed sparkle of `size` mm centred on (x, y). */
function sparkle(p: Painter, x: number, y: number, size: number, color: string) {
  const { ctx } = p
  const s = size / 2
  const waist = s * 0.22
  ctx.beginPath()
  ctx.moveTo(p.px(x), p.px(y - s))
  ctx.quadraticCurveTo(p.px(x + waist), p.px(y - waist), p.px(x + s), p.px(y))
  ctx.quadraticCurveTo(p.px(x + waist), p.px(y + waist), p.px(x), p.px(y + s))
  ctx.quadraticCurveTo(p.px(x - waist), p.px(y + waist), p.px(x - s), p.px(y))
  ctx.quadraticCurveTo(p.px(x - waist), p.px(y - waist), p.px(x), p.px(y - s))
  ctx.fillStyle = color
  ctx.fill()
}

/** White: rays of light fanning down from above the card, over grain like vellum. */
function dawn(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, WHITE, '140,115,60', 0.5)
  const cx = area.x + area.w / 2
  const cy = area.y - 14
  const rays = 30
  const spread = Math.PI * 0.8
  for (let i = 0; i < rays; i++) {
    const from = Math.PI * 0.1 + (spread * i) / rays
    const to = from + (spread / rays) * between(random, 0.3, 0.6)
    const far = 160
    ctx.beginPath()
    ctx.moveTo(p.px(cx), p.px(cy))
    ctx.lineTo(p.px(cx + Math.cos(from) * far), p.px(cy + Math.sin(from) * far))
    ctx.lineTo(p.px(cx + Math.cos(to) * far), p.px(cy + Math.sin(to) * far))
    ctx.closePath()
    ctx.fillStyle = rgba(WHITE, between(random, 0.2, 0.45))
    ctx.fill()
  }
  specks(p, random, area, 520, '120,100,60', 0.45)
}

/** Blue: bubbles rising through water, each with a bright rim and a glint. */
function bubbles(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, '170,215,255', '0,20,70', 0.32)
  for (let i = 0; i < 150; i++) {
    const [x, y] = anywhere(random, area)
    const r = 0.18 + random() ** 2 * 1.7
    ctx.beginPath()
    ctx.arc(p.px(x), p.px(y), p.px(r), 0, Math.PI * 2)
    ctx.fillStyle = rgba(WHITE, 0.06)
    ctx.fill()
    ctx.lineWidth = p.px(Math.max(0.06, r * 0.1))
    ctx.strokeStyle = rgba(WHITE, between(random, 0.25, 0.5))
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(p.px(x - r * 0.38), p.px(y - r * 0.38), p.px(r * 0.22), 0, Math.PI * 2)
    ctx.fillStyle = rgba(WHITE, 0.55)
    ctx.fill()
  }
}

/** Black: wisps of smoke curling upwards over dark stone. */
function smoke(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, '200,190,200', BLACK, 0.3)
  ctx.lineCap = 'round'
  for (let i = 0; i < 70; i++) {
    let [x, y] = anywhere(random, area)
    const thick = random() < 0.35
    ctx.beginPath()
    ctx.moveTo(p.px(x), p.px(y))
    for (let turn = 0; turn < 3; turn++) {
      const rise = between(random, 4, 10)
      const sway = between(random, -4, 4)
      ctx.bezierCurveTo(
        p.px(x + sway),
        p.px(y - rise * 0.3),
        p.px(x - sway),
        p.px(y - rise * 0.7),
        p.px(x + sway * 0.5),
        p.px(y - rise),
      )
      x += sway * 0.5
      y -= rise
    }
    ctx.lineWidth = p.px(thick ? between(random, 0.5, 1.1) : between(random, 0.06, 0.18))
    ctx.strokeStyle = rgba('225,215,225', thick ? between(random, 0.07, 0.14) : 0.24)
    ctx.stroke()
  }
  specks(p, random, area, 260, WHITE, 0.12)
}

/** Red: cracks running through hot rock, with embers in between. */
function cracks(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, '255,190,120', '70,0,0', 0.3)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  /** One crack from (x, y): a jagged line that sometimes forks. */
  const crack = (x: number, y: number, angle: number, steps: number, width: number) => {
    const points: [number, number][] = [[x, y]]
    for (let i = 0; i < steps; i++) {
      angle += between(random, -0.7, 0.7)
      const step = between(random, 0.7, 1.8)
      x += Math.cos(angle) * step
      y += Math.sin(angle) * step
      points.push([x, y])
      if (random() < 0.12 && width > 0.08) {
        crack(x, y, angle + between(random, -1.4, 1.4), Math.floor(steps / 2), width * 0.6)
      }
    }
    // A lit edge under the dark line makes the crack look cut into the rock.
    for (const [shift, color, lineWidth] of [
      [0.12, rgba('255,200,150', 0.28), width],
      [0, rgba('60,5,0', 0.55), width],
    ] as const) {
      ctx.beginPath()
      points.forEach(([cx, cy], i) => {
        const at: [number, number] = [p.px(cx + shift), p.px(cy + shift)]
        if (i === 0) ctx.moveTo(...at)
        else ctx.lineTo(...at)
      })
      ctx.lineWidth = p.px(lineWidth)
      ctx.strokeStyle = color
      ctx.stroke()
    }
  }
  for (let i = 0; i < 34; i++) {
    const [x, y] = anywhere(random, area)
    crack(x, y, between(random, 0, Math.PI * 2), 10 + Math.floor(random() * 12), 0.16)
  }
  for (let i = 0; i < 110; i++) {
    const [x, y] = anywhere(random, area)
    ctx.beginPath()
    ctx.arc(p.px(x), p.px(y), p.px(between(random, 0.06, 0.22)), 0, Math.PI * 2)
    ctx.fillStyle = rgba('255,215,130', between(random, 0.3, 0.7))
    ctx.fill()
  }
}

/** Green: a scatter of leaves, some lighter, some in shadow. */
function leaves(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, '200,240,170', '0,35,10', 0.3)
  for (let i = 0; i < 230; i++) {
    const [x, y] = anywhere(random, area)
    const length = between(random, 1.3, 3.4)
    const width = length * between(random, 0.3, 0.42)
    ctx.save()
    ctx.translate(p.px(x), p.px(y))
    ctx.rotate(between(random, 0, Math.PI * 2))
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(p.px(length / 2), p.px(-width), p.px(length), 0)
    ctx.quadraticCurveTo(p.px(length / 2), p.px(width), 0, 0)
    ctx.fillStyle =
      random() < 0.55
        ? rgba('205,245,170', between(random, 0.2, 0.4))
        : rgba('0,40,15', between(random, 0.22, 0.42))
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(p.px(length * 0.9), 0)
    ctx.lineWidth = p.px(0.06)
    ctx.strokeStyle = rgba('0,45,15', 0.35)
    ctx.stroke()
    ctx.restore()
  }
}

/** Gold: a fine diamond lattice, lit on one edge, with a few sparkles. */
function filigree(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, '255,250,215', '110,75,0', 0.32)
  const gap = 2.4
  for (const direction of [1, -1]) {
    for (let t = -area.h; t < area.w + area.h; t += gap) {
      const x0 = direction > 0 ? area.x + t : area.x + area.w - t
      for (const [shift, color] of [
        [0.1, rgba('110,75,0', 0.22)],
        [0, rgba('255,248,215', 0.4)],
      ] as const) {
        ctx.beginPath()
        ctx.moveTo(p.px(x0 + shift), p.px(area.y + shift))
        ctx.lineTo(p.px(x0 + direction * area.h + shift), p.px(area.y + area.h + shift))
        ctx.lineWidth = p.px(0.08)
        ctx.strokeStyle = color
        ctx.stroke()
      }
    }
  }
  for (let i = 0; i < 46; i++) {
    const [x, y] = anywhere(random, area)
    sparkle(p, x, y, between(random, 0.5, 1.2), rgba('255,252,230', between(random, 0.5, 0.9)))
  }
}

/** Colourless: brushed metal, fine horizontal strokes of light and shade. */
function brushed(p: Painter, random: Random, area: Area) {
  const { ctx } = p
  mottle(p, random, area, WHITE, '40,45,55', 0.25)
  for (let y = area.y; y < area.y + area.h; y += 0.11) {
    const x0 = area.x + between(random, -10, area.w * 0.6)
    ctx.beginPath()
    ctx.moveTo(p.px(x0), p.px(y))
    ctx.lineTo(p.px(x0 + between(random, 8, area.w)), p.px(y))
    ctx.lineWidth = p.px(0.06)
    ctx.strokeStyle =
      random() < 0.5 ? rgba(WHITE, random() * 0.35) : rgba('30,35,45', random() * 0.16)
    ctx.stroke()
  }
}

/** The pattern of each kind of frame, and the seed that makes it the same everywhere. */
const PATTERNS: Record<FrameKind, [seed: number, paint: typeof dawn]> = {
  W: [11, dawn],
  U: [23, bubbles],
  B: [37, smoke],
  R: [41, cracks],
  G: [53, leaves],
  multi: [67, filigree],
  colorless: [79, brushed],
}

/** Paints the pattern of `kind` over `area`, already filled with the frame's colour. */
export function paintTexture(p: Painter, kind: FrameKind, area: Area): void {
  const [seed, paint] = PATTERNS[kind]
  p.ctx.save()
  paint(p, seeded(seed), area)
  p.ctx.restore()
}
