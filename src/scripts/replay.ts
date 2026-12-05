export {};
document.addEventListener('astro:page-load',()=>{
const start = document.querySelector<HTMLButtonElement>('[data-replay]');
const reset = document.querySelector<HTMLButtonElement>('[data-reset]');
const events = document.querySelector<HTMLOListElement>('[data-events]');
const status = document.querySelector<HTMLElement>('[data-replay-status]');
let generation = 0;
function log(message: string) { const item = document.createElement('li'); item.textContent = message; events?.append(item); }
start?.addEventListener('click', () => {
 const run = ++generation;
 events?.replaceChildren();
 log('Request 1: all Denmark. Simulated response delay: 4 seconds.');
 if (status) status.textContent = 'Searchingâ€¦';
 setTimeout(() => { if(run !== generation) return; log('Filter changed to Copenhagen. Request 2 starts with a bounded page size of 2.'); const select=document.querySelector<HTMLSelectElement>('[data-location]'); if(select){select.value='Copenhagen';select.dispatchEvent(new Event('change'));} },1000);
 setTimeout(() => { if(run !== generation) return; log('Request 2 resolves. New results shown: 2 Copenhagen sample roles.'); if(status) status.textContent='New results shown.'; },1800);
 setTimeout(() => { if(run !== generation) return; log('Request 1 resolves late. Its request ID is stale: older response ignored.'); if(status) status.textContent='Older response ignored. Copenhagen results remain.'; },4000);
});
reset?.addEventListener('click',()=>{ generation++;events?.replaceChildren();log('Replay reset.');if(status)status.textContent='Ready to replay.';const select=document.querySelector<HTMLSelectElement>('[data-location]');if(select){select.value='all';select.dispatchEvent(new Event('change'));}});


});
