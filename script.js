const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('hoadang-theme');
if (savedTheme) root.dataset.theme = savedTheme;

function syncThemeButton(){
  const dark = root.dataset.theme === 'dark';
  themeToggle.innerHTML = `<i class="fa-solid fa-${dark ? 'sun' : 'moon'}"></i> ${dark ? 'Giao diện sáng' : 'Giao diện tối'}`;
}
syncThemeButton();
themeToggle.addEventListener('click',()=>{
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('hoadang-theme',root.dataset.theme);
  syncThemeButton();
});

document.getElementById('year').textContent = new Date().getFullYear();

const mobileBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.getElementById('sidebar');
mobileBtn.addEventListener('click',()=>sidebar.classList.toggle('open'));
document.addEventListener('click',e=>{
  if(innerWidth<=900 && sidebar.classList.contains('open') && !sidebar.contains(e.target) && !mobileBtn.contains(e.target)) sidebar.classList.remove('open');
});

const revealObserver = new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}
}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

const navLinks = [...document.querySelectorAll('.nav-links a')];
const sections = navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
const sectionObserver = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${entry.target.id}`));
    }
  });
},{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>sectionObserver.observe(s));

window.addEventListener('scroll',()=>{
  const h=document.documentElement.scrollHeight-innerHeight;
  document.getElementById('page-progress').style.width=`${h ? scrollY/h*100 : 0}%`;
},{passive:true});

const filterBtns=[...document.querySelectorAll('.filter-btn')];
const portfolioItems=[...document.querySelectorAll('.portfolio-item')];
filterBtns.forEach(btn=>btn.addEventListener('click',()=>{
  filterBtns.forEach(b=>b.classList.remove('active'));btn.classList.add('active');
  const filter=btn.dataset.filter;
  portfolioItems.forEach(item=>item.classList.toggle('hidden',filter!=='all' && item.dataset.category!==filter));
}));

const galleryImages=[...document.querySelectorAll('.gallery-trigger')];
const lightbox=document.getElementById('lightbox');
const lightboxImg=document.getElementById('lightbox-img');
const lightboxCount=document.getElementById('lightbox-count');
const lightboxCaption=document.getElementById('lightbox-caption');
const thumbs=document.getElementById('lightbox-thumbs');
let currentIndex=0;

galleryImages.forEach((trigger,index)=>{
  const img=trigger.tagName==='IMG'?trigger:trigger.querySelector('img');
  const thumb=document.createElement('img');thumb.src=img.src;thumb.alt=`Thumbnail ${index+1}`;
  thumb.addEventListener('click',()=>updateLightbox(index));thumbs.appendChild(thumb);
  trigger.addEventListener('click',()=>openLightbox(index));
});
const thumbItems=[...thumbs.querySelectorAll('img')];
function updateLightbox(index){
  currentIndex=(index+galleryImages.length)%galleryImages.length;
  const trigger=galleryImages[currentIndex];
  const img=trigger.tagName==='IMG'?trigger:trigger.querySelector('img');
  lightboxImg.src=img.src;lightboxImg.alt=img.alt;
  lightboxCount.textContent=`${String(currentIndex+1).padStart(2,'0')} / ${String(galleryImages.length).padStart(2,'0')}`;
  lightboxCaption.textContent=img.alt || 'Portfolio';
  thumbItems.forEach((t,i)=>t.classList.toggle('active',i===currentIndex));
  thumbItems[currentIndex].scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
}
function openLightbox(index){updateLightbox(index);lightbox.classList.add('show');lightbox.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function closeLightbox(){lightbox.classList.remove('show');lightbox.setAttribute('aria-hidden','true');document.body.style.overflow=''}
document.getElementById('lightbox-close').addEventListener('click',closeLightbox);
document.getElementById('lightbox-prev').addEventListener('click',()=>updateLightbox(currentIndex-1));
document.getElementById('lightbox-next').addEventListener('click',()=>updateLightbox(currentIndex+1));
lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});

let touchX=0;
lightbox.addEventListener('touchstart',e=>touchX=e.changedTouches[0].clientX,{passive:true});
lightbox.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)updateLightbox(currentIndex+(dx<0?1:-1))},{passive:true});

const reelModal=document.getElementById('reel-modal');
const reelButtons=[document.getElementById('showreel-btn'),document.getElementById('showreel-secondary')];
const reelSlides=[...document.querySelectorAll('.reel-slideshow img')];
let reelTimer=null,reelIndex=0;
function openReel(){reelModal.classList.add('show');reelModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';reelTimer=setInterval(()=>{reelSlides[reelIndex].classList.remove('active');reelIndex=(reelIndex+1)%reelSlides.length;reelSlides[reelIndex].classList.add('active')},1700)}
function closeReel(){reelModal.classList.remove('show');reelModal.setAttribute('aria-hidden','true');document.body.style.overflow='';clearInterval(reelTimer);reelTimer=null}
reelButtons.forEach(b=>b.addEventListener('click',openReel));
document.getElementById('reel-close').addEventListener('click',closeReel);
reelModal.addEventListener('click',e=>{if(e.target===reelModal)closeReel()});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(lightbox.classList.contains('show'))closeLightbox();if(reelModal.classList.contains('show'))closeReel()}
  if(lightbox.classList.contains('show') && e.key==='ArrowRight')updateLightbox(currentIndex+1);
  if(lightbox.classList.contains('show') && e.key==='ArrowLeft')updateLightbox(currentIndex-1);
});
