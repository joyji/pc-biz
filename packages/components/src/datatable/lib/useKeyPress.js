import { onUnmounted, onMounted } from 'vue'

const modifierKey = {
  ctrl: (event) => event.ctrlKey,
  shift: (event) => event.shiftKey,
  alt: (event) => event.altKey,
  meta: (event) => event.metaKey
}

function keyActivated (event, keyFilter) {
  const type = typeof keyFilter
  const { keyCode } = event
  if (type === 'number' || type === 'string') {
    return keyCode === keyFilter
  }
  const keyCodeArr = keyFilter.split('.')
  let genLen = 0
  for (const key of keyCodeArr) {
    const genModifier = modifierKey[key]
    if ((genModifier && genModifier) || keyCode === key) {
      genLen++
    }
  }
  return genLen === keyCodeArr.length
}

function isType (obj) {
  return Object.prototype.toString
    .call(obj)
    .replace(/^\[object (.+)\]$/, '$1')
    .toLowerCase()
}

function genKeyFormate (event, keyFilter) {
  const type = isType(keyFilter)
  if (type === 'string' || type === 'number') {
    return keyActivated(event, keyFilter)
  }
  if (type === 'array') {
    return keyFilter.some((item) => keyActivated(event, item))
  }
  return false
}

function getTargetElement (target, defaultElement) {
  if (!target) {
    return defaultElement
  }
  if ('current' in target) {
    return target.current
  }
  return target
}

function useKeyPress (keyCode, eventHandler, options = {}) {
  const { target, events = ['keydown'] } = options
  const callbackHandler = (event) => {
    if (genKeyFormate(event, keyCode)) {
      typeof eventHandler === 'function' && eventHandler(event)
    }
  }

  onMounted(() => {
    const el = getTargetElement(target, window)
    for (const eventName of events) {
      el.addEventListener(eventName, callbackHandler)
    }
  })

  onUnmounted(() => {
    const el = getTargetElement(target, window)
    for (const eventName of events) {
      el.removeEventListener(eventName, callbackHandler)
    }
  })
}

export default useKeyPress
