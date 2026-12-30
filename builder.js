;(() => {
  const fields = ['Payment', 'Refund', ''].map((value, i) => {
    const row = document.createElement('div')
    row.className = 'line'
    const name = document.createElement('input')
    name.type = 'text'
    name.value = value
    name.placeholder = i === 2 ? 'Third check (optional)' : 'Check ' + (i+1)
    name.maxLength = 55
    name.required = i !== 2
    name.setAttribute('aria-label', 'Check ' + (i+1))
    const label = document.createElement('label')
    const box = document.createElement('input')
    box.type = 'checkbox'
    box.checked = i === 1
    box.setAttribute('aria-label','Check ' + (i+1) + ' passed again')
    label.append(box, ' Passed')
    row.append(name,label)
    $('inputs').append(row)
    return {name,box,label}
  })
  const hints = {
    replace:'Tick only what passed again. Leave all unticked to withdraw the whole approval.',
    raise:'The first test was optional and never ran. All other checks passed.',
    note:'Every test passed. An unrelated update should leave both boards ready.'
  }
  function guide(){
    $('guide').textContent = hints[$('change').value]
    fields.forEach(f => {
      f.label.hidden = $('change').value !== 'replace'
      f.box.disabled = !f.name.value.trim()
    })
    $('problem').textContent = ''
  }
  function edit(){
    $('experiment').hidden = false
    $('outcome').hidden = true
    guide()
    fields[0].name.focus()
  }
  function show(retest) {
    const action = $('change').value
    const labels = fields.map(f=>f.name.value.trim())
    if (!labels[0] || !labels[1]) throw Error('Enter two check names.')
    if (!labels[2]) labels.pop()
    if (new Set(labels.map(s=>s.toLowerCase())).size !== labels.length)
      throw Error('Use a different name for each check.')
    const flags = fields.map(f=>f.box.checked)
    const results = [window.original, window.patched].map(f=>compareChecks(f,labels,flags,action,retest))
    $('summary').textContent = retest ? 'The missing checks passed a fresh test.' :
      action === 'raise' ? labels[0] + ' is now mandatory.' :
      action === 'note' ? 'An unrelated note was added.' :
      'New report covers ' + (labels.filter((_,i)=>flags[i]).join(', ') || 'none of the original checks') + '.'
    $('pair').replaceChildren()
    results.forEach((r,i)=>{
      const card = document.createElement('article')
      const title = document.createElement('strong')
      const state = document.createElement('h3')
      const detail = document.createElement('p')
      title.textContent = names[i]
      state.textContent = r.ready ? 'Ready' : 'Needs review'
      state.style.color = !r.ready ? '#ffbf74' : !results[1].ready ? '#ff998f' : '#65e3b2'
      detail.textContent = r.missing.length ? 'Still needed — ' + r.missing.join(', ') : 'No open critical checks'
      card.append(title,state,detail)
      $('pair').append(card)
    })
    $('meaning').textContent = results[1].ready ?
      'Both boards agree. All required checks have passing evidence.' :
      'Original IRYS reports ready. DecisionGuard flags the checks that still need evidence.'
    $('recheck').hidden = results[1].ready
    $('experiment').hidden = true
    $('outcome').hidden = false
    $('edit').focus()
  }
  $('custom').onclick = () => { $('builder').showModal(); edit() }
  $('dismiss').onclick = () => $('builder').close()
  $('experiment').oninput = guide
  $('experiment').onsubmit = e => {
    e.preventDefault()
    try { show(false) } catch (err) { $('problem').textContent = err.message }
  }
  $('recheck').onclick = () => show(true)
  $('edit').onclick = edit
})()
