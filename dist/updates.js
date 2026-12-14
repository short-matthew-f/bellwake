// The worker only takes control after the complete release has been verified.
if('serviceWorker' in navigator){
  const workers=navigator.serviceWorker
  const revision=new URL(document.currentScript.src).searchParams.get('v')
  let refreshing=false,checking=false
  function ask(){workers.controller?.postMessage('revision')}
  workers.addEventListener('message',event=>{
    if(event.source!==workers.controller||event.data?.type!=='bellwake-version')return
    if(refreshing||event.data.version===revision)return
    if(mode==='play')pause()
    else save()
    if(saveError)return
    refreshing=true
    location.reload()
  })
  workers.addEventListener('controllerchange',ask)
  const registration=workers.register('./sw.js',{updateViaCache:'none'})
  async function check(){
    if(checking)return
    checking=true
    try{
      const reg=await registration
      ask()
      if(reg.active)await reg.update()
    }catch{/* A cached voyage still works without a connection. */}
    finally{checking=false}
  }
  workers.ready.then(()=>{
    offline=true;ask()
    if($('status'))$('status').textContent='Offline play ready'
  })
  check()
  addEventListener('online',check)
  addEventListener('pageshow',e=>{if(e.persisted)check()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
}
