<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Form, Input, Select, Switch} from 'ant-design-vue'
import {ref} from 'vue'

const props = defineProps({
  id: String,
  type: String
})

const state = reactive({
  dictType: ''
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
_this.formRef = ref(null)
_this.options = [{
  key: 'timeCycle',
  label: 'e.g. R3/PT10H',
  value: 'timeCycle'
}, {
  key: 'timeDate',
  label: 'ISO-8601格式标准',
  value: 'timeDate'
}]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _initConfig()
  }
})

onMounted(() => {
  _initConfig()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
})

const _initConfig = () => {
  let dictType = ''
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.elementRegistry = window.bpmnInstances.elementRegistry.get(props.id)
  const eventDefinition = window.bpmnInstances.bpmnElement.businessObject?.eventDefinitions &&
      window.bpmnInstances.bpmnElement.businessObject?.eventDefinitions[0]
  if (eventDefinition.timeCycle) {
    dictType = 'timeCycle'
  } else if (eventDefinition.timeDate) {
    dictType = 'timeDate'
  }
  const expression = eventDefinition?.[dictType]?.body || ''
  const cancelActivity = JSON.parse(window.bpmnInstances.bpmnElement.businessObject?.cancelActivity || false)
  formState.type = dictType
  formState[dictType] = expression
  formState.cancelActivity = cancelActivity
  state.dictType = dictType
}

const _selectType = (value) => {
  state.dictType = value
  formState.type = value
}

const _renderItem = () => {
  const {dictType} = state
  return (
      <FormItem name={dictType} label={'时间周期'} key={dictType}>
        <Input onChange={(e) => _handleChange(dictType, e)} autoComplete="off" value={formState[dictType]}/>
      </FormItem>
  )
}

const _handleChange = (dictType, e) => {
  const value = e.target.value
  formState[state.dictType] = value
  const timeType = window.bpmnInstances.bpmnFactory.create('bpmn:Expression', {body: value})
  const timerEvtDef = window.bpmnInstances.bpmnFactory.create('bpmn:TimerEventDefinition', {[dictType]: timeType})
  window.bpmnInstances.modeling.updateProperties(_this.elementRegistry, {
    eventDefinitions: [timerEvtDef]
  })
}

const _handleSwitch = (value) => {
  formState.cancelActivity = value
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    cancelActivity: `${value}`
  })
}

const render = () => {
  const {prefix = 'ro'} = props
  return (
      <div class={`${prefix}-timer-event`}>
        <Form
            ref={inst => _this.formRef = inst}
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
            model={{
              type: 'timeCycle',
              cancelActivity: false
            }}
        >
          <FormItem name="type" label="时间格式">
            <Select
                options={_this.options}
                onChange={_selectType}
                value={formState.type}
            />
          </FormItem>
          {_renderItem()}
          <FormItem name="cancelActivity" label="取消的活动" valuePropName='checked'>
            <Switch
                checkedChildren="是"
                unCheckedChildren="否"
                onChange={_handleSwitch}
                checked={formState.cancelActivity}
            />
          </FormItem>
        </Form>
      </div>
  )
}

</script>
