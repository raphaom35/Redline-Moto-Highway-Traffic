// graphicsPipeline.js — pipeline fotorrealista para Three.js (ES Module, r160+).
// Requer importmap para "three" e "three/addons/" (veja docs/graphicsPipeline-exemplo.md).
import * as THREE from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js'
import {SSRPass} from 'three/addons/postprocessing/SSRPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'

// Parâmetros compartilhados: o GUI e o pipeline leem/escrevem este objeto.
export const params = {
  exposure: 1.1,
  sunIntensity: 2.4,
  envIntensity: 1,
  gtaoIntensity: 1,
  gtaoRadius: 0.35,
  bloomStrength: 0.35,
  bloomRadius: 0.4,
  bloomThreshold: 0.85,
  fogDensity: 0.0045
}

const state = {sun: null, scene: null, renderer: null, composer: null, gtao: null, bloom: null, ssr: null}

// Céu degradê procedural: usado quando o .hdr não existe, para a cena nunca ficar sem IBL.
function proceduralSky() {
  const sky = new THREE.Scene()
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;void main(){
      float h=clamp(d.y*.5+.5,0.,1.);
      vec3 horizon=vec3(1.,.78,.6),zenith=vec3(.22,.45,.85),ground=vec3(.2,.2,.22);
      vec3 c=d.y>0.?mix(horizon,zenith,pow(h*2.-1.,.6)):mix(horizon,ground,clamp(-d.y*3.,0.,1.));
      float sunGlow=pow(max(dot(d,normalize(vec3(-.35,.45,-.8))),0.),64.)*6.;
      gl_FragColor=vec4(c*.8+vec3(1.,.85,.6)*sunGlow*.5,1.);}`
  })
  sky.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat))
  return sky
}

/**
 * Tone mapping AgX, IBL (HDRI ou fallback), sol com sombras e névoa.
 * @returns {{sun:THREE.DirectionalLight, updateShadowTarget:Function, loaded:Promise<boolean>}}
 */
export function setupPhotorealisticEnvironment(renderer, scene, camera, {hdrUrl = 'assets/hdri/urban.hdr'} = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.AgXToneMapping
  renderer.toneMappingExposure = params.exposure
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const pmrem = new THREE.PMREMGenerator(renderer)
  const applyEnv = tex => {
    scene.environment = tex
    scene.background = tex
    scene.backgroundBlurriness = 0
  }
  applyEnv(pmrem.fromScene(proceduralSky(), 0.02).texture)
  const loaded = new Promise(resolve => {
    new RGBELoader().load(hdrUrl, hdr => {
      hdr.mapping = THREE.EquirectangularReflectionMapping
      const env = pmrem.fromEquirectangular(hdr).texture
      hdr.dispose()
      applyEnv(env)
      resolve(true)
    }, undefined, () => resolve(false))
  })

  const sun = new THREE.DirectionalLight(0xfff0dd, params.sunIntensity)
  sun.position.set(-12, 16, -28)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.02
  sun.shadow.bias = -0.0002
  Object.assign(sun.shadow.camera, {left: -20, right: 20, top: 20, bottom: -20, near: 0.5, far: 120})
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun, sun.target)

  scene.fog = new THREE.FogExp2(0xffd2a8, params.fogDensity)

  const offset = sun.position.clone()
  const texel = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x
  // Faz a câmera de sombra seguir a moto, ancorada em texels para evitar cintilação.
  function updateShadowTarget(targetPosition) {
    const snap = v => Math.round(v / texel) * texel
    sun.target.position.set(snap(targetPosition.x), targetPosition.y, snap(targetPosition.z))
    sun.position.copy(sun.target.position).add(offset)
    sun.target.updateMatrixWorld()
  }
  state.sun = sun; state.scene = scene; state.renderer = renderer
  return {sun, updateShadowTarget, loaded}
}

/**
 * Pós-processamento: Render → GTAO → (SSR) → Bloom → SMAA → Output (AgX).
 * @param {{ssr?:boolean, ssrTargets?:THREE.Mesh[]}} [opts] SSR é opcional (custo alto).
 */
export function createPostProcessing(renderer, scene, camera, {ssr = false, ssrTargets = []} = {}) {
  const w = innerWidth, h = innerHeight
  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(renderer.getPixelRatio())
  composer.setSize(w, h)
  composer.addPass(new RenderPass(scene, camera))

  const gtao = new GTAOPass(scene, camera, w, h)
  gtao.blendIntensity = params.gtaoIntensity
  gtao.updateGtaoMaterial({radius: params.gtaoRadius, distanceExponent: 1.5, thickness: 1, scale: 1.3, samples: 16, distanceFallOff: 1})
  gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16})
  composer.addPass(gtao)

  let ssrPass = null
  if (ssr && ssrTargets.length) {
    ssrPass = new SSRPass({renderer, scene, camera, width: w, height: h, selects: ssrTargets})
    Object.assign(ssrPass, {opacity: 0.35, maxDistance: 12, thickness: 0.02, output: SSRPass.OUTPUT.Default})
    composer.addPass(ssrPass)
  }

  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), params.bloomStrength, params.bloomRadius, params.bloomThreshold)
  composer.addPass(bloom)
  composer.addPass(new SMAAPass(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()))
  composer.addPass(new OutputPass())

  Object.assign(state, {composer, gtao, bloom, ssr: ssrPass})
  return {
    composer,
    resize(width, height) {
      composer.setSize(width, height)
      gtao.setSize?.(width, height)
    },
    dispose() {
      composer.passes.forEach(p => p.dispose?.())
      composer.renderTarget1.dispose(); composer.renderTarget2.dispose()
    }
  }
}

const has = (o, re) => re.test(`${o.name || ''} ${o.material?.name || ''}`)
const RX = {
  glass: /glass|vidro|janela|window|visor|viseira/i,
  light: /tail|lanterna|brake|farol|headlight|lamp|led/i,
  metal: /exhaust|escap|chain|corrente|disc|disco|rotor|fork|garfo|chrome|cromo|steel|aluminium|alumin/i,
  paint: /bike|moto|fairing|carenagem|helmet|capacete|tank|tanque|body|paint|enamel|pintura/i,
  asphalt: /asphalt|asfalto|road|rua|pista|street/i
}

// Textura de rugosidade procedural (canal G, 0.3–0.85) para trechos lisos e ásperos.
function roughnessVariation() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d'), img = g.createImageData(256, 256)
  for (let i = 0; i < 256 * 256; i++) {
    const x = i % 256, y = (i / 256) | 0
    const n = 0.5 + 0.3 * Math.sin(x * 0.045 + Math.sin(y * 0.03) * 3) * Math.cos(y * 0.06) + (Math.random() - 0.5) * 0.25
    const v = Math.round((0.3 + Math.min(1, Math.max(0, n)) * 0.55) * 255)
    img.data.set([255, v, 255, 255], i * 4)
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(24, 24)
  return t
}

// Copia o que importa do material antigo para o novo, preservando texturas e cores.
function carry(old, next) {
  for (const k of ['map', 'normalMap', 'aoMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'side', 'transparent', 'opacity', 'vertexColors', 'name']) {
    if (old[k] !== undefined && old[k] !== null) next[k] = old[k]
  }
  if (old.color) next.color.copy(old.color)
  return next
}

/**
 * Converte materiais por nome para PBR avançado. Seguro para chamar mais de uma vez.
 */
export function upgradeSceneMaterials(scene, renderer) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const cache = new Map()
  let rough
  const convert = (obj, old) => {
    if (old.userData.pbrUpgraded) return old
    let next = null
    if (has(obj, RX.light)) {
      next = carry(old, new THREE.MeshStandardMaterial({emissive: old.emissive?.getHex() ? old.emissive : old.color, emissiveIntensity: 4, roughness: 0.3}))
    } else if (has(obj, RX.glass)) {
      next = carry(old, new THREE.MeshPhysicalMaterial({roughness: 0.05, metalness: 0.1, envMapIntensity: 1.8}))
      next.color.multiplyScalar(0.25)
    } else if (has(obj, RX.metal)) {
      next = carry(old, new THREE.MeshStandardMaterial({metalness: 0.9, roughness: 0.25}))
    } else if (has(obj, RX.asphalt)) {
      next = carry(old, new THREE.MeshStandardMaterial({metalness: 0, roughness: 0.85}))
      if (!next.roughnessMap) next.roughnessMap = rough ||= roughnessVariation()
      next.roughness = 1
      if (next.normalMap) next.normalScale.set(1.4, 1.4)
    } else if (has(obj, RX.paint)) {
      next = carry(old, new THREE.MeshPhysicalMaterial({clearcoat: 1, clearcoatRoughness: 0.08, metalness: 0.25, roughness: 0.35}))
    }
    if (!next) return old
    next.userData.pbrUpgraded = true
    return next
  }
  scene.traverse(o => {
    if (!o.isMesh || !o.material) return
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    const out = mats.map(m => {
      const key = m.uuid + '|' + o.name
      if (!cache.has(key)) cache.set(key, convert(o, m))
      return cache.get(key)
    })
    o.material = Array.isArray(o.material) ? out : out[0]
    if (has(o, RX.asphalt)) o.receiveShadow = true
    else if (o.material.userData?.pbrUpgraded) { o.castShadow = true; o.receiveShadow = true }
    for (const m of out) {
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) {
        if (m[k]) m[k].anisotropy = maxAniso
      }
      m.needsUpdate = true
    }
  })
}

/**
 * Agrupa meshes que compartilham geometria e material (árvores, postes, arbustos) em InstancedMesh.
 * Só use em objetos estáticos: cada mesh original é removido da cena.
 * @returns {THREE.InstancedMesh[]}
 */
export function instanceRepeatedMeshes(scene, filter = () => true) {
  scene.updateMatrixWorld(true)
  const groups = new Map()
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !filter(o)) return
    const key = o.geometry.uuid + '|' + o.material.uuid
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(o)
  })
  const created = []
  for (const list of groups.values()) {
    if (list.length < 3) continue
    const inst = new THREE.InstancedMesh(list[0].geometry, list[0].material, list.length)
    inst.castShadow = list[0].castShadow; inst.receiveShadow = list[0].receiveShadow
    list.forEach((m, i) => { inst.setMatrixAt(i, m.matrixWorld); m.removeFromParent() })
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
    created.push(inst)
  }
  return created
}

/** Painel lil-gui opcional; carregado sob demanda para não pesar a build final. */
export async function createGraphicsDebugGUI(p = params) {
  const {GUI} = await import('three/addons/libs/lil-gui.module.min.js')
  const gui = new GUI({title: 'Gráficos'})
  gui.add(p, 'exposure', 0.3, 2.5, 0.01).onChange(v => { if (state.renderer) state.renderer.toneMappingExposure = v })
  gui.add(p, 'sunIntensity', 0, 8, 0.05).onChange(v => { if (state.sun) state.sun.intensity = v })
  gui.add(p, 'envIntensity', 0, 3, 0.05).onChange(v => state.scene?.traverse(o => [].concat(o.material || []).forEach(m => { if ('envMapIntensity' in m) m.envMapIntensity = v })))
  gui.add(p, 'gtaoIntensity', 0, 2, 0.05).onChange(v => { if (state.gtao) state.gtao.blendIntensity = v })
  gui.add(p, 'gtaoRadius', 0.05, 1.5, 0.01).onChange(v => state.gtao?.updateGtaoMaterial({radius: v}))
  gui.add(p, 'bloomStrength', 0, 2, 0.01).onChange(v => { if (state.bloom) state.bloom.strength = v })
  gui.add(p, 'bloomRadius', 0, 1, 0.01).onChange(v => { if (state.bloom) state.bloom.radius = v })
  gui.add(p, 'bloomThreshold', 0, 1.5, 0.01).onChange(v => { if (state.bloom) state.bloom.threshold = v })
  gui.add(p, 'fogDensity', 0, 0.02, 0.0005).onChange(v => { if (state.scene?.fog) state.scene.fog.density = v })
  return gui
}
