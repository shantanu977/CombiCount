const menu = document.querySelector('nav details')
document.addEventListener('keydown',event=>{
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
document.addEventListener('click',event=>{
  if (!menu.contains(event.target)) menu.open = false
})
menu.addEventListener('focusout',event=>{
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false
})
