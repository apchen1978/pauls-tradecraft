const copy=document.getElementById('copy')
const prompt=document.getElementById('prompt')
const en=document.documentElement.lang==='en'
copy.onclick=async()=>{
  try {
    await navigator.clipboard.writeText(prompt.textContent)
    copy.textContent=en?'Copied':'已複製'
  } catch {
    getSelection().selectAllChildren(prompt)
    copy.textContent=en?'Selected · copy manually':'已選取，請手動複製'
  }
}
