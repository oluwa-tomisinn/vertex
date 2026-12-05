/* Vertex Engineering &amp; Design — interactive plan viewer (PDF.js based)
   Renders drawing-set PDFs page-by-page with swipe, zoom and fit controls. */
const PDFJS_CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
let _pdfReady=null;
function ensurePdfJs(){
  if(!_pdfReady)_pdfReady=(async()=>{
    if(!window.pdfjsLib)await new Promise((res,rej)=>{const s=document.createElement('script');s.src=PDFJS_CDN+'/pdf.min.js';s.onload=res;s.onerror=()=>rej(new Error('pdf.js load failed'));document.head.appendChild(s);});
    window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_CDN+'/pdf.worker.min.js';
  })();
  return _pdfReady;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

class PlanViewer{
  constructor(root,opts){
    opts=opts||{};
    this.root=root;this.file=opts.file||null;this.downloadable=!!opts.downloadable;
    this.page=1;this.count=0;this.zoom=1;this.fit='page';this.pdf=null;this.rendering=false;this._t=null;
    root.classList.add('plan-viewer');
    root.innerHTML=
      '<div class="viewer-toolbar">'+
        '<span class="viewer-title">'+escapeHtml(opts.title||'Drawing set')+'</span>'+
        '<div class="viewer-controls">'+
          '<div class="viewer-group"><button type="button" data-v="prev" aria-label="Previous sheet">&#8249;</button><input class="viewer-page" inputmode="numeric" aria-label="Sheet number" size="3"><span class="viewer-count"></span><button type="button" data-v="next" aria-label="Next sheet">&#8250;</button></div>'+
          '<div class="viewer-group"><button type="button" data-v="zoomout" aria-label="Zoom out">&#8722;</button><span class="viewer-zoom">100%</span><button type="button" data-v="zoomin" aria-label="Zoom in">+</button><button type="button" data-v="fit" class="viewer-fit">Fit page</button></div>'+
          (this.downloadable?'<a class="viewer-dl" href="#" download>Download</a>':'')+
        '</div>'+
      '</div>'+
      '<div class="viewer-stage" tabindex="0">'+
        '<canvas class="viewer-canvas" aria-label="Drawing sheet preview"></canvas>'+
        '<div class="viewer-watermark" aria-hidden="true"><span>VERTEX ENGINEERING &amp; DESIGN &#183; PREVIEW ONLY &#183; NOT FOR CONSTRUCTION</span><span>VERTEX ENGINEERING &amp; DESIGN &#183; PREVIEW ONLY &#183; NOT FOR CONSTRUCTION</span><span>VERTEX ENGINEERING &amp; DESIGN &#183; PREVIEW ONLY &#183; NOT FOR CONSTRUCTION</span></div>'+
        '<div class="viewer-state"><div class="viewer-spinner" aria-hidden="true"></div><p class="viewer-msg">Loading drawing set&#8230;</p></div>'+
      '</div>'+
      '<p class="viewer-hint">Swipe or use &#8592; &#8594; keys to move between sheets &#183; zoom to inspect details</p>';
    this.stage=root.querySelector('.viewer-stage');
    this.canvas=root.querySelector('.viewer-canvas');
    this.msgEl=root.querySelector('.viewer-msg');
    this.spinEl=root.querySelector('.viewer-spinner');
    root.querySelector('.viewer-toolbar').addEventListener('click',e=>{
      const b=e.target.closest('[data-v]');if(!b)return;
      const v=b.dataset.v;
      if(v==='prev')this.prev();else if(v==='next')this.next();
      else if(v==='zoomin')this.setZoom(this.zoom*1.25);
      else if(v==='zoomout')this.setZoom(this.zoom/1.25);
      else if(v==='fit')this.setFit(this.fit==='page'?'width':'page');
    });
    const pageInput=root.querySelector('.viewer-page');
    pageInput.addEventListener('change',()=>{const n=parseInt(pageInput.value,10);if(!isNaN(n))this.go(n);else pageInput.value=this.page;});
    pageInput.addEventListener('keydown',e=>{if(e.key==='Enter')pageInput.blur();});
    this.stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();this.next();}if(e.key==='ArrowLeft'){e.preventDefault();this.prev();}});
    let tx=0,ty=0;
    this.stage.addEventListener('touchstart',e=>{tx=e.changedTouches[0].clientX;ty=e.changedTouches[0].clientY;},{passive:true});
    this.stage.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){dx<0?this.next():this.prev();}
    },{passive:true});
    window.addEventListener('resize',()=>{clearTimeout(this._t);this._t=setTimeout(()=>{if(this.pdf)this.render();},180);});
    if(this.file)this.load(this.file);
    else this.setState('empty','No drawing set is linked here yet. Contact us to request a sample set.');
  }
  setState(kind,text){
    this.stage.dataset.state=kind;
    if(text)this.msgEl.textContent=text;
    this.spinEl.style.display=kind==='loading'?'':'none';
    this.msgEl.style.display=(kind==='empty'||kind==='error'||kind==='loading')?'':'none';
  }
  async load(file){
    this.file=file;this.page=1;this.zoom=1;this.fit='page';
    this.root.querySelector('.viewer-fit').textContent='Fit page';
    this.setState('loading','Loading drawing set…');
    try{
      await ensurePdfJs();
      this.pdf=await window.pdfjsLib.getDocument({
        url:file,
        disableAutoFetch:true,
        disableStream:true
      }).promise;
      this.count=this.pdf.numPages;
      const dl=this.root.querySelector('.viewer-dl');
      if(dl)dl.href=file;
      await this.render();
    }catch(err){
      this.pdf=null;this.count=0;
      this.setState('empty','This drawing set will be available here soon. Contact us to request a sample set.');
      this.updateUI();
    }
  }
  async render(){
    if(!this.pdf||this.rendering)return;
    this.rendering=true;
    try{
      const pg=await this.pdf.getPage(this.page);
      const base=pg.getViewport({scale:1});
      const pad=32;
      const fitScale=this.fit==='width'?(this.stage.clientWidth-pad)/base.width:(this.stage.clientHeight-pad)/base.height;
      const scale=Math.max(.15,fitScale*this.zoom);
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const vp=pg.getViewport({scale:scale*dpr});
      this.canvas.width=Math.floor(vp.width);
      this.canvas.height=Math.floor(vp.height);
      this.canvas.style.width=(vp.width/dpr)+'px';
      this.canvas.style.height=(vp.height/dpr)+'px';
      await pg.render({canvasContext:this.canvas.getContext('2d'),viewport:vp}).promise;
      this.setState('ready');
      this.updateUI();
    }catch(err){
      this.setState('error','This sheet could not be rendered.');
    }
    this.rendering=false;
  }
  updateUI(){
    const input=this.root.querySelector('.viewer-page');
    input.value=this.pdf?this.page:'-';
    this.root.querySelector('.viewer-count').textContent=this.pdf?'/ '+this.count:'';
    this.root.querySelector('.viewer-zoom').textContent=Math.round(this.zoom*100)+'%';
    input.disabled=!this.pdf;
  }
  go(n){if(!this.pdf)return;this.page=Math.min(Math.max(1,n),this.count);this.render();}
  next(){this.go(this.page+1);}
  prev(){this.go(this.page-1);}
  setZoom(z){this.zoom=Math.min(4,Math.max(.4,z));this.root.querySelector('.viewer-zoom').textContent=Math.round(this.zoom*100)+'%';this.render();}
  setFit(mode){this.fit=mode;this.zoom=1;this.root.querySelector('.viewer-fit').textContent=mode==='page'?'Fit page':'Fit width';this.render();}
}
/* Fullscreen modal viewer — openPlanModal(file, title, downloadable) */
let _modal=null,_modalViewer=null;
function _getModal(){
  if(_modal)return _modal;
  _modal=document.createElement('div');
  _modal.className='viewer-modal';
  _modal.setAttribute('role','dialog');
  _modal.setAttribute('aria-modal','true');
  _modal.hidden=true;
  _modal.innerHTML='<div class="viewer-modal-panel"><div class="viewer-modal-head"><span class="viewer-modal-title">Drawing set</span><button type="button" class="viewer-modal-close" aria-label="Close viewer">&#10005;</button></div><div class="viewer-modal-body"></div></div>';
  document.body.appendChild(_modal);
  _modal.querySelector('.viewer-modal-close').addEventListener('click',closePlanModal);
  _modal.addEventListener('click',e=>{if(e.target===_modal)closePlanModal();});
  document.addEventListener('keydown',e=>{
    if(!_modal||_modal.hidden)return;
    if(e.key==='Escape')closePlanModal();
    else if(e.key==='ArrowRight'&&_modalViewer)_modalViewer.next();
    else if(e.key==='ArrowLeft'&&_modalViewer)_modalViewer.prev();
  });
  return _modal;
}
function openPlanModal(file,title,downloadable){
  const m=_getModal();
  m.hidden=false;
  document.body.classList.add('menu-open');
  m.querySelector('.viewer-modal-title').textContent=title||'Drawing set';
  if(!_modalViewer)_modalViewer=new PlanViewer(m.querySelector('.viewer-modal-body'),{title:''});
  _modalViewer.load(file);
}
function closePlanModal(){
  if(!_modal||_modal.hidden)return;
  _modal.hidden=true;
  document.body.classList.remove('menu-open');
}
window.openPlanModal=openPlanModal;
window.closePlanModal=closePlanModal;

/* Auto-wire triggers: <button data-plan-file="assets/plans/x.pdf" data-plan-title="..."> */
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-plan-file]').forEach(el=>{
    el.addEventListener('click',()=>openPlanModal(el.dataset.planFile,el.dataset.planTitle,el.dataset.planDownload==='true'));
  });

  /* Plan Review page — set list + embedded viewer */
  const embed=document.getElementById('planEmbed');
  if(!embed||typeof PLAN_SETS==='undefined'||!PLAN_SETS.length)return;
  const list=document.getElementById('planSetList');
  const viewer=new PlanViewer(embed,{title:PLAN_SETS[0].title});
  const select=i=>{
    const set=PLAN_SETS[i];
    viewer.root.querySelector('.viewer-title').textContent=set.title;
    viewer.root.querySelector('.viewer-hint').textContent=set.subtitle+' · swipe or use ← → to change sheets';
    viewer.load(set.file);
    list?.querySelectorAll('.plan-set-item').forEach((b,j)=>b.classList.toggle('active',j===i));
  };
  if(list){
    list.innerHTML=PLAN_SETS.map((s,i)=>'<button type="button" class="plan-set-item" data-i="'+i+'"><strong>'+escapeHtml(s.title)+'</strong><small>'+escapeHtml(s.subtitle)+'</small></button>').join('');
    list.querySelectorAll('.plan-set-item').forEach(b=>b.addEventListener('click',()=>select(+b.dataset.i)));
  }
  select(0);
});
