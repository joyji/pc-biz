import { reactive } from 'vue'

const PAGE_STATE = new Map()

const buildFieldState = (initialValue) => ({
  value: initialValue,
  visible: true,
  disabled: false,
  required: false,
  options: [],
  touched: false,
  errors: []
})

const ensureTab = (model, tabId) => {
  if (!model[tabId]) model[tabId] = {}
  return model[tabId]
}

const ensureForm = (tabNode, formId) => {
  if (!tabNode[formId]) tabNode[formId] = {}
  return tabNode[formId]
}

const ensureField = (formNode, fieldKey, initialValue) => {
  if (!formNode[fieldKey]) {
    formNode[fieldKey] = buildFieldState(initialValue)
  }
  return formNode[fieldKey]
}

export const createPageFormModelStore = (pageId = 'default') => {
  if (PAGE_STATE.has(pageId)) return PAGE_STATE.get(pageId)

  const model = reactive({})
  const mountedTabs = reactive({})

  const api = {
    pageId,
    model,
    mountedTabs,
    registerField(tabId, formId, fieldKey, initialValue = undefined) {
      const tab = ensureTab(model, tabId)
      const form = ensureForm(tab, formId)
      ensureField(form, fieldKey, initialValue)
    },
    registerForm(tabId, formId, fields = {}) {
      Object.keys(fields).forEach((fieldKey) => {
        api.registerField(tabId, formId, fieldKey, fields[fieldKey])
      })
    },
    markTabMounted(tabId, mounted = true) {
      mountedTabs[tabId] = mounted
    },
    getField(tabId, formId, fieldKey) {
      const tab = model[tabId]
      const form = tab && tab[formId]
      return form && form[fieldKey]
    },
    getValue(tabId, formId, fieldKey) {
      const field = api.getField(tabId, formId, fieldKey)
      return field ? field.value : undefined
    },
    setValue(tabId, formId, fieldKey, value) {
      api.registerField(tabId, formId, fieldKey)
      model[tabId][formId][fieldKey].value = value
      model[tabId][formId][fieldKey].touched = true
    },
    patchField(tabId, formId, fieldKey, partial = {}) {
      api.registerField(tabId, formId, fieldKey)
      Object.assign(model[tabId][formId][fieldKey], partial)
    },
    getForm(tabId, formId) {
      const tab = model[tabId]
      return tab ? tab[formId] : undefined
    },
    snapshot() {
      return JSON.parse(JSON.stringify(model))
    }
  }

  PAGE_STATE.set(pageId, api)
  return api
}
