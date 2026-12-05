/* Vertex Engineering &amp; Design — shared site scripts */
const header=document.getElementById('siteHeader');
const progress=document.getElementById('progress');
const menuToggle=document.getElementById('menuToggle');
const mobileMenu=document.getElementById('mobileMenu');
const year=document.getElementById('year');
if(year)year.textContent=new Date().getFullYear();

/* Dark/white theme switch displayed in the header */
const savedTheme=localStorage.getItem('vertex-theme');
const initialTheme=savedTheme==='white'?'light':'dark';
document.body.dataset.theme=initialTheme;

const headerInner=document.querySelector('.header-inner');
if(headerInner){
  const themeSwitch=document.createElement('button');
  themeSwitch.type='button';
  themeSwitch.className='theme-switch';
  themeSwitch.setAttribute('role','switch');
  themeSwitch.setAttribute('aria-label','Switch to white mode');

  const renderTheme=theme=>{
    const dark=theme==='dark';
    document.body.dataset.theme=theme;
    themeSwitch.setAttribute('aria-checked',String(dark));
    themeSwitch.setAttribute('aria-label',dark?'Switch to white mode':'Switch to dark mode');
    themeSwitch.innerHTML=`<span class="theme-switch-icon" aria-hidden="true">${dark?'☾':'☀'}</span><span class="theme-switch-label">${dark?'Dark':'White'}</span><span class="theme-switch-track"><span></span></span>`;
  };

  renderTheme(initialTheme);
  themeSwitch.addEventListener('click',()=>{
    const nextTheme=document.body.dataset.theme==='dark'?'light':'dark';
    localStorage.setItem('vertex-theme',nextTheme==='light'?'white':'dark');
    renderTheme(nextTheme);
  });
  const headerCta=headerInner.querySelector('.header-cta');
  if(headerCta)headerInner.insertBefore(themeSwitch,headerCta);
  else headerInner.appendChild(themeSwitch);
}

window.addEventListener('scroll',()=>{
  if(header)header.classList.toggle('scrolled',window.scrollY>20);
  if(progress){const h=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(h?window.scrollY/h*100:0)+'%';}
},{passive:true});

menuToggle?.addEventListener('click',()=>{const open=mobileMenu.classList.toggle('open');menuToggle.setAttribute('aria-expanded',open);document.body.classList.toggle('menu-open',open);});
mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobileMenu.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');}));

/* Mark the current page in navigation */
const here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
document.querySelectorAll('.desktop-nav a,.mobile-menu a').forEach(a=>{
  const href=(a.getAttribute('href')||'').split('#')[0].toLowerCase();
  if(href===here||(here===''&&href==='index.html'))a.setAttribute('aria-current','page');
});

/* Reveal-on-scroll */
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

/* Homepage hero visual carousel */
const heroCarousel=document.querySelector('[data-hero-carousel]');
if(heroCarousel){
  const slides=[...heroCarousel.querySelectorAll('[data-hero-slide]')];
  const caption=heroCarousel.closest('.hero-visual')?.querySelector('[data-hero-caption]');
  const title=caption?.querySelector('[data-hero-title]');
  const subtitle=caption?.querySelector('[data-hero-subtitle]');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex=Math.max(0,slides.findIndex(slide=>slide.classList.contains('is-active')));
  let autoplayTimer=null;
  let leavingTimer=null;
  let captionTimer=null;
  let carouselInView=false;
  let pointerIsOver=false;
  let focusIsWithin=false;
  let touchIsActive=false;
  let touchStart=null;

  const stopAutoplay=()=>{
    if(autoplayTimer){window.clearTimeout(autoplayTimer);autoplayTimer=null;}
  };
  const syncAutoplay=()=>{
    stopAutoplay();
    if(slides.length>1&&carouselInView&&!pointerIsOver&&!focusIsWithin&&!touchIsActive&&!document.hidden&&!reducedMotion.matches){
      autoplayTimer=window.setTimeout(()=>{
        showSlide((activeIndex+1)%slides.length);
        syncAutoplay();
      },2000);
    }
  };
  const showSlide=nextIndex=>{
    if(nextIndex===activeIndex)return;
    const previous=slides[activeIndex];
    const next=slides[nextIndex];
    previous.classList.remove('is-active');
    previous.classList.add('is-leaving');
    previous.setAttribute('aria-hidden','true');
    next.classList.add('is-active');
    next.setAttribute('aria-hidden','false');
    activeIndex=nextIndex;

    if(title&&subtitle&&caption){
      title.textContent=next.dataset.title||'';
      subtitle.textContent=next.dataset.subtitle||'';
      caption.classList.remove('is-changing');
      void caption.offsetWidth;
      caption.classList.add('is-changing');
      if(captionTimer)window.clearTimeout(captionTimer);
      captionTimer=window.setTimeout(()=>caption.classList.remove('is-changing'),450);
    }
    if(leavingTimer)window.clearTimeout(leavingTimer);
    leavingTimer=window.setTimeout(()=>previous.classList.remove('is-leaving'),900);
  };
  const moveBy=direction=>{
    showSlide((activeIndex+direction+slides.length)%slides.length);
    syncAutoplay();
  };

  heroCarousel.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='touch'){pointerIsOver=true;syncAutoplay();}
  });
  heroCarousel.addEventListener('pointerleave',event=>{
    if(event.pointerType!=='touch'){pointerIsOver=false;syncAutoplay();}
  });
  heroCarousel.addEventListener('focusin',()=>{focusIsWithin=true;syncAutoplay();});
  heroCarousel.addEventListener('focusout',event=>{
    if(!heroCarousel.contains(event.relatedTarget)){focusIsWithin=false;syncAutoplay();}
  });
  heroCarousel.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();moveBy(-1);}
    if(event.key==='ArrowRight'){event.preventDefault();moveBy(1);}
  });
  heroCarousel.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch')return;
    touchIsActive=true;
    touchStart={id:event.pointerId,x:event.clientX,y:event.clientY};
    syncAutoplay();
  });
  heroCarousel.addEventListener('pointerup',event=>{
    if(!touchStart||touchStart.id!==event.pointerId)return;
    const deltaX=event.clientX-touchStart.x;
    const deltaY=event.clientY-touchStart.y;
    touchStart=null;
    touchIsActive=false;
    if(Math.abs(deltaX)>45&&Math.abs(deltaX)>Math.abs(deltaY))moveBy(deltaX<0?1:-1);
    else syncAutoplay();
  });
  heroCarousel.addEventListener('pointercancel',()=>{
    touchStart=null;
    touchIsActive=false;
    syncAutoplay();
  });
  document.addEventListener('visibilitychange',syncAutoplay);
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',syncAutoplay);
  else reducedMotion.addListener(syncAutoplay);
  const carouselObserver=new IntersectionObserver(entries=>{
    carouselInView=entries[0].isIntersecting;
    syncAutoplay();
  },{threshold:.2});
  carouselObserver.observe(heroCarousel);
  window.addEventListener('pagehide',()=>{
    stopAutoplay();
    if(leavingTimer)window.clearTimeout(leavingTimer);
    if(captionTimer)window.clearTimeout(captionTimer);
    carouselObserver.disconnect();
  },{once:true});
}

/* Homepage services carousel */
const servicesCarousel=document.querySelector('[data-services-carousel]');
if(servicesCarousel){
  const viewport=servicesCarousel.querySelector('[data-carousel-viewport]');
  const track=servicesCarousel.querySelector('[data-carousel-track]');
  const cards=[...track.querySelectorAll('.service-card')];
  const dots=[...servicesCarousel.querySelectorAll('[data-carousel-dot]')];
  const current=servicesCarousel.querySelector('[data-carousel-current]');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const cloneCount=3;
  let index=cloneCount;
  let timer=null;
  let carouselInView=false;
  let pointerIsOver=false;
  let focusIsWithin=false;
  let touchIsActive=false;
  let touchStartX=null;
  let ignoreClickUntil=0;

  const prependClones=document.createDocumentFragment();
  cards.slice(-cloneCount).forEach(card=>{
    const clone=card.cloneNode(true);
    clone.removeAttribute('data-carousel-index');
    clone.dataset.carouselClone='true';
    clone.setAttribute('aria-hidden','true');
    clone.inert=true;
    prependClones.appendChild(clone);
  });
  track.prepend(prependClones);
  cards.slice(0,cloneCount).forEach(card=>{
    const clone=card.cloneNode(true);
    clone.removeAttribute('data-carousel-index');
    clone.dataset.carouselClone='true';
    clone.setAttribute('aria-hidden','true');
    clone.inert=true;
    track.appendChild(clone);
  });

  const setTransition=enabled=>{track.style.transition=enabled?'':'none';};
  const updateCarousel=()=>{
    const visibleCards=window.matchMedia('(max-width: 640px)').matches?1:window.matchMedia('(max-width: 980px)').matches?2:3;
    const firstCard=track.children[0];
    const gap=parseFloat(getComputedStyle(track).columnGap)||0;
    const offset=(firstCard.getBoundingClientRect().width+gap)*index;
    track.style.transform=`translate3d(${-offset}px,0,0)`;
    const logicalIndex=((index-cloneCount)%cards.length+cards.length)%cards.length;
    cards.forEach((card,cardIndex)=>{
      const cardPosition=cloneCount+cardIndex;
      const visible=cardPosition>=index&&cardPosition<index+visibleCards;
      card.setAttribute('aria-hidden',String(!visible));
      card.inert=!visible;
    });
    const activeIndex=logicalIndex;
    current.textContent=String(activeIndex+1).padStart(2,'0');
    dots.forEach((dot,dotIndex)=>dot.setAttribute('aria-pressed',String(dotIndex===activeIndex)));
  };
  const stopAutoplay=()=>{
    if(timer){window.clearInterval(timer);timer=null;}
  };
  const syncAutoplay=()=>{
    stopAutoplay();
    if(carouselInView&&!pointerIsOver&&!focusIsWithin&&!touchIsActive&&!document.hidden&&!reducedMotion.matches){
      timer=window.setInterval(()=>{index+=1;updateCarousel();},3600);
    }
  };
  const normalizeLoopPosition=()=>{
    if(index<cloneCount||index>=cloneCount+cards.length){
      index=cloneCount+((index-cloneCount)%cards.length+cards.length)%cards.length;
      setTransition(false);
      updateCarousel();
      track.offsetHeight;
      setTransition(true);
    }
  };
  const moveBy=(direction)=>{
    index+=direction;
    updateCarousel();
    if(reducedMotion.matches)normalizeLoopPosition();
    syncAutoplay();
  };
  const goTo=(nextIndex)=>{
    index=cloneCount+(nextIndex+cards.length)%cards.length;
    updateCarousel();
    syncAutoplay();
  };

  servicesCarousel.querySelector('[data-carousel-prev]').addEventListener('click',()=>moveBy(-1));
  servicesCarousel.querySelector('[data-carousel-next]').addEventListener('click',()=>moveBy(1));
  dots.forEach(dot=>dot.addEventListener('click',()=>goTo(Number(dot.dataset.carouselDot))));
  servicesCarousel.addEventListener('keydown',event=>{
    if(event.target!==servicesCarousel)return;
    if(event.key==='ArrowLeft'){event.preventDefault();moveBy(-1);}
    if(event.key==='ArrowRight'){event.preventDefault();moveBy(1);}
  });
  servicesCarousel.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='touch'){pointerIsOver=true;syncAutoplay();}
  });
  servicesCarousel.addEventListener('pointerleave',event=>{
    if(event.pointerType!=='touch'){pointerIsOver=false;syncAutoplay();}
  });
  servicesCarousel.addEventListener('focusin',()=>{focusIsWithin=true;syncAutoplay();});
  servicesCarousel.addEventListener('focusout',event=>{
    if(!servicesCarousel.contains(event.relatedTarget)){focusIsWithin=false;syncAutoplay();}
  });
  viewport.addEventListener('touchstart',event=>{
    touchIsActive=true;
    if(event.touches.length===1)touchStartX=event.touches[0].clientX;
    syncAutoplay();
  },{passive:true});
  viewport.addEventListener('touchend',event=>{
    touchIsActive=false;
    if(touchStartX===null){syncAutoplay();return;}
    const distance=event.changedTouches[0].clientX-touchStartX;
    touchStartX=null;
    if(Math.abs(distance)>45){
      ignoreClickUntil=Date.now()+350;
      moveBy(distance<0?1:-1);
    }else syncAutoplay();
  },{passive:true});
  viewport.addEventListener('touchcancel',()=>{touchIsActive=false;touchStartX=null;syncAutoplay();},{passive:true});
  viewport.addEventListener('click',event=>{
    if(Date.now()<ignoreClickUntil&&event.target.closest('a')){
      event.preventDefault();
      event.stopPropagation();
    }
  },true);
  window.addEventListener('resize',updateCarousel,{passive:true});
  document.addEventListener('visibilitychange',syncAutoplay);
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',syncAutoplay);
  else reducedMotion.addListener(syncAutoplay);
  const carouselObserver=new IntersectionObserver(entries=>{
    carouselInView=entries[0].isIntersecting;
    syncAutoplay();
  },{threshold:.2});
  carouselObserver.observe(servicesCarousel);
  track.addEventListener('transitionend',event=>{
    if(event.target===track)normalizeLoopPosition();
  });
  updateCarousel();
}

/* Portfolio filters */
const filters=document.querySelectorAll('.portfolio-section .filter');
const cards=document.querySelectorAll('.portfolio-section .project-card');
filters.forEach(btn=>btn.addEventListener('click',()=>{
  filters.forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn));});
  const filter=btn.dataset.filter;
  cards.forEach(card=>{const categories=(card.dataset.categories||'').split(/\s+/);card.hidden=filter!=='all'&&!categories.includes(filter);});
}));

/* Subtle pointer depth on the hero drawing (fine pointers only, respects reduced motion) */
const visual=document.querySelector('.hero-visual');
if(visual&&window.matchMedia('(pointer:fine)').matches&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const win=visual.querySelector('.drawing-window');
  visual.addEventListener('pointermove',e=>{const r=visual.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;if(win)win.style.transform=`perspective(1000px) rotateY(${x*-6}deg) rotateX(${y*3}deg) translateY(-2px)`;});
  visual.addEventListener('pointerleave',()=>{if(win)win.style.transform='perspective(1000px) rotateY(-4deg)';});
}

/* Quote form validation — validates client-side, then allows the native Netlify submission */
const ALLOWED_EXT=['pdf','jpg','jpeg','png','dwg','zip','doc','docx'];
const MAX_FILE_MB=10;
const NAME_ERROR_MESSAGE='Enter a name that includes letters.';
const LOCATION_ERROR_MESSAGE='Enter a location with letters or numbers.';
const PHONE_ERROR_MESSAGE='Enter a valid phone number with 7 to 15 digits.';
const SERVICE_ERROR_MESSAGE='Select at least one required service.';
document.querySelectorAll('form.js-quote-form').forEach(form=>{
  const status=form.querySelector('.form-status');
  const fileInput=form.querySelector('input[type=file]');
  const nameInput=form.querySelector('input[name=name]');
  const phoneInput=form.querySelector('input[name=phone]');
  const locationInput=form.querySelector('input[name=location]');
  const serviceGroup=form.querySelector('[data-service-group]');
  const serviceInputs=[...(serviceGroup?.querySelectorAll('input[name=services]')||[])];
  const checkFiles=()=>{
    if(!fileInput||!fileInput.files.length)return true;
    for(const f of fileInput.files){
      const ext=(f.name.split('.').pop()||'').toLowerCase();
      if(!ALLOWED_EXT.includes(ext)){if(status){status.textContent=`"${f.name}": unsupported file type. Allowed: ${ALLOWED_EXT.join(', ')}.`;status.classList.add('error');}return false;}
      if(f.size>MAX_FILE_MB*1024*1024){if(status){status.textContent=`"${f.name}" exceeds the ${MAX_FILE_MB}MB limit.`;status.classList.add('error');}return false;}
    }
    if(status){status.textContent='';status.classList.remove('error');}
    return true;
  };
  fileInput?.addEventListener('change',()=>{
    const label=form.querySelector('.file-name');
    if(label)label.textContent=fileInput.files.length?[...fileInput.files].map(f=>f.name).join(', '):'';
    checkFiles();
  });
  phoneInput?.addEventListener('input',()=>{
    phoneInput.setCustomValidity('');
    const digits=(phoneInput.value.match(/\d/g)||[]).length;
    if(digits>=7&&digits<=15&&status?.textContent===PHONE_ERROR_MESSAGE){status.textContent='';status.classList.remove('error');}
  });
  serviceInputs.forEach(input=>input.addEventListener('change',()=>{
    const selected=serviceInputs.some(option=>option.checked);
    if(selected){
      serviceGroup.classList.remove('field-error');
      serviceGroup.removeAttribute('aria-invalid');
      if(status?.textContent===SERVICE_ERROR_MESSAGE){status.textContent='';status.classList.remove('error');}
    }
  }));
  form.addEventListener('invalid',e=>e.target.classList.add('field-error'),true);
  form.addEventListener('submit',e=>{
    const hp=form.querySelector('input[name=bot-field]');
    if(hp&&hp.value){e.preventDefault();return;}
    let ok=true;
    let firstInvalid=null;
    let validationMessage='';
    if(status){status.textContent='';status.classList.remove('error');}
    form.querySelectorAll('[required]').forEach(f=>{
      const value=String(f.value||'').trim();
      const minLength=Number(f.getAttribute('minlength'))||0;
      const bad=!value||value.length<minLength;
      f.classList.toggle('field-error',bad);
      if(bad){ok=false;if(!firstInvalid)firstInvalid=f;}
    });
    if(nameInput&&!/\p{L}/u.test(nameInput.value)){
      nameInput.classList.add('field-error');
      ok=false;
      if(!firstInvalid)firstInvalid=nameInput;
      if(!validationMessage)validationMessage=NAME_ERROR_MESSAGE;
    }
    if(locationInput&&!/[\p{L}\p{N}]/u.test(locationInput.value)){
      locationInput.classList.add('field-error');
      ok=false;
      if(!firstInvalid)firstInvalid=locationInput;
      if(!validationMessage)validationMessage=LOCATION_ERROR_MESSAGE;
    }
    if(phoneInput){
      const digits=(phoneInput.value.match(/\d/g)||[]).length;
      const bad=digits<7||digits>15;
      phoneInput.setCustomValidity(bad?PHONE_ERROR_MESSAGE:'');
      phoneInput.classList.toggle('field-error',bad);
      if(bad){ok=false;if(!firstInvalid)firstInvalid=phoneInput;validationMessage=PHONE_ERROR_MESSAGE;}
    }
    if(serviceGroup&&!serviceInputs.some(input=>input.checked)){
      serviceGroup.classList.add('field-error');
      serviceGroup.setAttribute('aria-invalid','true');
      ok=false;
      if(!firstInvalid)firstInvalid=serviceInputs[0];
      if(!validationMessage)validationMessage=SERVICE_ERROR_MESSAGE;
    }
    if(!checkFiles())ok=false;
    if(!ok){
      e.preventDefault();
      if(status&&!status.textContent)status.textContent=validationMessage||'Please complete the highlighted fields.';
      status?.classList.add('error');
      firstInvalid?.focus();
    }
  });
  form.addEventListener('input',e=>{
    const field=e.target;
    const value=String(field.value||'').trim();
    const minLength=Number(field.getAttribute('minlength'))||1;
    if(field.classList?.contains('field-error')&&field.validity.valid&&value.length>=minLength)field.classList.remove('field-error');
    if(field===nameInput&&/\p{L}/u.test(value)&&status?.textContent===NAME_ERROR_MESSAGE){status.textContent='';status.classList.remove('error');}
    if(field===locationInput&&/[\p{L}\p{N}]/u.test(value)&&status?.textContent===LOCATION_ERROR_MESSAGE){status.textContent='';status.classList.remove('error');}
  });
});
