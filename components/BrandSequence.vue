<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, useSlots, watch } from 'vue'
import type { VNode } from 'vue'
import { useSlideContext } from '@slidev/client'
import Mermaid from '@slidev/client/builtin/Mermaid.vue'
import lz from 'lz-string'
import { inspectSequence, makeFrames, makeSteps } from '../lib/sequence/plan'
import type { SequenceMode, SequenceStep } from '../lib/sequence/plan'
import { interpolate, SequenceSvg } from '../lib/sequence/svg'
import { unprojectX } from '../lib/sequence/fold'
import type { Box, Camera } from '../lib/sequence/svg'

const props = withDefaults(defineProps<{
  mode?: SequenceMode
  source?: string
  steps?: SequenceStep[]
  messagesPerStep?: number
  overview?: boolean
  intro?: boolean
  outro?: boolean
  stickyActors?: boolean
  collapseInactive?: boolean
  controls?: boolean
  showControls?: boolean
  showStepTitle?: boolean
  showStepNumber?: boolean
  duration?: number
  minimap?: boolean
  at?: number | string
  maxZoom?: number
}>(), {
  mode: 'focus', messagesPerStep: 5, overview: true,
  intro: undefined, outro: undefined, stickyActors: true, collapseInactive: false,
  controls: true, showControls: true, showStepTitle: true, showStepNumber: true,
  duration: 720, minimap: true, at: '+1', maxZoom: 20,
})

const slots = useSlots()
const { $clicks, $clicksContext, $renderContext } = useSlideContext()
const viewport = ref<HTMLDivElement>()
const inputEl = ref<HTMLDivElement>()
const adapter = shallowRef<SequenceSvg>()
const error = ref('')
const loading = ref(true)
const size = ref({ width: 0, height: 0 })
const manualView = shallowRef<Box>()
const paintedCamera = shallowRef<Camera>()
const animating = ref(false)
const clickStart = ref(1)
const registered = ref(false)
const registrationId = `brand-sequence-${Math.random().toString(36).slice(2)}`
const printMode = computed(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('print'))
const interactive = computed(() => props.controls && !printMode.value && ['slide','presenter'].includes($renderContext.value))
const showMap = computed(() => props.minimap && props.mode === 'focus' && !!adapter.value && frames.value.length>1)
const mapBox = computed(() => {
  const a=adapter.value, camera=paintedCamera.value
  if(!a||!camera) return
  const f=a.full,v=camera.view, folds=camera.folds??[]
  const left=unprojectX(v.x,folds), right=unprojectX(v.x+v.w,folds)
  const x=Math.max(f.x,left),y=Math.max(f.y,v.y)
  return {x,y,w:Math.max(0,Math.min(f.x+f.w,right)-x),h:Math.max(0,Math.min(f.y+f.h,v.y+v.h)-y)}
})
const aspect = computed(() => size.value.width / Math.max(1,size.value.height) || 16/9)

function extract(nodes: VNode[]): string {
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue
    const encoded = node.props?.codeLz ?? node.props?.['code-lz']
    if (typeof encoded === 'string') return lz.decompressFromBase64(encoded) || ''
    if (Array.isArray(node.children)) {
      const found = extract(node.children as VNode[])
      if (found) return found
    } else if (node.children && typeof node.children === 'object' && typeof (node.children as any).default === 'function') {
      const found = extract((node.children as any).default())
      if (found) return found
    }
  }
  return ''
}
// The Markdown fence is compiled by Slidev into its native Mermaid component.
// Read its compressed source before mount so that clicks are registered in the
// correct order. Rendering still belongs to Slidev (including its theme setup).
const input = computed(() => {
  const nodes = props.source ? [] : (slots.default?.() || [])
  return { nodes, code: props.source || extract(nodes) }
})
const SlotContent = () => input.value.nodes
const parsed = computed(() => inspectSequence(input.value.code))
const planning = computed(() => {
  try {
    if (!input.value.code && !props.steps?.length && !['overview','manual'].includes(props.mode))
      throw new Error('Добавьте один блок Mermaid или передайте source.')
    const steps = makeSteps(parsed.value, props.messagesPerStep, props.steps)
    return { frames: makeFrames(props.mode,steps,props.intro ?? props.overview,props.outro ?? props.overview), error: '' }
  } catch (e) {
    return { frames: makeFrames('overview',[],false,false), error: (e as Error).message }
  }
})
const frames = computed(() => planning.value.frames)
const stepIndex = computed(() => Math.max(0,Math.min(frames.value.length-1,($clicks.value || 0)-clickStart.value+1)))
const frame = computed(() => frames.value[stepIndex.value])
const caption = computed(() => manualView.value ? 'Свободная навигация' : error.value || planning.value.error ? 'Общая схема' : frame.value.title)
const progress = computed(() => `${stepIndex.value+1} / ${frames.value.length}`)
const visibleControls = computed(() => interactive.value && props.showControls)
const visibleStepNumber = computed(() => props.showStepNumber && frames.value.length > 1)
const visibleStatus = computed(() => props.showStepTitle || visibleStepNumber.value)
const visibleBar = computed(() => visibleStatus.value || visibleControls.value)


let resize: ResizeObserver | undefined
let domObserver: MutationObserver | undefined
let shadowObserver: MutationObserver | undefined
let observedShadow: ShadowRoot | undefined
let poll: ReturnType<typeof setTimeout> | undefined
let animation: number | undefined
let disposed = false
let lastSvg: SVGSVGElement | undefined
let scanStart = 0
let drag: { pointer: number; x: number; y: number; view: Box; moved: boolean } | undefined

function register() {
  if (registered.value) $clicksContext.unregister(registrationId)
  registered.value = false
  if (frames.value.length > 1) {
    const info = $clicksContext.calculateSince(props.at,frames.value.length-1)
    if (info) {
      $clicksContext.register(registrationId,info)
      clickStart.value=info.start
      registered.value=true
    }
  }
}
function cancelAnimation() {
  if (animation !== undefined) cancelAnimationFrame(animation)
  animation=undefined
  animating.value=false
}
function applyCamera(a: SequenceSvg,camera:Camera) {
  a.paint(camera)
  paintedCamera.value=camera
}
function targetCamera(): Camera | undefined {
  const a=adapter.value
  if (!a || !size.value.width || !size.value.height) return
  if (manualView.value) return a.manual(manualView.value)
  if (error.value || planning.value.error) return a.overview(aspect.value)
  const collapse=frame.value.kind==='focus' && (frame.value.collapseInactive ?? props.collapseInactive)
  return a.camera(frame.value,aspect.value,size.value.width,props.stickyActors,parsed.value.blocks,collapse)
}
function paint(smooth=false) {
  cancelAnimation()
  const a=adapter.value, target=targetCamera()
  if (!a||!target) return
  const previous=a.painted
  const duration=Math.max(0,Math.min(1200,props.duration))
  if (!smooth||!previous||!duration||printMode.value||!['slide','presenter'].includes($renderContext.value)||matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyCamera(a,target);return
  }
  const distance=Math.abs(previous.view.x-target.view.x)+Math.abs(previous.view.y-target.view.y)+Math.abs(previous.view.w-target.view.w)+Math.abs(previous.view.h-target.view.h)
  const clipChanged=JSON.stringify(previous.clip)!==JSON.stringify(target.clip)||JSON.stringify(previous.folds)!==JSON.stringify(target.folds)
  if (distance<.5&&!clipChanged) { applyCamera(a,target);return }
  const start=performance.now()
  animating.value=true
  function tick(now:number) {
    if (disposed||adapter.value!==a) return
    const t=Math.min(1,(now-start)/duration)
    applyCamera(a!,interpolate(previous!,target!,t,a!.full))
    if (t<1) animation=requestAnimationFrame(tick)
    else { animation=undefined; animating.value=false }
  }
  animation=requestAnimationFrame(tick)
}

function stopPoll() {
  if (poll !== undefined) clearTimeout(poll)
  poll=undefined
}
function scan() {
  stopPoll()
  if (disposed||!inputEl.value||!size.value.width||!size.value.height) return
  const host=inputEl.value.querySelector('.mermaid')
  const shadow=host?.shadowRoot
  if (shadow && shadow!==observedShadow) {
    shadowObserver?.disconnect()
    observedShadow=shadow
    shadowObserver=new MutationObserver(scan)
    shadowObserver.observe(shadow,{childList:true})
  }
  const svg=(shadow?.querySelector('svg') || host?.querySelector('svg')) as SVGSVGElement|undefined
  if (svg && svg!==lastSvg) {
    cancelAnimation()
    adapter.value?.dispose()
    adapter.value=undefined
    lastSvg=svg
    error.value=''
    try {
      const a=new SequenceSvg(svg)
      adapter.value=a
      if (!a.messages.length) error.value='Нет сообщений sequenceDiagram. Показана общая схема.'
      else if (!['overview','manual'].includes(props.mode)) {
        if (parsed.value.count && a.messages.length!==parsed.value.count)
          error.value=`Mermaid отрисовал ${a.messages.length} сообщений, ожидалось ${parsed.value.count}. Используйте обычный обзор.`
        else if (frames.value.some(f=>f.kind!=='overview'&&f.to>a.messages.length))
          error.value='Диапазон этапа выходит за пределы диаграммы.'
      }
    } catch (e) { error.value=(e as Error).message }
    loading.value=false
    paint()
    return
  }
  if (svg) return
  const mermaidError=inputEl.value.querySelector('pre')
  if (mermaidError) { loading.value=false;error.value='Mermaid не смог построить диаграмму.';return }
  if (!scanStart) scanStart=performance.now()
  if (performance.now()-scanStart>30000) {
    error.value='Не удалось получить SVG диаграммы.'
    loading.value=false
    return
  }
  poll=setTimeout(scan,80)
}
function measure() {
  if (!viewport.value) return
  const width=viewport.value.clientWidth,height=viewport.value.clientHeight
  if (!width||!height) { stopPoll();scanStart=0;return }
  if (width!==size.value.width||height!==size.value.height) {
    size.value={width,height}
    manualView.value=undefined
    paint()
  }
  scan()
}

function constrain(view: Box): Box {
  const a=adapter.value
  if (!a) return view
  const full=a.full
  // If a dimension already fits, center it. Otherwise retain at least the
  // visible portion of the diagram when dragging.
  const x=view.w>=full.w?full.x+(full.w-view.w)/2:Math.min(full.x+full.w-view.w,Math.max(full.x,view.x))
  const y=view.h>=full.h?full.y+(full.h-view.h)/2:Math.min(full.y+full.h-view.h,Math.max(full.y,view.y))
  return {...view,x,y}
}
function zoom(factor:number,ax=.5,ay=.5,smooth=false) {
  const a=adapter.value, current=manualView.value||a?.painted?.unfolded?.view||a?.painted?.view
  if (!a||!current) return
  const max=a.overview(aspect.value).view.w
  const min=Math.min(current.w,max/Math.max(1,props.maxZoom))
  const w=Math.min(max,Math.max(min,current.w/factor)),h=w/aspect.value
  manualView.value=constrain({x:current.x+(current.w-w)*ax,y:current.y+(current.h-h)*ay,w,h})
  paint(smooth)
}
function wheel(event:WheelEvent) {
  if (!interactive.value||!adapter.value||!viewport.value) return
  event.preventDefault();event.stopPropagation()
  const rect=viewport.value.getBoundingClientRect()
  zoom(Math.exp(Math.max(-1,Math.min(1,-event.deltaY*.002))), (event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height)
}
function pointerDown(event:PointerEvent) {
  if (!interactive.value||event.button!==0||!adapter.value?.painted||!viewport.value) return
  drag={pointer:event.pointerId,x:event.clientX,y:event.clientY,view:{...(adapter.value.painted.unfolded?.view??adapter.value.painted.view)},moved:false}
  viewport.value.setPointerCapture(event.pointerId)
}
function pointerMove(event:PointerEvent) {
  if (!drag||drag.pointer!==event.pointerId||!viewport.value) return
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y
  if (!drag.moved&&Math.hypot(dx,dy)<4) return
  drag.moved=true
  const rect=viewport.value.getBoundingClientRect()
  manualView.value=constrain({...drag.view,x:drag.view.x-dx*drag.view.w/rect.width,y:drag.view.y-dy*drag.view.h/rect.height})
  paint()
}
function pointerUp(event:PointerEvent) {
  if (drag?.pointer===event.pointerId) {
    if (drag.moved) event.stopPropagation()
    if (viewport.value?.hasPointerCapture(event.pointerId)) viewport.value.releasePointerCapture(event.pointerId)
    drag=undefined
  }
}
function reset() { manualView.value=undefined;paint(true) }
function overview() {
  if (adapter.value) { manualView.value=adapter.value.overview(aspect.value).view;paint(true) }
}

watch(stepIndex,()=>{manualView.value=undefined;paint(true)},{flush:'post'})
watch(()=>[props.stickyActors,props.collapseInactive],()=>paint(true),{flush:'post'})
onMounted(async()=>{
  register()
  await nextTick()
  if (disposed||!viewport.value||!inputEl.value) return
  resize=new ResizeObserver(measure)
  resize.observe(viewport.value)
  domObserver=new MutationObserver(scan)
  domObserver.observe(inputEl.value,{childList:true,subtree:true})
  measure()
})
onUnmounted(()=>{
  disposed=true
  stopPoll();cancelAnimation()
  resize?.disconnect();domObserver?.disconnect();shadowObserver?.disconnect()
  if (registered.value) $clicksContext.unregister(registrationId)
  adapter.value?.dispose()
})
</script>

<template>
  <div class="brand-sequence" :data-sequence-mode="mode" :data-sequence-folded="paintedCamera?.folds?.filter(f=>f.progress>.99).reduce((n,f)=>n+f.hidden.length,0)??0" :data-sequence-step="stepIndex" :data-sequence-total="frames.length" :data-sequence-ready="!loading && !!adapter" :data-sequence-animating="animating">
    <div v-if="visibleBar" class="brand-sequence-bar">
      <div v-if="visibleStatus" class="brand-sequence-status" aria-live="polite">
        <strong v-if="showStepTitle">{{ caption }}</strong>
        <span v-if="visibleStepNumber">{{ progress }}</span>
      </div>
      <div v-if="visibleControls" class="brand-sequence-controls" @click.stop @pointerdown.stop>
        <button type="button" title="Уменьшить" aria-label="Уменьшить" :disabled="!adapter" @click.stop="zoom(1/1.25,.5,.5,true)">−</button>
        <button type="button" title="Увеличить" aria-label="Увеличить" :disabled="!adapter" @click.stop="zoom(1.25,.5,.5,true)">+</button>
        <button type="button" title="Показать всю диаграмму" :disabled="!adapter" @click.stop="overview">Обзор</button>
        <button type="button" title="Вернуться к текущему этапу" :disabled="!adapter || !manualView" @click.stop="reset">Сброс</button>
      </div>
    </div>
    <div class="brand-sequence-body">
    <div ref="viewport" class="brand-sequence-viewport" :class="{ 'brand-sequence-interactive': interactive }"
      @wheel="wheel" @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerUp" @pointercancel="pointerUp">
      <div ref="inputEl" class="brand-sequence-source">
        <Mermaid v-if="source" :code-lz="lz.compressToBase64(source)" />
        <SlotContent v-else />
      </div>
      <div v-if="loading" class="brand-sequence-loading">Загрузка диаграммы…</div>
    </div>
    <div v-if="showMap && adapter" class="brand-sequence-map" aria-hidden="true" title="Положение камеры на полной диаграмме">
      <svg :viewBox="`${adapter.full.x-4} ${adapter.full.y-4} ${adapter.full.w+8} ${adapter.full.h+8}`" preserveAspectRatio="xMidYMid meet">
        <rect :x="adapter.full.x" :y="adapter.full.y" :width="adapter.full.w" :height="adapter.full.h" fill="#f2f2f2" stroke="#a7a9ab" vector-effect="non-scaling-stroke" stroke-width=".7" />
        <line v-for="(actor,i) in adapter.actors" :key="'actor-'+i" :x1="actor.box.x+actor.box.w/2" :x2="actor.box.x+actor.box.w/2" :y1="actor.box.y+actor.box.h" :y2="Math.min(actor.end, adapter.full.y+adapter.full.h)" stroke="#a7a9ab" vector-effect="non-scaling-stroke" stroke-width=".5" />
        <line v-for="(message,i) in adapter.messages" :key="'message-'+i" :x1="message.box.x" :x2="message.box.x+message.box.w" :y1="message.box.y+message.box.h/2" :y2="message.box.y+message.box.h/2" stroke="#64686c" vector-effect="non-scaling-stroke" stroke-width=".65" />
        <rect v-if="mapBox" class="brand-sequence-map-window" :x="mapBox.x" :y="mapBox.y" :width="mapBox.w" :height="mapBox.h" fill="#fa5d20" fill-opacity=".13" stroke="#fa5d20" vector-effect="non-scaling-stroke" stroke-width="1.7" />
      </svg>
    </div>
    </div>
    <div v-if="error || planning.error" class="brand-sequence-error" role="status">{{ error || planning.error }}</div>
  </div>
</template>

<style scoped>
.brand-sequence { display:flex; flex-direction:column; align-self:stretch; flex:1; width:100%; height:100%; min-width:0; min-height:0; gap:6px; font-size:14px; }
.brand-sequence-bar { display:flex; justify-content:space-between; align-items:center; gap:12px; min-height:30px; flex:none; }
.brand-sequence-status { display:flex; align-items:center; gap:12px; min-width:0; }
.brand-sequence-status strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.brand-sequence-status span { color:var(--brand-muted); font-variant-numeric:tabular-nums; white-space:nowrap; }
.brand-sequence-controls { display:flex; gap:4px; flex:none; margin-left:auto; }
.brand-sequence-controls button { border:1px solid var(--brand-line); background:var(--brand-white); color:var(--brand-graphite); padding:3px 9px; min-width:30px; font-size:12px; line-height:1.4; }
.brand-sequence-controls button:hover:not(:disabled) { border-color:var(--brand-orange); }
.brand-sequence-controls button:disabled { opacity:.4; }
.brand-sequence-body { display:flex; flex:1; min-height:0; min-width:0; gap:10px; }
.brand-sequence-map { flex:0 0 54px; min-height:0; display:flex; align-items:center; justify-content:center; }
.brand-sequence-map svg { width:54px !important; height:100% !important; max-height:100% !important; }
.brand-sequence-viewport { position:relative; flex:1; min-height:0; min-width:0; overflow:hidden; background:var(--brand-white); }
.brand-sequence-interactive { cursor:grab; touch-action:none; }
.brand-sequence-interactive:active { cursor:grabbing; }
.brand-sequence-source { position:absolute; inset:0; overflow:hidden; }
.brand-sequence-source :deep(.mermaid) { position:absolute; inset:0; width:100%; height:100%; display:block; }
.brand-sequence-loading { position:absolute; inset:0; display:grid; place-items:center; color:var(--brand-muted); pointer-events:none; background:var(--brand-white); }
.brand-sequence-error { color:var(--brand-graphite); font-size:12px; line-height:1.3; background:#fff0e9; padding:4px 8px; flex:none; }
@media print { .brand-sequence-controls { display:none !important; } }
</style>
