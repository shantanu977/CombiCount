// Measure elapsed time independently of the browser's interval scheduling.
export function timer(element) {
  let since = null, elapsed = 0, interval
  function text() {
    const seconds = Math.floor((elapsed + (since === null ? 0 : performance.now() - since)) / 1000)
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }
  function render() { element.textContent = text() }
  function stop() {
    if (since !== null) elapsed += performance.now() - since
    since = null
    clearInterval(interval)
    render()
  }
  render()
  return {
    text, stop,
    start() {
      if (since !== null) return
      since = performance.now()
      interval = setInterval(render, 250)
    },
    reset() { stop(); elapsed = 0; render() }
  }
}
