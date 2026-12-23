# graphicsPipeline.js — integração em 3 passos

`src/graphicsPipeline.js` é um ES Module (Three.js r160+). Ele **não** é carregado pelo `index.html` atual, que usa o `three.min.js` clássico; use-o em um projeto com módulos ES. O arquivo `.hdr` é opcional (`assets/hdri/urban.hdr`, por exemplo da Poly Haven, CC0). Sem ele, o céu procedural é usado.

**Passo 1 — importmap e import**

```html
<script type="importmap">{"imports":{
  "three":"https://unpkg.com/three@0.160.0/build/three.module.js",
  "three/addons/":"https://unpkg.com/three@0.160.0/examples/jsm/"}}</script>
```
```js
import * as G from './src/graphicsPipeline.js'
```

**Passo 2 — `init()`: depois de criar renderer, scene, camera e carregar a moto/cidade**

```js
const env = G.setupPhotorealisticEnvironment(renderer, scene, camera, {hdrUrl: 'assets/hdri/urban.hdr'})
G.upgradeSceneMaterials(scene, renderer)                 // por nome: moto, escapamento, lanterna, asfalto, vidro
G.instanceRepeatedMeshes(scene, o => /arvore|poste|arbusto/i.test(o.name)) // opcional, só objetos estáticos
const post = G.createPostProcessing(renderer, scene, camera) // {ssr:true, ssrTargets:[asfalto]} é opcional
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); post.resize(innerWidth, innerHeight) })
G.createGraphicsDebugGUI() // opcional
```

**Passo 3 — `animate()`: troque `renderer.render` pelo composer**

```js
function animate() {
  requestAnimationFrame(animate)
  updateGame()
  env.updateShadowTarget(bike.position) // câmera de sombra segue a moto
  post.composer.render()                // em vez de renderer.render(scene, camera)
}
```

Nomeie os objetos/materiais (`moto`, `carenagem`, `capacete`, `escapamento`, `disco`, `lanterna`, `asfalto`, `vidro`) para o conversor reconhecê-los.
