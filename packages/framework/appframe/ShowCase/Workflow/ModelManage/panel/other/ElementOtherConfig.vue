<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Input} from 'ant-design-vue'

const TextArea = Input.TextArea

const props = defineProps({
  id: String
})

const state = reactive({
  documentation: ''
})

const _this = getCurrentInstance().proxy

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _initDocumention()
  }
})

onMounted(() => {
  _initDocumention()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
})

const _initDocumention = () => {
  const {id} = props
  let documentation
  if (id && id.length) {
    const documentations = window.bpmnInstances.bpmnElement.businessObject?.documentation
    documentation = documentations && documentations.length ? documentations[0].text : ''
  } else {
    documentation = ''
  }
  state.documentation = documentation
}

const _updateDocumentation = () => {
  const {documentation} = state
  const {id} = props;
  (_this.bpmnElement && _this.bpmnElement.id === id) || (_this.bpmnElement = window.bpmnInstances.elementRegistry.get(id))
  const documentations = window.bpmnInstances.bpmnFactory.create('bpmn:Documentation', {text: documentation})
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    documentation: [documentations]
  })
}

const _handleDocumention = (e) => {
  state.documentation = e.target.value
  _updateDocumentation()
}

const render = () => {
  const {prefix = 'ro'} = props
  const {documentation} = state
  return (
      <div class={`${prefix}-element-other-config`}>
        <span class={`${prefix}-element-other-config-title`}>元素文档：</span>
        <TextArea
            value={documentation}
            onChange={_handleDocumention}
            onBlur={_handleDocumention}
            autoSize={{
              minRows: 2,
              maxRows: 4
            }}
        />
      </div>
  )
}

</script>
