import { watch } from 'vue'
import { createPageFormModelStore } from './store'
import { createLinkageRuntime } from './runtime'

export const useFormLinkage = ({
  pageId,
  rules,
  tabId,
  formId,
  fields,
  onTriggerValidate,
  onCycleProtected
}) => {
  const store = createPageFormModelStore(pageId)
  const runtime = createLinkageRuntime({
    store,
    rules,
    hooks: {
      onTriggerValidate,
      onCycleProtected
    }
  })

  store.registerForm(tabId, formId, fields)

  Object.keys(fields || {}).forEach((fieldKey) => {
    watch(
      () => store.getValue(tabId, formId, fieldKey),
      (value) => {
        runtime.run({ tabId, formId, field: fieldKey, value, source: 'form' })
      }
    )
  })

  const markTabMounted = (mounted = true) => {
    store.markTabMounted(tabId, mounted)
    if (mounted) {
      runtime.replayForTab(tabId)
    }
  }

  return {
    store,
    runtime,
    markTabMounted,
    setFieldValue(fieldKey, value) {
      store.setValue(tabId, formId, fieldKey, value)
    },
    patchField(fieldKey, partial) {
      store.patchField(tabId, formId, fieldKey, partial)
    },
    getFieldState(fieldKey) {
      return store.getField(tabId, formId, fieldKey)
    }
  }
}
