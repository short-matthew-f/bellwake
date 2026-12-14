// Installed at the root of the game, including under a GitHub Pages subpath.
const root=self.registration.scope
const prefix='bellwake-'+new URL(root).pathname+'-'
const cacheName=prefix+version
// The original host redirects index.html to the directory. A navigation
// cannot use a cached redirect, so always cache the canonical directory URL.
const asset=file=>new URL(file==='index.html'?'./':file,root).href+'?v='+version
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  const paths=Object.keys(files)
  const requests=paths.map(file=>new Request(asset(file),{cache:'reload'}))
  // Use one atomic cache operation. WebKit can drop concurrent cache.put writes.
  await cache.addAll(requests)
  for(let i=0;i<paths.length;i++){
    const response=await cache.match(requests[i])
    const digest=response&&await crypto.subtle.digest('SHA-256',await response.arrayBuffer())
    if(!digest||btoa(String.fromCharCode(...new Uint8Array(digest)))!==files[paths[i]]){
      await caches.delete(cacheName)
      throw Error('Unfinished update at '+paths[i])
    }
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=await caches.keys()
  const legacy=old.includes('bellwake-v3')&&new URL(root).hostname==='bellwake.archeosans.chatgpt.site'
  await clients.claim()
  // Release 3 predates the update listener. Its pagehide handler saves the voyage.
  if(legacy)for(const tab of await clients.matchAll({type:'window'})){
    if(tab.url.startsWith(root))await tab.navigate(tab.url).catch(()=>{})
  }
  await Promise.all(old.filter(k=>(k.startsWith(prefix)&&k!==cacheName)||(legacy&&k==='bellwake-v3')).map(k=>caches.delete(k)))
})()))
self.addEventListener('message',event=>{
  if(event.data==='revision')event.source?.postMessage({type:'bellwake-version',version})
})
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(root))return
  const file=req.url.slice(root.length).split('?')[0]||'index.html'
  if(!Object.hasOwn(files,file))return
  event.respondWith(caches.open(cacheName).then(async cache=>
    await cache.match(asset(file))||fetch(req)))
})
