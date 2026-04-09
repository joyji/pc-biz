import { ACTION, SCOPE } from './types'

const normalizeTargets = (ctx, rule) => {
  const from = rule.from || {}
  const targets = rule.to || []

  return targets.map((target) => {
    if (rule.scope === SCOPE.SELF) {
      return {
        tabId: from.tabId,
        formId: from.formId,
        field: target.field,
        action: target.action,
        value: target.value,
        when: target.when,
        compute: target.compute
      }
    }

    if (rule.scope === SCOPE.TAB) {
      return {
        tabId: from.tabId,
        formId: target.formId,
        field: target.field,
        action: target.action,
        value: target.value,
        when: target.when,
        compute: target.compute
      }
    }

    return {
      tabId: target.tabId,
      formId: target.formId,
      field: target.field,
      action: target.action,
      value: target.value,
      when: target.when,
      compute: target.compute
    }
  })
}

const applyAction = (store, target, payload, hooks) => {
  const nextValue = typeof target.compute === 'function'
    ? target.compute(payload, store)
    : target.value

  switch (target.action) {
    case ACTION.SET_VALUE:
      store.setValue(target.tabId, target.formId, target.field, nextValue)
      break
    case ACTION.CLEAR_VALUE:
      store.setValue(target.tabId, target.formId, target.field, undefined)
      break
    case ACTION.SET_VISIBLE:
      store.patchField(target.tabId, target.formId, target.field, { visible: !!nextValue })
      break
    case ACTION.SET_DISABLED:
      store.patchField(target.tabId, target.formId, target.field, { disabled: !!nextValue })
      break
    case ACTION.SET_REQUIRED:
      store.patchField(target.tabId, target.formId, target.field, { required: !!nextValue })
      break
    case ACTION.SET_OPTIONS:
      store.patchField(target.tabId, target.formId, target.field, { options: Array.isArray(nextValue) ? nextValue : [] })
      break
    case ACTION.TRIGGER_VALIDATE:
      if (hooks && typeof hooks.onTriggerValidate === 'function') {
        hooks.onTriggerValidate(target, payload)
      }
      break
    default:
      break
  }
}

export const createLinkageRuntime = ({ store, rules = [], maxDepth = 20, hooks = {} }) => {
  const ruleMap = new Map()
  const queuedEvents = []

  rules.forEach((rule) => {
    const key = `${rule.from?.tabId}.${rule.from?.formId}.${rule.from?.field}`
    if (!ruleMap.has(key)) ruleMap.set(key, [])
    ruleMap.get(key).push(rule)
  })

  const run = (event) => {
    queuedEvents.push(event)
    const callPath = new Set()
    let depth = 0

    while (queuedEvents.length && depth < maxDepth) {
      depth += 1
      const current = queuedEvents.shift()
      const sourceKey = `${current.tabId}.${current.formId}.${current.field}`
      const chainKey = `${sourceKey}:${JSON.stringify(current.value)}`
      if (callPath.has(chainKey)) continue
      callPath.add(chainKey)

      const currentRules = ruleMap.get(sourceKey) || []
      currentRules.forEach((rule) => {
        const payload = {
          ...current,
          pageSnapshot: store.snapshot()
        }

        if (typeof rule.when === 'function' && !rule.when(payload, store)) {
          return
        }

        const targets = normalizeTargets({ store }, rule)
        targets.forEach((target) => {
          if (typeof target.when === 'function' && !target.when(payload, store)) {
            return
          }

          const before = store.getValue(target.tabId, target.formId, target.field)
          applyAction(store, target, payload, hooks)
          const after = store.getValue(target.tabId, target.formId, target.field)

          if (before !== after && target.action !== 'triggerValidate') {
            queuedEvents.push({
              tabId: target.tabId,
              formId: target.formId,
              field: target.field,
              value: after,
              source: 'linkage'
            })
          }
        })
      })
    }

    if (depth >= maxDepth && hooks && typeof hooks.onCycleProtected === 'function') {
      hooks.onCycleProtected({ maxDepth })
    }
  }

  return {
    run,
    replayForTab(tabId) {
      const tab = store.model[tabId]
      if (!tab) return
      Object.keys(tab).forEach((formId) => {
        Object.keys(tab[formId]).forEach((field) => {
          run({
            tabId,
            formId,
            field,
            value: tab[formId][field].value,
            source: 'replay'
          })
        })
      })
    }
  }
}
