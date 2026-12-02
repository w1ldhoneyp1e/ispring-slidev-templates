import type { SequenceBlock, SequenceFrame } from './plan'
import { HorizontalProjection, hiddenProgress, projectX } from './fold'
import type { Fold } from './fold'

export interface Box { x: number; y: number; w: number; h: number }
interface Message { box: Box; from: string; to: string; node: SVGGraphicsElement; labels: SVGGraphicsElement[] }
interface Actor { node: SVGGraphicsElement; box: Box; name: string; end: number; visibility: string | null }
export interface Camera { view: Box; folds?: Fold[]; unfolded?: Camera; clip?: Box; sticky?: { top: number; bottom: number; at: number; opacity?: number } }
const ns = 'http://www.w3.org/2000/svg'
const bottom = (b: Box) => b.y + b.h
const right = (b: Box) => b.x + b.w
const union = (a: Box, b: Box): Box => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
  return { x, y, w: Math.max(right(a), right(b)) - x, h: Math.max(bottom(a), bottom(b)) - y }
}
const bounds = (node: Element): Box | undefined => {
  try {
    const b = (node as SVGGraphicsElement).getBBox()
    if (![b.x,b.y,b.width,b.height].every(Number.isFinite)) return
    return { x:b.x, y:b.y, w:b.width, h:b.height }
  } catch { return undefined }
}
const element = <K extends keyof SVGElementTagNameMap>(tag: K) => document.createElementNS(ns,tag)
function attrBox(node: SVGElement, b: Box) {
  node.setAttribute('x', String(b.x))
  node.setAttribute('y', String(b.y))
  node.setAttribute('width', String(Math.max(0,b.w)))
  node.setAttribute('height', String(Math.max(0,b.h)))
}
function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max,n)) }
function fit(box: Box, aspect: number): Box {
  const w = Math.max(box.w, box.h * aspect), h = w / aspect
  return { x: box.x + (box.w-w)/2, y: box.y + (box.h-h)/2, w,h }
}

let instance = 0
// Isolate Mermaid SVG conventions here. No parsing/rebuilding of the diagram:
 // all original fragments, activations, notes, paths and arrow markers stay intact.
export class SequenceSvg {
  readonly full: Box
  readonly messages: Message[]
  readonly actors: Actor[]
  private readonly content: SVGGElement
  private readonly clip: SVGClipPathElement
  private readonly clipRect: SVGRectElement
  private readonly header: SVGGElement
  private readonly headerBackground: SVGRectElement
  private readonly headerActors: Map<Actor, SVGGElement>
  private readonly defs: SVGDefsElement
  private readonly initialStyle: string | null
  private readonly initialWidth: string | null
  private readonly initialHeight: string | null
  private readonly initialAspect: string | null
  private readonly initialView: string
  private readonly originalNodes: ChildNode[]
  private readonly blockBounds: Box[]
  private readonly noteBounds: Box[]
  private readonly branchTitles: Box[]
  private current?: Camera
  private projection?: HorizontalProjection

  constructor(readonly svg: SVGSVGElement) {
    this.initialView = svg.getAttribute('viewBox') || ''
    const [x,y,w,h] = this.initialView.trim().split(/[\s,]+/).map(Number)
    if (!(w > 0 && h > 0)) throw new Error('Не удалось определить размер диаграммы.')
    this.full = {x,y,w,h}
    this.initialStyle = svg.getAttribute('style')
    this.initialWidth = svg.getAttribute('width')
    this.initialHeight = svg.getAttribute('height')
    this.initialAspect = svg.getAttribute('preserveAspectRatio')
    this.originalNodes = [...svg.childNodes]
    const lines = [...svg.querySelectorAll<SVGGraphicsElement>('[data-et="message"], .messageLine0, .messageLine1')]
    this.messages = lines.map(node => {
      let box = bounds(node)
      const labels: SVGGraphicsElement[] = []
      // Mermaid 12 renders labels immediately before their arrow (one text
      // element per line, or foreignObject for a math label).
      for (let prev = node.previousElementSibling; prev && (prev.classList.contains('messageText') || prev.tagName.toLowerCase() === 'foreignobject'); prev = prev.previousElementSibling) {
        labels.push(prev as SVGGraphicsElement)
        const label = bounds(prev)
        if (label) box = box ? union(box,label) : label
      }
      if (!box) throw new Error('Не удалось измерить сообщение.')
      return {box, node, labels, from:node.getAttribute('data-from') || '', to:node.getAttribute('data-to') || ''}
    })
    const life = [...svg.querySelectorAll('[data-et="life-line"], .actor-line')]
    this.actors = [...svg.querySelectorAll<SVGGraphicsElement>('[data-et="participant"]')].flatMap(node => {
      const box = bounds(node)
      if (!box || !box.h) return []
      // getBBox excludes the element's own transform. Transform the bounding
      // corners back into root user coordinates where necessary.
      const m = node.getCTM(), root = svg.getCTM()
      let b = box
      if (m && root) {
        const t = root.inverse().multiply(m)
        const pts = [[box.x,box.y],[right(box),box.y],[box.x,bottom(box)],[right(box),bottom(box)]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(t))
        const x = Math.min(...pts.map(p=>p.x)), y = Math.min(...pts.map(p=>p.y))
        b = {x,y,w:Math.max(...pts.map(p=>p.x))-x,h:Math.max(...pts.map(p=>p.y))-y}
      }
      const name = node.getAttribute('data-id') || node.getAttribute('name') || ''
      const line = life.find(l => (l.getAttribute('data-id') || l.getAttribute('name')) === name)
      const end = Number(line?.getAttribute('y2') ?? bottom(this.full))
      return [{node,box:b,name,end,visibility:node.getAttribute('visibility')}]
    })
    this.blockBounds = [...svg.querySelectorAll('.loopLine')].map(n=>n.parentElement).filter((n,i,a)=>n&&a.indexOf(n)===i).flatMap(n=>{const b=bounds(n!);return b&&b.h>0&&b.w>0?[b]:[]})
    this.noteBounds = [...svg.querySelectorAll('[data-et="note"]')].flatMap(n=>{const b=bounds(n);return b?[b]:[]})
    // Include a branch caption as a whole, rather than clipping its letters
    // at the transition between two selected message bands.
    this.branchTitles = [...svg.querySelectorAll('.loopText, .sectionTitle')].flatMap(n=>{const b=bounds(n);return b?[b]:[]})
    this.defs = element('defs')
    this.clip = element('clipPath')
    this.clip.id = `brand-sequence-clip-${++instance}`
    this.clipRect = element('rect')
    this.clip.append(this.clipRect)
    this.defs.append(this.clip)
    this.content = element('g')
    this.content.dataset.brandSequenceContent = ''
    this.header = element('g')
    this.header.dataset.brandSequenceHeader = ''
    this.header.setAttribute('pointer-events','none')
    this.headerBackground = element('rect')
    this.headerBackground.setAttribute('fill','#ffffff')
    this.headerActors = new Map()
    this.header.append(this.headerBackground)
    for (const actor of this.actors) {
      const group=element('g')
      const clone=actor.node.cloneNode(true) as SVGGraphicsElement
      clone.removeAttribute('id')
      clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'))
      group.append(clone)
      this.headerActors.set(actor,group)
      this.header.append(group)
    }
    this.header.style.display='none'
    // Keep original defs/style directly under the root, preserving CSS and
    // marker IDs. Restore the original child order on dispose.
    for (const node of this.originalNodes) {
      if (node instanceof Element && ['defs','style','title','desc'].includes(node.tagName.toLowerCase())) continue
      this.content.append(node)
    }
    svg.append(this.defs,this.content,this.header)
    try { this.projection=new HorizontalProjection(this.content,this.actors,this.messages,this.header) } catch { /* Unsupported SVG: retain ordinary camera. */ }
    svg.setAttribute('width','100%')
    svg.setAttribute('height','100%')
    svg.style.setProperty('width','100%','important')
    svg.style.setProperty('height','100%','important')
    svg.style.setProperty('max-width','none','important')
    svg.style.setProperty('max-height','none','important')
    svg.style.setProperty('display','block')
    svg.setAttribute('preserveAspectRatio','xMidYMid meet')
  }

  overview(aspect: number): Camera { return {view:fit(this.full,aspect)} }

  camera(frame: SequenceFrame, aspect: number, width: number, stickyActors: boolean, blocks: SequenceBlock[], collapseInactive=false): Camera {
    if (frame.kind === 'overview' || !this.messages.length) return this.overview(aspect)
    const range = this.messages.slice(frame.from-1,frame.to)
    if (!range.length) return this.overview(aspect)
    let region = range.map(m=>m.box).reduce(union)
    // Include full fragment borders/titles when the whole semantic block is
    // selected. Parallel branches sharing a vertical band remain visible.
    for (const block of blocks) {
      if (block.from < frame.from || block.to > frame.to) continue
      const rows = this.messages.slice(block.from-1,block.to).map(m=>m.box)
      if (!rows.length) continue
      const bb = rows.reduce(union)
      const candidates = this.blockBounds.filter(b=>b.y<=bb.y+2&&bottom(b)>=bottom(bb)-2&&b.x<=bb.x+2&&right(b)>=right(bb)-2)
      candidates.sort((a,b)=>a.w*a.h-b.w*b.h)
      if (candidates[0]) region=union(region,candidates[0])
    }
    const preceding = this.messages.slice(0,frame.from-1).map(m=>bottom(m.box)).filter(y=>y<=region.y)
    const following = this.messages.slice(frame.to).map(m=>m.box.y).filter(y=>y>=bottom(region))
    const previousBottom = preceding.length ? Math.max(...preceding) : this.full.y
    const nextTop = following.length ? Math.min(...following) : bottom(this.full)
    let top = Math.max(this.full.y, Math.min(region.y-10,(previousBottom+region.y)/2))
    let end = Math.min(bottom(this.full), Math.max(bottom(region)+10,(nextTop+bottom(region))/2))
    // Notes between selected messages (and notes wholly inside the visible band).
    for (const note of this.noteBounds) {
      if (note.y>=previousBottom && bottom(note)<=nextTop) {
        region=union(region,note)
        top=Math.min(top,note.y-4); end=Math.max(end,bottom(note)+4)
      }
    }
    if (frame.kind === 'focus') {
      for (const title of this.branchTitles) {
        if (title.y>=previousBottom && bottom(title)<=region.y+2) {
          top=Math.min(top,Math.max(previousBottom,title.y-20))
        } else if (title.y>=bottom(region) && title.y<=nextTop) {
          end=Math.min(end,Math.max(bottom(region)+3,title.y-20))
        }
      }
    }
    top=Math.max(this.full.y,top);end=Math.min(bottom(this.full),end)
    if (frame.kind === 'focus' && stickyActors) {
      // A tall actor (e.g. a stick figure) may overlap the first message's
      // text bounds. Pin it by its start, not by its bottom, and never move
      // the content clip through the selected message to make room for it.
      const initial=this.actors.filter(a=>a.box.y<=top+2&&a.end>=top)
      if(initial.length) top=Math.max(top,Math.min(region.y-4,Math.max(...initial.map(a=>bottom(a.box)+2))))
    }
    if (frame.kind === 'reveal') {
      return {view:this.overview(aspect).view,clip:{x:this.full.x-2,y:this.full.y-2,w:this.full.w+4,h:end-this.full.y+2}}
    }
    const names = new Set(range.flatMap(m=>[m.from,m.to]))
    for (const actor of this.actors) if (names.has(actor.name)) region=union(region,{...actor.box,y:region.y,h:0})
    // Keep the horizontal position consistent whenever the entire diagram
    // fits at a readable scale; otherwise focus on the participating lanes.
    const fullWidthReadable = width / this.full.w >= .78
    const span = fullWidthReadable ? {x:this.full.x,w:this.full.w} : {x:Math.max(this.full.x,region.x-20),w:Math.min(right(this.full),right(region)+20)-Math.max(this.full.x,region.x-20)}
    const active = this.actors.filter(a=>a.box.y<=top+2&&a.end>=top)
    const headerH = stickyActors && active.length ? Math.max(...active.map(a=>a.box.h))+14 : 0
    const h = Math.max(1,end-top+headerH+8)
    const w = Math.max(span.w,h*aspect)
    const viewH=w/aspect
    const center=span.x+span.w/2
    const viewX=w>=this.full.w?this.full.x+(this.full.w-w)/2:clamp(center-w/2,this.full.x,right(this.full)-w)
    // Reserve a fixed strip above the current messages for actor labels.
    const view = {x:viewX,y:top-headerH-4,w,h:viewH}
    const base:Camera = {view,clip:{x:this.full.x-2,y:top,w:this.full.w+4,h:end-top},sticky:headerH?{top:view.y,bottom:top,at:top}:undefined}
    if (!collapseInactive || !base.sticky || !this.projection) return base
    const folds=this.projection.plan(top,end)
    if(!folds.length)return base
    const px=(x:number)=>projectX(x,folds)
    const dx=(name:string)=>{const l=this.projection!.lanes.find(l=>l.name===name);return l?px(l.x)-l.x:0}
    let left=px(span.x), rightEdge=px(span.x+span.w)
    // The text and actor boxes are translated rather than compressed, so
    // account for their original widths when choosing the final camera.
    for(const m of range) for(const label of m.labels){
      const b=bounds(label);if(!b)continue
      const shift=(dx(m.from)+dx(m.to))/2
      left=Math.min(left,b.x+shift-10);rightEdge=Math.max(rightEdge,right(b)+shift+10)
    }
    for(const a of active.filter(a=>names.has(a.name))){
      left=Math.min(left,a.box.x+dx(a.name)-8)
      rightEdge=Math.max(rightEdge,right(a.box)+dx(a.name)+8)
    }
    const foldedWidth=Math.max(rightEdge-left,h*aspect)
    // Do not introduce a break if it would barely improve readability.
    if(foldedWidth>=w*.9)return base
    const foldedView={x:(left+rightEdge-foldedWidth)/2,y:view.y,w:foldedWidth,h:foldedWidth/aspect}
    return {...base,view:foldedView,folds,unfolded:base}
  }

  manual(view: Box): Camera { return {view} }

  paint(camera: Camera) {
    const {view,clip,sticky}=camera
    const folds=camera.folds??[]
    this.projection?.apply(folds)
    this.svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`)
    if (clip) {
      attrBox(this.clipRect,clip)
      this.content.setAttribute('clip-path',`url(#${this.clip.id})`)
    } else this.content.removeAttribute('clip-path')
    const restoreActor=(actor:Actor)=>actor.visibility===null?actor.node.removeAttribute('visibility'):actor.node.setAttribute('visibility',actor.visibility)
    if (!sticky) {
      this.header.style.display='none'
      this.projection?.markers([],0)
      for (const actor of this.actors) restoreActor(actor)
    } else {
      this.header.style.display=''
      this.header.setAttribute('opacity',String(sticky.opacity ?? 1))
      attrBox(this.headerBackground,{x:view.x,y:sticky.top,w:view.w,h:Math.max(0,sticky.bottom-sticky.top)})
      for (const [actor,group] of this.headerActors) {
        const pinned=actor.box.y<=sticky.at+2&&actor.end>=sticky.at
        const lane=this.projection?.lanes.find(l=>l.name===actor.name)
        const dx=lane?projectX(lane.x,folds)-lane.x:0
        const opacity=1-hiddenProgress(actor.name,folds)
        const visible=pinned&&right(actor.box)+dx>=view.x&&actor.box.x+dx<=right(view)
        group.setAttribute('opacity',String(opacity))
        group.style.display=visible?'':'none'
        if (visible) {
          group.setAttribute('transform',`translate(${dx},${Math.max(sticky.top+7-actor.box.y,sticky.bottom-7-bottom(actor.box))})`)
          // The original participant may still intersect the first clipped
          // band. Do not render a second, partially visible copy below it.
          actor.node.setAttribute('visibility','hidden')
        } else restoreActor(actor)
      }
      this.projection?.markers(folds,sticky.bottom)
    }
    this.current=camera
  }
  get painted() { return this.current }

  dispose() {
    this.projection?.dispose()
    for (const actor of this.actors) {
      if (actor.visibility===null) actor.node.removeAttribute('visibility')
      else actor.node.setAttribute('visibility',actor.visibility)
    }
    this.svg.replaceChildren(...this.originalNodes)
    const restore=(name:string,value:string|null)=>value===null?this.svg.removeAttribute(name):this.svg.setAttribute(name,value)
    restore('style',this.initialStyle);restore('width',this.initialWidth);restore('height',this.initialHeight)
    restore('preserveAspectRatio',this.initialAspect);restore('viewBox',this.initialView)
  }
}

// Interpolate the camera centre and logarithmic scale (a uniform perceived zoom).
// For a long focus-to-focus move, pull back slightly in the middle so viewers
// can see the intervening part of the diagram before settling on the next step.
export function interpolate(a: Camera, b: Camera, progress: number, full: Box): Camera {
  if (progress<=0) return a
  if (progress>=1) return b
  if (a.folds?.length || b.folds?.length) {
    const expandedA=a.unfolded??a, expandedB=b.unfolded??b
    const start=a.folds?.length ? .28 : 0
    const finish=b.folds?.length ? .72 : 1
    if(progress<start) {
      const p=progress/start, t=p*p*(3-2*p)
      return foldTransition(a,expandedA,1-t)
    }
    if(progress>finish) {
      const p=(progress-finish)/(1-finish),t=p*p*(3-2*p)
      return foldTransition(b,expandedB,t)
    }
    return interpolate(expandedA,expandedB,(progress-start)/(finish-start),full)
  }
  const t=progress*progress*(3-2*progress)
  const lerp=(x:number,y:number)=>x+(y-x)*t
  const cx=(r:Box)=>r.x+r.w/2, cy=(r:Box)=>r.y+r.h/2
  const aspect=b.view.w/b.view.h
  const distance=Math.hypot((cx(b.view)-cx(a.view))/Math.max(a.view.w,b.view.w),(cy(b.view)-cy(a.view))/Math.max(a.view.h,b.view.h))
  const travel=a.sticky&&b.sticky ? Math.min(1,Math.max(0,distance-.35)) : 0
  const arc=Math.sin(Math.PI*t)**2
  const overviewW=fit(full,aspect).w
  const baseW=Math.exp(lerp(Math.log(a.view.w),Math.log(b.view.w)))
  const pullback=Math.min(Math.max(0,overviewW-baseW),baseW*.38*travel)*arc
  const w=baseW+pullback,h=w/aspect
  const view={x:lerp(cx(a.view),cx(b.view))-w/2,y:lerp(cy(a.view),cy(b.view))-h/2,w,h}

  // The reveal mode keeps a fixed overview and moves only its clip edge.
  // Focus transitions expose nearby context during motion without abruptly
  // removing the clip or the sticky participant labels.
  const moves=Math.abs(a.view.x-b.view.x)+Math.abs(a.view.y-b.view.y)+Math.abs(a.view.w-b.view.w)+Math.abs(a.view.h-b.view.h)>.01
  const whole={x:full.x-2,y:full.y-2,w:full.w+4,h:full.h+4}
  let sticky:Camera['sticky']
  if (a.sticky||b.sticky) {
    const strip=(c:Camera)=>c.sticky ? (c.sticky.bottom-c.sticky.top)/c.view.h : 0
    const height=lerp(strip(a),strip(b))*view.h
    const opacity=lerp(a.sticky?(a.sticky.opacity??1):0,b.sticky?(b.sticky.opacity??1):0)
    if (height>.1&&opacity>.001) {
      const at=lerp(a.sticky?.at??a.view.y,b.sticky?.at??b.view.y)
      sticky={top:view.y,bottom:view.y+height,at,opacity}
    }
  }
  let clip:Box|undefined
  if (a.clip||b.clip) {
    const start=a.clip??whole,end=b.clip??whole
    const context=moves?arc:0
    const x=lerp(start.x,end.x)
    const r=lerp(right(start),right(end))
    const y=lerp(start.y,end.y)
    const edge=lerp(bottom(start),bottom(end))
    const blend=(x:number,y:number)=>x+(y-x)*context
    const clipX=blend(x,whole.x), clipRight=blend(r,right(whole))
    const clipY=blend(y,whole.y), clipBottom=blend(edge,bottom(whole))
    clip={x:clipX,y:clipY,w:Math.max(0,clipRight-clipX),h:Math.max(0,clipBottom-clipY)}
  }
  return {view,clip,sticky}
}


// Interpolate horizontal projection and its camera together, with a fixed
// message band. Original positions are restored before panning to a new band.
function foldTransition(folded:Camera, expanded:Camera, amount:number):Camera {
  const lerp=(a:number,b:number)=>a+(b-a)*amount
  const a=expanded.view,b=folded.view
  return {...expanded, view:{x:lerp(a.x,b.x),y:lerp(a.y,b.y),w:lerp(a.w,b.w),h:lerp(a.h,b.h)},
    folds:folded.folds?.map(f=>({...f,progress:f.progress*amount})),unfolded:expanded}
}
