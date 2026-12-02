// Horizontal projection of the existing Mermaid SVG. No source rewriting,
// no scaling of glyphs, and no modification of message order or direction.
export interface Fold { left: number; right: number; removed: number; hidden: string[]; progress: number }
export interface Lane { name: string; x: number; left: number; right: number }
export interface FoldMessage { from: string; to: string; labelWidth: number; span: number }
export interface Interval { left: number; right: number }
export interface SpanConstraint extends Interval { minWidth: number }

export function projectX(x: number, folds: Fold[]): number {
  return x - folds.reduce((sum,f)=>sum+f.removed*f.progress*Math.max(0,Math.min(1,(x-f.left)/(f.right-f.left))),0)
}
export function unprojectX(x: number, folds: Fold[]): number {
  let shift=0
  for (const f of folds) {
    const start=f.left-shift, removed=f.removed*f.progress, width=f.right-f.left
    if(x<start) return x+shift
    if(x<=start+width-removed) return f.left+(x-start)*width/(width-removed)
    shift+=removed
  }
  return x+shift
}
export function hiddenProgress(name: string, folds: Fold[]): number {
  return Math.max(0,...folds.filter(f=>f.hidden.includes(name)).map(f=>f.progress))
}

// Only fold runs between participants needed in the visible message band.
// Preserve notes/activations and enough room for the actual rendered labels.
export function planFolds(lanes: Lane[], active: Set<string>, messages: FoldMessage[], protectedIntervals: Interval[], constraints: SpanConstraint[] = []): Fold[] {
  const sorted=[...lanes].sort((a,b)=>a.x-b.x)
  const used=sorted.filter(l=>active.has(l.name))
  const result: Fold[]=[]
  for(let i=1;i<used.length;i++){
    const a=used[i-1],b=used[i]
    const hidden=sorted.filter(l=>l.x>a.x&&l.x<b.x&&!active.has(l.name))
    if(!hidden.length) continue
    const left=a.right+8,right=b.left-8
    if(right-left<140 || protectedIntervals.some(p=>p.left<right&&p.right>left)) continue
    // Leave a visible break and sufficient horizontal room for crossing labels.
    let removed=right-left-76
    for(const m of messages){
      const from=sorted.find(l=>l.name===m.from),to=sorted.find(l=>l.name===m.to)
      if(!from||!to||from===to) continue
      const lo=Math.min(from.x,to.x),hi=Math.max(from.x,to.x)
      if(lo>=left||hi<=right) continue
      const previous=hi-lo-(projectX(hi,result)-projectX(lo,result))
      removed=Math.min(removed,m.span-previous-m.labelWidth-28)
    }
    // A control-fragment title can move with its frame; unlike a note, it
    // does not require keeping all of the original horizontal whitespace.
    for(const c of constraints){
      const fraction=Math.max(0,Math.min(right,c.right)-Math.max(left,c.left))/(right-left)
      if(!fraction)continue
      const available=projectX(c.right,result)-projectX(c.left,result)
      removed=Math.min(removed,(available-c.minWidth)/fraction)
    }
    if(removed<64) continue
    result.push({left,right,removed,hidden:hidden.map(l=>l.name),progress:1})
  }
  return result
}

const svgNS='http://www.w3.org/2000/svg'
type Box={x:number;y:number;w:number;h:number}
type MessageGeometry={node:SVGGraphicsElement;labels:SVGGraphicsElement[];from:string;to:string;box:Box}
type ActorGeometry={node:SVGGraphicsElement;name:string;box:Box}
const center=(b:Box)=>b.x+b.w/2
const box=(n:Element):Box=>{
  const b=(n as SVGGraphicsElement).getBBox()
  return {x:b.x,y:b.y,w:b.width,h:b.height}
}
const overlap=(b:Box,top:number,end:number)=>b.y+b.h>=top&&b.y<=end
type Mutation=(folds:Fold[])=>void

// Build a small mutation plan once, from the original SVG. Unsupported
// constructs fall back to the normal camera rather than risk a wrong diagram.
export class HorizontalProjection {
  readonly lanes:Lane[]
  private readonly changes:Mutation[]=[]
  private readonly restorers:(()=>void)[]=[]
  private readonly notes:Box[]=[]
  private readonly activations:Box[]=[]
  private readonly controlTitles:{box:Box;constraint:SpanConstraint}[]=[]
  private readonly markerLayer:SVGGElement
  private readonly known: Set<Element>
  private valid=true
  private last=''
  constructor(content:SVGGElement, actors:ActorGeometry[], private readonly messages:MessageGeometry[], header:SVGGElement){
    const life=[...content.querySelectorAll<SVGGraphicsElement>('[data-et="life-line"],.actor-line')]
    this.lanes=actors.filter((a,i)=>actors.findIndex(b=>b.name===a.name)===i).map(a=>{
      const line=life.find(l=>(l.getAttribute('data-id')||l.getAttribute('name'))===a.name)
      const x=Number(line?.getAttribute('x1')??center(a.box))
      return {name:a.name,x,left:Math.min(a.box.x,x-4),right:Math.max(a.box.x+a.box.w,x+4)}
    })
    const lane=(name:string)=>this.lanes.find(l=>l.name===name)
    const dx=(name:string,f:Fold[])=>{const l=lane(name);return l?projectX(l.x,f)-l.x:0}
    const fade=(names:string[],f:Fold[])=>1-Math.max(0,...names.map(n=>hiddenProgress(n,f)))
    this.known=new Set()
    const attr=(n:Element,key:string,compute:(f:Fold[])=>string)=>{
      const original=n.getAttribute(key)
      this.restorers.push(()=>original===null?n.removeAttribute(key):n.setAttribute(key,original))
      this.changes.push(f=>f.length?n.setAttribute(key,compute(f)):original===null?n.removeAttribute(key):n.setAttribute(key,original))
    }
    const move=(n:Element,shift:(f:Fold[])=>number,opacity?:(f:Fold[])=>number)=>{
      const original=n.getAttribute('transform')||''
      attr(n,'transform',f=>`translate(${shift(f)},0) ${original}`.trim())
      if(opacity){
        const originalOpacity=Number(n.getAttribute('opacity')??1)
        attr(n,'opacity',f=>String(originalOpacity*opacity(f)))
      }
      this.known.add(n)
    }
    const lineMap=(n:Element,left:(f:Fold[])=>number,right:(f:Fold[])=>number,opacity?:(f:Fold[])=>number)=>{
      const x1=Number(n.getAttribute('x1')),x2=Number(n.getAttribute('x2'))
      attr(n,'x1',f=>String(x1+left(f)));attr(n,'x2',f=>String(x2+right(f)))
      if(opacity){const originalOpacity=Number(n.getAttribute('opacity')??1);attr(n,'opacity',f=>String(originalOpacity*opacity(f)))}
      this.known.add(n)
    }
    for(const a of actors) move(a.node,f=>dx(a.name,f),f=>fade([a.name],f))
    for(const l of life){
      const name=l.getAttribute('data-id')||l.getAttribute('name')||''
      move(l,f=>dx(name,f),f=>fade([name],f))
    }
    for(const m of messages){
      const {node,labels,from,to}=m
      if(!lane(from)||!lane(to)){this.valid=false;continue}
      const opacity=(f:Fold[])=>fade([from,to],f)
      if(node.tagName.toLowerCase()==='line') lineMap(node,f=>dx(from,f),f=>dx(to,f),opacity)
      else if(from===to) move(node,f=>dx(from,f),opacity)
      else {this.valid=false;continue}
      for(const label of labels) move(label,f=>(dx(from,f)+dx(to,f))/2,opacity)
    }
    for(const n of content.querySelectorAll<SVGGraphicsElement>('[data-et="note"]')){
      const b=box(n);this.notes.push(b);move(n,f=>projectX(center(b),f)-center(b))
    }
    for(const n of content.querySelectorAll<SVGGraphicsElement>('[class*="activation"]')){
      if(n.tagName.toLowerCase()!=='rect'){this.valid=false;continue}
      const b=box(n);this.activations.push(b)
      move(n,f=>projectX(center(b),f)-center(b))
    }
    for(const group of content.querySelectorAll<SVGGraphicsElement>('[data-et="control-structure"]')){
      const b=box(group)
      for(const n of [...group.children]){
        const nb=box(n),tag=n.tagName.toLowerCase()
        if(tag==='line'){
          const x1=Number(n.getAttribute('x1')),x2=Number(n.getAttribute('x2'))
          lineMap(n,f=>projectX(x1,f)-x1,f=>projectX(x2,f)-x2)
        }else if(tag==='polygon'||n.classList.contains('labelText')){
          move(n,f=>projectX(b.x,f)-b.x)
        }else if(tag==='text'){
          move(n,f=>(projectX(b.x,f)-b.x+projectX(b.x+b.w,f)-(b.x+b.w))/2)
          this.controlTitles.push({box:nb,constraint:{left:b.x,right:b.x+b.w,minWidth:nb.w+100}})
        }else this.valid=false
      }
      this.known.add(group)
    }
    // Unknown visible geometry (boxes, custom icons, cross-actor paths, etc.)
    // is deliberately not warped; disable folding for such diagrams.
    const check=(n:Element)=>{
      if(this.known.has(n))return
      if(n.tagName.toLowerCase()==='g'){[...n.children].forEach(check);return}
      if(['title','desc'].includes(n.tagName.toLowerCase()))return
      this.valid=false
    }
    ;[...content.children].forEach(check)
    this.markerLayer=document.createElementNS(svgNS,'g')
    this.markerLayer.setAttribute('pointer-events','none')
    this.markerLayer.dataset.brandSequenceFolds=''
    header.append(this.markerLayer)
  }
  plan(top:number,end:number):Fold[]{
    if(!this.valid)return []
    const band=this.messages.filter(m=>overlap(m.box,top,end))
    const active=new Set(band.flatMap(m=>[m.from,m.to]))
    const protectedIntervals:Interval[]=[]
    for(const b of [...this.notes,...this.activations].filter(b=>overlap(b,top,end))){
      protectedIntervals.push({left:b.x-4,right:b.x+b.w+4})
      // Notes and activations can refer to a participant even without a message.
      if(this.notes.includes(b)||this.activations.includes(b)) for(const l of this.lanes) if(l.x>=b.x-4&&l.x<=b.x+b.w+4)active.add(l.name)
    }
    const msgs=band.map(m=>({from:m.from,to:m.to,labelWidth:Math.max(0,...m.labels.map(l=>box(l).w)),span:Math.abs((this.lanes.find(l=>l.name===m.from)?.x??0)-(this.lanes.find(l=>l.name===m.to)?.x??0))}))
    return planFolds(this.lanes,active,msgs,protectedIntervals,this.controlTitles.filter(t=>overlap(t.box,top,end)).map(t=>t.constraint))
  }
  apply(folds:Fold[]){
    const key=JSON.stringify(folds)
    if(key===this.last)return
    this.last=key
    for(const change of this.changes)change(folds)
  }
  markers(folds:Fold[],bottom:number){
    this.markerLayer.replaceChildren()
    for(const f of folds){
      if(f.progress<.01)continue
      const left=projectX(f.left,folds),right=projectX(f.right,folds),x=(left+right)/2
      const y=bottom-20
      const g=document.createElementNS(svgNS,'g')
      g.setAttribute('opacity',String(f.progress))
      const title=document.createElementNS(svgNS,'title');title.textContent=`Скрыто участников: ${f.hidden.length}`;g.append(title)
      const mark=document.createElementNS(svgNS,'path')
      mark.setAttribute('d',`M${x-6} ${y-18} q-6 4 0 8 t0 8 t0 8 M${x+6} ${y-18} q-6 4 0 8 t0 8 t0 8`)
      mark.setAttribute('stroke','#a7a9ab');mark.setAttribute('stroke-width','1.5');mark.setAttribute('fill','none');g.append(mark)
      const text=document.createElementNS(svgNS,'text');text.setAttribute('x',String(x));text.setAttribute('y',String(bottom-3));text.setAttribute('font-size','12');text.setAttribute('text-anchor','middle');text.setAttribute('fill','#64686c');text.textContent=`${f.hidden.length} скрыто`;g.append(text)
      this.markerLayer.append(g)
    }
  }
  dispose(){for(const restore of this.restorers)restore();this.markerLayer.remove()}
}
