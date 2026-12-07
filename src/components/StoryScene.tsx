import { useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { chapters } from '../story'

export type Palette = {
  paper: string
  panel: string
  ink: string
  slate: string
  rule: string
  ledger: string
  carbon: string
  green: string
}

type V3 = [number, number, number]

/* ---------- the route ---------- */

const PHONE: V3 = [-9.6, 1.9, 3.2]
const TOWER_TOP: V3 = [-4.2, 6.9, -1.6]
const HUB: V3 = [1.8, 2.9, 1.2]
const BANK: V3 = [8.2, 2.7, -0.6]
const ROUTER: V3 = [-12.4, 1.15, 0.9]

const ROUTE = new THREE.CatmullRomCurve3(
  [
    PHONE,
    [-7.4, 5.2, 1.2],
    TOWER_TOP,
    [-1.6, 4.6, 0.2],
    HUB,
    [5, 3.4, 0.9],
    BANK,
    [5.6, 6.6, -3.4],
    [0, 7.6, -3.2],
    TOWER_TOP,
    [-7.6, 5, 2.4],
    PHONE,
    [-11.4, 2.2, 2.3],
    ROUTER,
  ].map((p) => new THREE.Vector3(...p)),
  false,
  'centripetal',
)

/** Curve positions (0 to 1) for each chapter's stop, found once by nearest sample. */
const STOPS: number[] = (() => {
  const targets = [PHONE, HUB, BANK, PHONE, ROUTER].map((p) => new THREE.Vector3(...p))
  const samples = ROUTE.getSpacedPoints(800)
  const out: number[] = []
  let from = 0
  for (const t of targets) {
    let best = from
    let dist = Infinity
    for (let i = from; i < samples.length; i++) {
      const d = samples[i].distanceToSquared(t)
      if (d < dist) {
        dist = d
        best = i
      }
    }
    out.push(best / 800)
    from = best + 1
  }
  out[0] = 0
  out[out.length - 1] = 1
  return out
})()

/** Scroll progress (0 to 1) to a position on the curve: travel early in each chapter, then hold. */
function progressToU(p: number) {
  const n = chapters.length
  const x = Math.min(0.9999, Math.max(0, p)) * n
  const i = Math.floor(x)
  const f = x - i
  if (i === 0) return STOPS[0]
  const travel = Math.min(1, f / 0.55)
  const ease = travel < 0.5 ? 2 * travel * travel : 1 - Math.pow(-2 * travel + 2, 2) / 2
  return STOPS[i - 1] + (STOPS[i] - STOPS[i - 1]) * ease
}

/* ---------- scene colours ---------- */

const SCENE = {
  murram: '#c98f68',
  leaf: '#6f8a5b',
  mabati: '#8a9ea8',
  ochre: '#d8b48c',
  lime: '#e9e6dc',
}

/* ---------- small builders ---------- */

function House({ at, w = 1.6, d = 1.6, h = 1.4, wall, roof, tank, mabati }: { at: V3; w?: number; d?: number; h?: number; wall: string; roof: string; tank?: string; mabati?: boolean }) {
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      {mabati ? (
        <mesh position={[0, h + 0.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.78, 0.56, 4]} />
          <meshStandardMaterial color={roof} roughness={0.6} metalness={0.25} flatShading />
        </mesh>
      ) : (
        <mesh position={[0, h + 0.05, 0]} castShadow>
          <boxGeometry args={[w + 0.08, 0.1, d + 0.08]} />
          <meshStandardMaterial color={roof} roughness={0.9} />
        </mesh>
      )}
      {tank && !mabati && (
        <mesh position={[w * 0.22, h + 0.4, -d * 0.2]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.6, 14]} />
          <meshStandardMaterial color={tank} roughness={0.7} />
        </mesh>
      )}
      {/* windows */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x * w, h * 0.55, d / 2 + 0.01]}>
          <planeGeometry args={[w * 0.18, h * 0.22]} />
          <meshStandardMaterial color={roof} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Acacia({ at, s = 1, leaf, bark }: { at: V3; s?: number; leaf: string; bark: string }) {
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 1.4, 6]} />
        <meshStandardMaterial color={bark} roughness={1} />
      </mesh>
      <mesh position={[0, 1.5, 0]} scale={[1, 0.28, 1]} castShadow>
        <dodecahedronGeometry args={[0.9, 0]} />
        <meshStandardMaterial color={leaf} roughness={1} flatShading />
      </mesh>
    </group>
  )
}

function Tower({ at, ink, active }: { at: V3; ink: string; active: MutableRefObject<THREE.MeshStandardMaterial | null> }) {
  const h = 6.6
  const legs: V3[] = [
    [-0.5, 0, -0.5],
    [0.5, 0, -0.5],
    [0.5, 0, 0.5],
    [-0.5, 0, 0.5],
  ]
  return (
    <group position={at}>
      {legs.map(([x, , z], i) => (
        <mesh key={i} position={[x * 0.55, h / 2, z * 0.55]} rotation={[z * 0.12, 0, -x * 0.12]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, h, 5]} />
          <meshStandardMaterial color={ink} roughness={0.6} metalness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => {
        const y = 0.8 + i * 1
        const spread = 0.62 - i * 0.07
        return (
          <mesh key={i} position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]}>
            <torusGeometry args={[spread * 0.7, 0.025, 4, 4]} />
            <meshStandardMaterial color={ink} roughness={0.6} metalness={0.4} />
          </mesh>
        )
      })}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos((i * Math.PI * 2) / 3) * 0.28, h - 0.3, Math.sin((i * Math.PI * 2) / 3) * 0.28]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.1]} />
          <meshStandardMaterial ref={i === 0 ? active : undefined} color={ink} emissive={ink} emissiveIntensity={0} />
        </mesh>
      ))}
    </group>
  )
}

function Hub({ at, wall, ink, carbon, active }: { at: V3; wall: string; ink: string; carbon: string; active: MutableRefObject<THREE.MeshStandardMaterial | null> }) {
  return (
    <group position={at}>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 2.4, 2.2]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      {[0.55, 1.05, 1.55, 2.05].map((y, i) => (
        <mesh key={y} position={[0, y, 1.11]}>
          <boxGeometry args={[2.5, 0.12, 0.02]} />
          <meshStandardMaterial ref={i === 0 ? active : undefined} color={carbon} emissive={carbon} emissiveIntensity={0.15} />
        </mesh>
      ))}
      <mesh position={[0.9, 2.62, -0.3]} castShadow>
        <boxGeometry args={[0.8, 0.45, 0.8]} />
        <meshStandardMaterial color={ink} roughness={0.7} />
      </mesh>
    </group>
  )
}

function Bank({ at, wall, ink, active }: { at: V3; wall: string; ink: string; active: MutableRefObject<THREE.MeshStandardMaterial | null> }) {
  return (
    <group position={at}>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[4, 0.4, 2.6]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      {[-1.5, -0.75, 0, 0.75, 1.5].map((x) => (
        <mesh key={x} position={[x, 1.25, 1]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 1.7, 12]} />
          <meshStandardMaterial color={wall} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 1.25, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 1.7, 1.6]} />
        <meshStandardMaterial ref={active} color={wall} emissive={ink} emissiveIntensity={0} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.25, 0.35]} castShadow>
        <boxGeometry args={[4.1, 0.3, 2.3]} />
        <meshStandardMaterial color={wall} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.72, 0.35]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 2.2, 3]} />
        <meshStandardMaterial color={wall} roughness={0.8} flatShading />
      </mesh>
    </group>
  )
}

/* ---------- the moving parts ---------- */

function Scene({ progress, palette }: { progress: MutableRefObject<number>; palette: Palette }) {
  const { camera, size } = useThree()
  const tmp = useMemo(() => ({ right: new THREE.Vector3(), up: new THREE.Vector3(), aim: new THREE.Vector3() }), [])
  const packet = useRef<THREE.Group>(null)
  const lit = useRef<THREE.Mesh>(null)
  const screen = useRef<THREE.MeshStandardMaterial>(null)
  const router = useRef<THREE.MeshStandardMaterial>(null)
  const tower = useRef<THREE.MeshStandardMaterial>(null)
  const hub = useRef<THREE.MeshStandardMaterial>(null)
  const bank = useRef<THREE.MeshStandardMaterial>(null)
  const look = useRef(new THREE.Vector3(...PHONE))
  const eased = useRef(0)

  const tube = useMemo(() => new THREE.TubeGeometry(ROUTE, 900, 0.045, 6, false), [])
  const litTube = useMemo(() => new THREE.TubeGeometry(ROUTE, 900, 0.07, 6, false), [])
  const perSegment = 6 * 6

  const carbon = useMemo(() => new THREE.Color(palette.carbon), [palette.carbon])
  const green = useMemo(() => new THREE.Color(palette.green), [palette.green])
  const paper = useMemo(() => new THREE.Color(palette.panel), [palette.panel])

  useFrame((_, dt) => {
    // Ease toward the scroll position so wheel steps feel continuous.
    eased.current += (progress.current - eased.current) * Math.min(1, dt * 6)
    const p = eased.current
    const u = progressToU(p)
    const pos = ROUTE.getPointAt(u)

    packet.current?.position.copy(pos)
    lit.current && (lit.current.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor(u * 900) * perSegment)

    // Camera: follow the packet from above and in front, swinging slowly for depth.
    look.current.lerp(pos, Math.min(1, dt * 3))
    const wide = size.width >= 768
    const swing = -0.45 + p * 0.9
    const dist = (wide ? 23 : 27) - Math.sin(p * Math.PI) * 3
    const target = new THREE.Vector3(
      look.current.x + Math.sin(swing) * dist,
      look.current.y * 0.5 + (wide ? 9 : 11),
      look.current.z + Math.cos(swing) * dist,
    )
    camera.position.lerp(target, Math.min(1, dt * 2.5))
    // Aim left of (wide) or above (narrow) the packet, so it sits clear of the text.
    const right = tmp.right.setFromMatrixColumn(camera.matrixWorld, 0)
    const up = tmp.up.setFromMatrixColumn(camera.matrixWorld, 1)
    const aim = tmp.aim.copy(look.current)
    if (wide) aim.addScaledVector(right, -size.width / size.height * 1.6)
    else aim.addScaledVector(up, 3.2)
    camera.lookAt(aim)

    // Light up whatever the packet is passing through.
    const near = (v: V3, r = 2.2) => Math.max(0, 1 - pos.distanceTo(new THREE.Vector3(...v)) / r)
    if (tower.current) tower.current.emissiveIntensity = near(TOWER_TOP) * 1.6
    if (hub.current) hub.current.emissiveIntensity = 0.15 + near(HUB, 2.6) * 1.6
    if (bank.current) bank.current.emissiveIntensity = near(BANK, 2.6) * 0.35
    const chapter = Math.min(chapters.length - 1, Math.floor(p * chapters.length))
    if (screen.current) {
      const c = chapter === 3 ? carbon : chapter === 4 ? green : paper
      screen.current.color.lerp(c, Math.min(1, dt * 4))
      screen.current.emissive.copy(screen.current.color)
    }
    if (router.current) {
      const on = u > 0.985 ? 1 : 0
      router.current.emissiveIntensity += (on * 2.2 - router.current.emissiveIntensity) * Math.min(1, dt * 4)
    }
  })

  const P = palette
  return (
    <>
      <color attach="background" args={[P.paper]} />
      <fog attach="fog" args={[P.paper, 30, 62]} />
      <hemisphereLight args={[P.panel, P.ledger, 1.6]} />
      <directionalLight
        position={[-8, 16, 10]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />

      {/* ground and roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 60]} />
        <meshStandardMaterial color={P.ledger} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 4.8]} receiveShadow>
        <planeGeometry args={[70, 1.6]} />
        <meshStandardMaterial color={SCENE.murram} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.2, 0.012, 0]} receiveShadow>
        <planeGeometry args={[1.2, 22]} />
        <meshStandardMaterial color={SCENE.murram} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11.6, 0.011, 1.8]} receiveShadow>
        <planeGeometry args={[9, 0.7]} />
        <meshStandardMaterial color={SCENE.murram} roughness={1} />
      </mesh>

      {/* the estate */}
      <House at={[-12.4, 0, 0.6]} w={2} d={1.8} h={0.9} wall={SCENE.lime} roof={P.slate} tank={P.ink} />
      <House at={[-9.8, 0, -0.6]} w={1.7} wall={SCENE.ochre} roof={SCENE.mabati} mabati />
      <House at={[-13.2, 0, -2.6]} w={1.8} h={2.4} wall={SCENE.lime} roof={P.slate} tank={P.ink} />
      <House at={[-10.6, 0, -3.6]} w={1.5} h={1.8} wall={SCENE.ochre} roof={P.slate} tank={P.ink} />
      <House at={[-7.4, 0, -3.2]} w={1.4} wall={SCENE.lime} roof={SCENE.mabati} mabati />
      <House at={[-15.6, 0, 1.4]} w={1.6} h={1.2} wall={SCENE.ochre} roof={SCENE.mabati} mabati />
      <House at={[-15.2, 0, -1.2]} w={1.4} h={2.8} wall={SCENE.lime} roof={P.slate} tank={P.ink} />
      <House at={[-17.8, 0, -3.4]} w={1.6} h={2} wall={SCENE.lime} roof={P.slate} tank={P.ink} />
      <House at={[-8.6, 0, -6]} w={1.8} h={1.4} wall={SCENE.ochre} roof={SCENE.mabati} mabati />

      {/* home router on the estate house */}
      <mesh position={ROUTER}>
        <boxGeometry args={[0.5, 0.14, 0.32]} />
        <meshStandardMaterial ref={router} color={P.ink} emissive={P.green} emissiveIntensity={0} />
      </mesh>

      {/* the phone, scaled up like a landmark */}
      <group position={[PHONE[0], 0, PHONE[2]]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.95, 1.9, 0.14]} />
          <meshStandardMaterial color={P.ink} roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.2, 0.072]}>
          <planeGeometry args={[0.78, 1.45]} />
          <meshStandardMaterial ref={screen} color={P.panel} emissive={P.panel} emissiveIntensity={0.55} />
        </mesh>
      </group>

      <Tower at={[TOWER_TOP[0], 0, TOWER_TOP[2]]} ink={P.ink} active={tower} />
      <Hub at={[HUB[0], 0, HUB[2]]} wall={SCENE.lime} ink={P.ink} carbon={P.carbon} active={hub} />
      <Bank at={[BANK[0], 0, BANK[2]]} wall={SCENE.lime} ink={P.ink} active={bank} />

      {/* city blocks behind, for depth */}
      {[
        [4.5, -6, 1.6, 4.2],
        [7.5, -7, 2, 6],
        [11.5, -5.5, 1.8, 3.4],
        [1, -7.5, 2.2, 5],
        [14, -2, 1.6, 2.6],
      ].map(([x, z, w, h]) => (
        <mesh key={`${x}${z}`} position={[x, h / 2, z]} castShadow receiveShadow>
          <boxGeometry args={[w, h, w]} />
          <meshStandardMaterial color={P.rule} roughness={0.95} />
        </mesh>
      ))}

      {(
        [
          [-6.2, 0, 3.2, 1.1],
          [-14, 0, 3.6, 0.9],
          [-2.8, 0, 2.8, 1.2],
          [4.8, 0, 3, 1],
          [11.4, 0, 1.8, 1.3],
          [-0.6, 0, -4.4, 1],
        ] as [number, number, number, number][]
      ).map(([x, y, z, s]) => (
        <Acacia key={`${x}${z}`} at={[x, y, z]} s={s} leaf={SCENE.leaf} bark={P.ink} />
      ))}

      {/* the cable, and the part the payment has travelled */}
      <mesh geometry={tube}>
        <meshStandardMaterial color={P.rule} roughness={0.8} transparent opacity={0.9} />
      </mesh>
      <mesh ref={lit} geometry={litTube}>
        <meshStandardMaterial color={P.carbon} emissive={P.carbon} emissiveIntensity={0.6} />
      </mesh>

      {/* the payment */}
      <group ref={packet}>
        <mesh>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color={P.carbon} emissive={P.carbon} emissiveIntensity={1.4} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.5, 24, 24]} />
          <meshBasicMaterial color={P.carbon} transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <pointLight color={P.carbon} intensity={6} distance={4} />
      </group>
    </>
  )
}

/** The WebGL story scene. Loaded on demand; reads scroll progress from a ref so scrolling never re-renders React. */
export default function StoryScene({ progress, palette, active }: { progress: MutableRefObject<number>; palette: Palette; active: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 32, position: [-20, 12, 22], near: 0.1, far: 140 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <Scene progress={progress} palette={palette} />
    </Canvas>
  )
}
