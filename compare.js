// The names are labels only. The selected fields determine the structured changes.
function compareChecks(factory, checks, covered, action, retest = false) {
  const api = factory()
  let board = {iteration:0, documents:[], signals:[], entries:[]}
  const ask = (name, priority) => api.ask(board, name, priority).signal?.id
  const ids = checks.map((name, i) => ask(name, action === 'raise' && i === 0 ? 'medium' : 'critical'))
  if (new Set(ids).size !== checks.length || ids.includes(undefined))
    throw new Error('Use a different name for each check.')
  const add = (content, answers, supersedes = []) =>
    api.add(board, [{content, addresses_signals:answers, supersedes_entries:supersedes}], 'tester').newEntries[0].id
  const original = add('Initial test report', action === 'raise' ? ids.slice(1) : ids)
  const before = api.readiness(api.reload(board)).converged
  if (action === 'raise') ask(checks[0], 'critical')
  else if (action === 'note') add('Unrelated note', [])
  else add('Replacement report', ids.filter((_, i) => covered[i]), [original])
  board = api.reload(board)
  if (retest) {
    const passed = action === 'raise' ? ids.slice(0,1) : ids.filter((_,i) => !covered[i])
    if (passed.length && action !== 'note') add('Passing retest', passed)
    board = api.reload(board)
  }
  return {before, ready:api.readiness(board).converged,
    missing:board.signals.filter(s=>s.status==='open' && s.priority==='critical').map(s=>s.content)}
}
