/*! Martlet Jekyll
 * SPDX-FileCopyrightText: 2026 James P. Howard, II
 * SPDX-License-Identifier: MIT
 *
 * MIT License
 *
 * Copyright (c) 2026 James P. Howard, II
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(()=>{const root=document.documentElement,nav=document.querySelector('.site-header,.site-navbar'),menu=document.querySelector('.menu-button,.navbar-toggler'),links=document.getElementById('site-nav');nav.dataset.navigationReady='true';
/* A fixed header assumes one row. At enlarged text the brand and Menu may
   occupy several rows; let that genuinely taller navigation participate in
   document flow instead of covering the first page heading. Observe its real
   layout rather than guessing a device width or another padding constant. */
const inner=nav.querySelector('.header-inner');
const updateNavigationFlow=()=>{
  const normal=parseFloat(getComputedStyle(inner).minHeight)||0;
  nav.classList.toggle('is-reflowing',inner.getBoundingClientRect().height>normal+2);
};
if(inner&&'ResizeObserver' in window)new ResizeObserver(updateNavigationFlow).observe(inner);
else addEventListener('resize',updateNavigationFlow,{passive:true});
updateNavigationFlow();
const setOpen=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-menu-open',open);links.classList.toggle('is-open',open);links.classList.toggle('show',open)};menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setOpen(false);menu.focus()}});matchMedia('(max-width:68rem), (max-aspect-ratio:4/5)').addEventListener('change',()=>setOpen(false));const scroll=()=>nav.classList.toggle('is-scrolled',scrollY>=Math.min(260,Math.max(160,innerHeight*.25)));addEventListener('scroll',scroll,{passive:true});scroll();nav.classList.add('is-ready');const appearance=document.querySelector('[data-appearance-toggle]');const update=()=>{const dark=root.dataset.appearance==='dark';document.body.dataset.martlet=dark?'dark':'light';appearance.textContent=dark?'Light mode':'Dark mode';appearance.setAttribute('aria-pressed',String(dark))};appearance.addEventListener('click',()=>{root.dataset.appearance=root.dataset.appearance==='dark'?'light':'dark';try{localStorage.setItem('design-appearance',root.dataset.appearance)}catch{}update()});update()})();
document.querySelectorAll('pre').forEach(el=>el.tabIndex=0);
