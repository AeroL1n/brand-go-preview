/* Keep the platform's existing navigation handlers; supply latest design and SSO UI. */
(() => {
 const base=new URL('.',document.currentScript.src);let user=null,ready=false,pending=null;
 const entries={'首页':'home','样式中心':'style-center','开屏广告':'splash','搜索品专':'brand-zone','商业话题':'topic','惊喜盒子AI延展':'giftbox','AI 小工具':'ai-tools'};
 function paint(button){
  if(!ready||button.dataset.identity===JSON.stringify(user))return;button.dataset.identity=JSON.stringify(user);button.replaceChildren();const name=user?.name||user?.displayName||user?.email||user?.workEmail;
  button.classList.toggle('is-authenticated',!!name);
  if(!name){button.textContent='登录';button.setAttribute('aria-label','登录');return;}
  const avatar=document.createElement('span');avatar.className='brandgo-platform-avatar';avatar.textContent=Array.from(name)[0];const raw=user.avatar||user.avatarUrl||user.avatar_url||user.headImg;try{if(raw){const url=new URL(typeof raw==='string'?raw:raw.url,base);if(['http:','https:'].includes(url.protocol)){const img=document.createElement('img');img.src=url.href;img.alt='';img.onerror=()=>img.remove();avatar.append(img);}}}catch{}
  const text=document.createElement('span');text.className='brandgo-platform-user-name';text.textContent=name;button.append(avatar,text);button.title=user.email||name;button.setAttribute('aria-label','当前用户：'+name);
 }
 async function load(){ if(!ready){ready=true;sync();} }
 function sync(){for(const nav of document.querySelectorAll('.brand-navbar')){
  const logo=nav.querySelector('.brand-wordmark');if(logo&&!logo.querySelector('img')){const img=document.createElement('img');img.src=new URL('brandgo-navigation-assets/brand-go.png',base).href;img.alt='BRAND GO';logo.append(img);}
  for(const link of nav.querySelectorAll('.brand-nav-link')){const key=entries[link.textContent.trim()];if(key&&link.dataset.brandgoTab!==key)link.dataset.brandgoTab=key;}
  let button=nav.querySelector('.brandgo-platform-user');if(!button){button=document.createElement('button');button.type='button';button.className='brandgo-platform-user';button.textContent='登录';button.setAttribute('aria-label','登录');button.onclick=()=>void load();nav.append(button);}paint(button);
 }}
 const observer=new MutationObserver(sync);observer.observe(document.documentElement,{subtree:true,childList:true});sync();void load();window.addEventListener('focus',()=>void load());
})();
