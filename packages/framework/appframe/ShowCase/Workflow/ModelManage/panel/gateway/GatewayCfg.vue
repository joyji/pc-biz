<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Form, Switch} from 'ant-design-vue'
import {getBpmnPrefix} from '../../utils'
import {ref} from 'vue'

const props = defineProps({
  id: String,
  type: String
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
_this.formRef = ref(null)
const __prefix = getBpmnPrefix()
_this.getwayField = 'Includegatewaychose'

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
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.extensionList = []
  _this.gatewayList = _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex => {
    if (!ex.$type.includes(_this.getwayField)) {
      _this.extensionList.push(ex)
    }
    return ex.$type.includes(_this.getwayField)
  }) ?? []
  const formObj = {
    [_this.getwayField]: undefined
  }
  _this.gatewayList.forEach(item => Reflect.set(formObj, item.$type.split(':')[1], item.value))
  formState[_this.getwayField] = undefined
}

const _handleSwitch = (value) => {
  const index = _this.gatewayList.findIndex(item => item)
  if (index !== -1) {
    window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.gatewayList[index], {value})
  } else {
    const gatewayObj = window.bpmnInstances.moddle.create(`${__prefix}:${_this.getwayField}`, {value})
    _updateElementExtensions(gatewayObj)
  }
  formState[_this.getwayField] = value
}

const _updateElementExtensions = (properties) => {
  const extensions = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.extensionList.concat(properties)
  })
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: extensions
  })
}

const render = () => {
  const {prefix = 'ro'} = props
  return (
      <div class={`${prefix}-gateway-cfg`}>
        <Form
            ref={inst => _this.formRef = inst}
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
        >
          <FormItem label="路线选择开关" name={_this.getwayField} valuePropName='checked'>
            <Switch
                checkedChildren="是"
                unCheckedChildren="否"
                onChange={_handleSwitch}
                checked={formState[_this.getwayField]}
            />
          </FormItem>
        </Form>
      </div>
  )
}

</script>
