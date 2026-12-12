;(async()=>{
  if(location.protocol==='file:')return
  const status=document.getElementById('status')
  status.textContent='准备离线资源 · Caching'
  try{
    if(!navigator.serviceWorker)throw Error('Service workers unavailable')
    await navigator.serviceWorker.register('./sw.js')
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,20000))])
    status.textContent='离线就绪 · Offline ready'
  }catch{
    status.textContent='未缓存 · Retry online'
  }
})()
