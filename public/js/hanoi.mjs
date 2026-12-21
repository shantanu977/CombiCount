import { initialBoard, minimum, move, solved, solution, hint } from './hanoi-math.mjs'
import { timer } from './timer.mjs'

const byId = id => document.getElementById(id)
const clock = timer(byId('clock'))
const rods = [...document.querySelectorAll('#hanoi .rod')]
const letter = i => 'ABC'[i]
const center = rod => (rod + 0.5) * 100 / 3 + '%'
const height = level => (38 + 24 * level) + 'px'
const describe = ({ disk, from, to }) => `disk ${disk} from ${letter(from)} to ${letter(to)}`
const diskNode = d => byId('disk-' + d)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

let manual = false
let n, board, plan, history, completed
let selected = null
let drag = null
let flight = null
let playing = false

function message(text, style = '') {
    byId('message').className = style
    byId('message').textContent = text
}

function controls() {
    byId('moves').textContent = manual ? completed : completed + ' / ' + plan.length
    byId('play').textContent = playing ? 'Pause' : flight || completed ? 'Resume' : 'Play'
    byId('play').disabled = !flight && solved(board)
    byId('next').disabled = playing || solved(board)
    byId('previous').disabled = playing || completed === 0 && !flight
    byId('undo').disabled = !completed || solved(board)
    byId('hint').disabled = solved(board)
    byId('reset').textContent = solved(board) ? 'Restart' : 'Reset'
}

function draw() {
    rods.forEach((rod, i) => {
        const disks = board[i]
        rod.disabled = !manual || solved(board)
        rod.ariaPressed = String(selected === i)
        const order = disks.length ? 'bottom to top ' + disks.join(', ') : 'empty'
        rod.setAttribute('aria-label', 'Rod ' + letter(i) + ', ' + order)
        disks.forEach((disk, j) => {
            const node = diskNode(disk)
            node.style.left = center(i)
            node.style.bottom = height(j)
            node.classList.toggle('active', i === selected && j === disks.length - 1)
        })
    })
    controls()
}

function trace({ calls, disk, from, to }) {
    byId('calls').textContent = calls.map(c =>
        `H(${c.disk}, ${letter(c.from)}, ${letter(c.to)})`
    ).join(' → ')
    byId('reason').textContent = disk === 1
        ? 'A single disk needs just one direct move.'
        : `The smaller disks are on ${letter(3 - from - to)}. Disk ${disk} can move directly to ${letter(to)}.`
}

function reset() {
    clearDrag()
    cancelFlight()
    clock.reset()
    n = Number(byId('disks').value)
    board = initialBoard(n)
    plan = solution(n)
    history = []
    completed = 0
    selected = null
    byId('minimum').textContent = minimum(n)
    byId('game').ariaPressed = String(manual)
    byId('visual').ariaPressed = String(!manual)
    byId('game').classList.toggle('secondary', !manual)
    byId('visual').classList.toggle('secondary', manual)
    for (const id of ['play', 'previous', 'next', 'trace', 'speed-label']) byId(id).hidden = manual
    for (const id of ['undo', 'hint', 'game-time']) byId(id).hidden = !manual
    byId('guide').textContent = manual
        ? 'Tap two rods or drag a top disk. Only smaller disks can go on larger ones. Time starts on your first move.'
        : 'Press Play to watch the recursive solution, or use Next to inspect one move at a time.'
    byId('stack').replaceChildren(...board[0].map(disk => {
        const el = document.createElement('span')
        el.textContent = disk
        el.id = 'disk-' + disk
        el.className = 'disk'
        el.style.width = `calc(23px + ${(disk - 1) / Math.max(1, n - 1)} * (29% - 23px))`
        return el
    }))
    draw()
    trace(plan[0])
    message(manual ? 'Choose rod A to begin.' : 'First move · ' + describe(plan[0]))
}

// The board only changes at the end of an animation. Cancelled callbacks
// cannot overwrite a newer board, even during a reset or mode change.
function cancelFlight() {
    playing = false
    flight?.cancel()
    flight = null
}

function animate(direction) {
    const step = plan[direction === 1 ? completed : completed - 1]
    const { disk, from, to } = direction === 1 ? step : { disk: step.disk, from: step.to, to: step.from }
    const next = move(board, from, to)
    const node = diskNode(disk)
    trace(step)
    message((direction === 1 ? 'Moving ' : 'Reversing · moving ') + describe({ disk, from, to }))
    node.classList.add('active')
    const path = [
        { left: center(from), bottom: height(board[from].length - 1) },
        { left: center(from), bottom: '252px', offset: 0.3 },
        { left: center(to), bottom: '252px', offset: 0.7 },
        { left: center(to), bottom: height(board[to].length) }
    ]
    const animation = node.animate(reducedMotion.matches ? [] : path, {
        duration: 950, easing: 'ease-in-out', fill: 'forwards'
    })
    flight = animation
    animation.playbackRate = Number(byId('speed').value)
    animation.onfinish = () => {
        if (flight !== animation) return
        flight = null
        animation.cancel()
        board = next
        completed += direction
        if (solved(board)) {
            playing = false
            message(`Solved in ${completed} moves, the minimum for ${n} disks.`, 'success')
        } else {
            message((direction === 1 ? 'Moved ' : 'Undid move of ') + describe(step))
        }
        draw()
        if (playing) animate(1)
    }
    controls()
}

byId('play').onclick = () => {
    playing = !playing
    if (!flight) animate(1)
    else if (playing) flight.play()
    else flight.pause()
    controls()
}

byId('speed').onchange = event => {
    if (flight) flight.updatePlaybackRate(Number(event.target.value))
}

function step(direction) {
    if (flight) {
        cancelFlight()
        draw()
        // A partial move has no effect on the completed count.
        if (direction === -1 && completed === 0) {
            message('First move · ' + describe(plan[0]))
            return
        }
    }
    animate(direction)
}
byId('next').onclick = () => step(1)
byId('previous').onclick = () => step(-1)

function attempt(from, to) {
    const next = move(board, from, to)
    if (!next) {
        message('A larger disk cannot rest on a smaller disk. Choose another rod.', 'error')
        return
    }
    clock.start()
    const action = { disk: board[from].at(-1), from, to }
    history.push(action)
    board = next
    completed = history.length
    selected = null
    draw()
    if (solved(board)) {
        clock.stop()
        const extra = completed - minimum(n)
        const comparison = extra ? extra + ' above the minimum.' : 'Optimal solution.'
        message(`Solved! ${n} disks in ${completed} moves and ${clock.text()}. ${comparison}`, 'success')
    } else {
        message('Moved ' + describe(action))
    }
}

byId('hint').onclick = () => {
    clearDrag()
    selected = null
    draw()
    message('Try moving ' + describe(hint(board)) + '.')
}

byId('undo').onclick = () => {
    clearDrag()
    const last = history.pop()
    board = move(board, last.to, last.from)
    completed = history.length
    selected = null
    draw()
    message('Undid move of ' + describe(last))
}

function clearDrag() {
    if (!drag) return
    const { pointerId, node, from } = drag
    drag = null
    if (node) {
        node.style.translate = ''
        node.classList.toggle('active', selected === from)
    }
    if (rods[from].hasPointerCapture(pointerId)) rods[from].releasePointerCapture(pointerId)
}

function lowerDisk(i, event) {
    return board[i].slice(0, -1).some(disk => {
        const rect = diskNode(disk).getBoundingClientRect()
        return event.clientX >= rect.left && event.clientX <= rect.right &&
            event.clientY >= rect.top && event.clientY <= rect.bottom
    })
}

rods.forEach((rod, i) => {
    let dragged = false
    let tapped = false
    function choose(event) {
        if (selected !== null && i !== selected) return attempt(selected, i)
        if (selected === i) {
            selected = null
            message('Selection cleared.')
        } else if (!board[i].length) {
            message('Choose a rod with a disk first.', 'error')
        } else if ((event.detail || tapped) && lowerDisk(i, event)) {
            message('Only the top disk can be moved.', 'error')
        } else {
            selected = i
            message(`Disk ${board[i].at(-1)} selected. Choose a destination or tap again to cancel.`)
        }
        draw()
    }
    rod.onclick = event => {
        if (!drag && (!event.detail || !(dragged || tapped))) choose(event)
    }
    rod.onpointerdown = event => {
        if (rod.disabled || drag || !event.isPrimary || event.button !== 0) return
        dragged = tapped = false
        const canLift = board[i].length && !lowerDisk(i, event)
        rod.setPointerCapture(event.pointerId)
        drag = {
            pointerId: event.pointerId, from: i, node: canLift ? diskNode(board[i].at(-1)) : null,
            x: event.clientX, y: event.clientY
        }
    }
    rod.onpointermove = event => {
        if (drag?.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        if (!dragged && Math.hypot(dx, dy) < 6) return
        dragged = true
        if (!drag.node) return
        drag.node.classList.add('active')
        drag.node.style.translate = dx + 'px ' + dy + 'px'
    }
    rod.onpointerup = event => {
        if (drag?.pointerId !== event.pointerId) return
        const lifted = drag.node
        clearDrag()
        // A browser can suppress the first synthesized click after a touch drag.
        // Resolve taps on release, then ignore any duplicate pointer click.
        if (!dragged && event.pointerType === 'touch') {
            tapped = true
            return choose(event)
        }
        if (!dragged) return
        if (!lifted) return message('Only the top disk can be moved.', 'error')
        const bounds = byId('board').getBoundingClientRect()
        const target = Math.floor((event.clientX - bounds.left) * 3 / bounds.width)
        selected = null
        draw()
        if (target < 0 || target > 2 || target === i ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
            message('Move cancelled.')
        } else attempt(i, target)
    }
    rod.onlostpointercapture = rod.onpointercancel = event => {
        if (drag?.pointerId === event.pointerId) clearDrag()
    }
})

byId('reset').onclick = byId('disks').onchange = reset
byId('game').onclick = () => { if (!manual) { manual = true; reset() } }
byId('visual').onclick = () => { if (manual) { manual = false; reset() } }
reset()
