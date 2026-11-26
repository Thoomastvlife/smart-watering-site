/* UI effects: spotlight / scroll storytelling / parallax / stagger (shimmer is CSS) */
(function(){
"use strict";
var root=document.documentElement;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
if(reduce||!("IntersectionObserver" in window))return;

function init(){
  /* 1. Spotlight: cursor-following glow on cards (mouse only) */
  var SPOT=".links a,.grid>div,.steps li,.callout,.chart,.sim,.compare div";
  document.addEventListener("pointermove",function(e){
    if(e.pointerType!=="mouse")return;
    var c=e.target.closest&&e.target.closest(SPOT);
    if(!c)return;
    var r=c.getBoundingClientRect();
    c.style.setProperty("--mx",(e.clientX-r.left)+"px");
    c.style.setProperty("--my",(e.clientY-r.top)+"px");
  },{passive:true});
  document.addEventListener("pointerout",function(e){
    var c=e.target.closest&&e.target.closest(SPOT);
    if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty("--mx");c.style.removeProperty("--my")}
  },{passive:true});

  /* 2+5. Scroll storytelling reveal with stagger */
  var T="header.top>*,main h2,main>p,.grid>div,.links a,.steps li,.callout,.tbl,.chart,.sim,.shots figure,.dash>*,dl.info,.compare div,.ev,.adv li,.pager,.loop li,.rule span";
  var els=[].slice.call(document.querySelectorAll(T)),seen=new Map();
  els=els.filter(function(el){return !els.some(function(o){return o!==el&&o.contains(el)&&!el.matches(".grid>div,.links a,.steps li,.compare div,.loop li,.rule span,.adv li,.dash>*,.shots figure")})});
  els.forEach(function(el){
    var p=el.parentNode,i=seen.get(p)||0;seen.set(p,i+1);
    el.style.setProperty("--i",Math.min(i,8));
    el.classList.add("rv");
  });
  root.classList.add("js");
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);
      el.classList.add("in");
      var d=1000+(+el.style.getPropertyValue("--i")||0)*90;
      setTimeout(function(){el.classList.remove("rv","in");el.style.removeProperty("--i")},d);
    });
  },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  els.forEach(function(el){io.observe(el)});
  setTimeout(function(){els.forEach(function(el){el.classList.add("in")})},4000);

  /* 3. Parallax + scroll progress */
  var bar=document.createElement("div");bar.className="progress";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  var par=[].slice.call(document.querySelectorAll(".hero-fig,.dash figure,.shots figure")).map(function(el){return{el:el,k:el.classList.contains("hero-fig")?.09:.05}});
  var ticking=false;
  function tick(){
    ticking=false;
    var sy=window.pageYOffset,max=root.scrollHeight-innerHeight;
    root.style.setProperty("--sy",sy);
    bar.style.transform="scaleX("+(max>0?Math.min(sy/max,1):0)+")";
    var m=innerWidth<700?.5:1;
    par.forEach(function(p){
      var r=p.el.getBoundingClientRect();
      if(r.bottom<-200||r.top>innerHeight+200)return;
      var d=(r.top+r.height/2)-innerHeight/2;
      p.el.style.translate="0 "+(-d*p.k*m).toFixed(1)+"px";
    });
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(tick)}}
  addEventListener("scroll",req,{passive:true});addEventListener("resize",req);tick();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
