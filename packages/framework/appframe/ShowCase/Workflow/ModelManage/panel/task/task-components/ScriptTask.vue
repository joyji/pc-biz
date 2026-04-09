<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Input, Select} from 'ant-design-vue'

const {Option} = Select

const props = defineProps({
  id: String,
  getInnerFormValue: Function,
  getFormInstance: Function
})

const state = reactive({
  scriptTaskForm: {}
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
_this.defaultTaskForm = {
  scriptFormat: '',
  script: '',
  resource: '',
  resultVariable: ''
}
_this.instance = null

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _restTaskForm()
  }
})

onMounted(() => {
  _restTaskForm()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
  _this.instance = null
})

const _restTaskForm = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  const scriptTaskForm = _this.cloneDeep(state.scriptTaskForm)
  for (const key in _this.defaultTaskForm) {
    const value = _this.bpmnElement?.businessObject[key] || _this.defaultTaskForm[key]
    scriptTaskForm[key] = value
  }
  scriptTaskForm.scriptType = scriptTaskForm.script ? 'inline' : 'external'
  props.getInnerFormValue(scriptTaskForm)
  state.scriptTaskForm = scriptTaskForm
}

const _handleChange = () => {
  if (!_this.instance) {
    _this.instance = props.getFormInstance()
  }
  const {async, ...values} = _this.instance
  const taskAttr = Object.create(null)
  taskAttr.scriptFormat = values.scriptFormat || null
  taskAttr.resultVariable = values.resultVariable || null
  if (values.scriptType === 'inline') {
    taskAttr.script = values.script || null
    taskAttr.resource = null
  } else {
    taskAttr.resource = values.resource || null
    taskAttr.script = null
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, taskAttr)
  state.scriptTaskForm = values
}

const render = () => {
  const {scriptTaskForm} = state
  return (
      <>
        <FormItem name="scriptFormat" label="脚本格式">
          <Input autoComplete='off' onChange={_handleChange}/>
        </FormItem>
        <FormItem name="scriptType" label="脚本类型">
          <Select onChange={_handleChange}>
            <Option value="inline">内联脚本</Option>
            <Option value="external">外部资源</Option>
          </Select>
        </FormItem>
        {
          scriptTaskForm.scriptType === 'inline'
              ? <FormItem name="script" label="脚本">
                <Input.TextArea
                    autoSize={{
                      minRows: 2,
                      maxRows: 4
                    }}
                    onChange={_handleChange}
                />
              </FormItem>
              : null
        }
        {
          scriptTaskForm.scriptType === 'external'
              ? <FormItem name="resource" label="资源地址">
                <Input autoComplete='off' onChange={_handleChange}/>
              </FormItem>
              : null
        }
        <FormItem name="resultVariable" label="结果变量">
          <Input autoComplete='off' onChange={_handleChange}/>
        </FormItem>
      </>
  )
}

</script>
