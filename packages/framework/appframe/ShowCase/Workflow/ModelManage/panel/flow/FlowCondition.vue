<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Form, Input, Select} from 'ant-design-vue'

const {Option} = Select

const props = defineProps({
  businessObject: Object,
  modelKey: String
})

const state = reactive({
  flowConditionForm: {}
})

const formState = reactive({})

const _this = getCurrentInstance().proxy

watch(() => props.businessObject.id, (newId, oldId) => {
  if (oldId !== newId) {
    _resetFlowCondition()
  }
})

onMounted(() => {
  _resetFlowCondition()
})

const _resetFlowCondition = () => {
  let flowConditionForm
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.bpmnElementSource = _this.bpmnElement.source
  _this.bpmnElementSourceRef = _this.bpmnElement.businessObject.sourceRef
  // this.formRef.current.resetFields(["type", "conditionType", "body", "language", "scriptType", "resource"]);
  if (_this.bpmnElementSourceRef && _this.bpmnElementSourceRef.default && _this.bpmnElementSourceRef.default.id === _this.bpmnElement.id) {
    // 默认
    flowConditionForm = {type: 'default'}
    formState.type = 'default'
  } else if (!_this.bpmnElement.businessObject.conditionExpression) {
    // 普通
    flowConditionForm = {type: 'normal'}
    formState.type = 'normal'
  } else {
    // 带条件
    const conditionExpression = _this.bpmnElement.businessObject.conditionExpression
    flowConditionForm = {...conditionExpression, type: 'condition'}
    // resource 可直接标识 是否是外部资源脚本
    if (flowConditionForm.resource) {
      flowConditionForm.conditionType = 'script'
      flowConditionForm.scriptType = 'externalScript'
      Object.keys(flowConditionForm).forEach((key) => {
        formState[key] = flowConditionForm[key]
      })
      return state.flowConditionForm = flowConditionForm
    }
    if (conditionExpression.language) {
      flowConditionForm.conditionType = 'script'
      flowConditionForm.scriptType = 'inlineScript'
      Object.keys(flowConditionForm).forEach((key) => {
        formState[key] = flowConditionForm[key]
      })
      return state.flowConditionForm = flowConditionForm
    }
    flowConditionForm.conditionType = 'expression'
  }
  Object.keys(flowConditionForm).forEach((key) => {
    formState[key] = flowConditionForm[key]
  })
  state.flowConditionForm = flowConditionForm
}

const _updateFlowType = (flowType) => {
  const flowConditionForm = _this.$utils.cloneDeep(state.flowConditionForm)
  flowConditionForm.type = flowType
  // 正常条件类
  if (flowType === 'condition') {
    _this.flowConditionRef = window.bpmnInstances.moddle.create('bpmn:FormalExpression')
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      conditionExpression: _this.flowConditionRef
    })
    return state.flowConditionForm = flowConditionForm
  }
  // 默认路径
  if (flowType === 'default') {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      conditionExpression: null
    })
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElementSource, {
      default: _this.bpmnElement
    })
    return state.flowConditionForm = flowConditionForm
  }
  // 正常路径，如果来源节点的默认路径是当前连线时，清除父元素的默认路径配置
  if (_this.bpmnElementSourceRef.default && _this.bpmnElementSourceRef.default.id === _this.bpmnElement.id) {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElementSource, {
      default: null
    })
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    conditionExpression: null
  })
  state.flowConditionForm = flowConditionForm
}

const _handleSelect = (value, type) => {
  const flowConditionForm = _this.$utils.cloneDeep(state.flowConditionForm)
  flowConditionForm[type] = value
  _updateFlowCondition(flowConditionForm)
}

const _handleChange = (e) => {
  const values = formState
  _updateFlowCondition(values)
}

const _updateFlowCondition = (values) => {
  const {conditionType, scriptType, body, resource, language} = values
  const flowConditionForm = _this.$utils.cloneDeep(values)
  let condition
  if (conditionType === 'expression') {
    condition = window.bpmnInstances.moddle.create('bpmn:FormalExpression', {body})
  } else {
    // if (scriptType === "inlineScript") {
    //     condition = window.bpmnInstances.moddle.create("bpmn:FormalExpression", { body, language });
    //     flowConditionForm["resource"] = "";
    // } else {
    //     flowConditionForm["body"] = "";
    //     condition = window.bpmnInstances.moddle.create("bpmn:FormalExpression", { resource, language });
    // }
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {conditionExpression: condition})
  state.flowConditionForm = flowConditionForm
}

const render = () => {
  const {prefix = 'ro'} = props
  const {flowConditionForm} = state
  return (
      <div class={`${prefix}-flow-condition`}>
        <Form
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
        >
          <FormItem name="type" label="流转类型">
            <Select onChange={_updateFlowType} value={formState.type}>
              <Option value="normal">普通流转路径</Option>
              <Option value="default">默认流转路径</Option>
              <Option value="condition">条件流转路径</Option>
            </Select>
          </FormItem>
          {
            flowConditionForm.type === 'condition'
                ? <FormItem name="conditionType" label="条件格式">
                  <Select onChange={(value) => _handleSelect(value, 'conditionType')} value={formState.conditionType}>
                    <Option value="expression">表达式</Option>
                    <Option value="script">脚本</Option>
                  </Select>
                </FormItem>
                : null
          }
          {
            flowConditionForm.conditionType && flowConditionForm.conditionType === 'expression'
                ? <FormItem name="body" label="表达式">
                  <Input autoComplete='off' onChange={_handleChange} value={formState.body}/>
                </FormItem>
                : null
          }
          {
            flowConditionForm.conditionType && flowConditionForm.conditionType === 'script'
                ? <>
                  <FormItem name="language" label="脚本语言">
                    <Input autoComplete='off' onChange={_handleChange} value={formState.language}/>
                  </FormItem>
                  <FormItem name="scriptType" label="脚本类型">
                    <Select onChange={(value) => _handleSelect(value, 'scriptType')} value={formState.scriptType}>
                      <Option value="inlineScript">内联脚本</Option>
                      <Option value="externalScript">外部脚本</Option>
                    </Select>
                  </FormItem>
                  {
                    flowConditionForm.scriptType === 'inlineScript'
                        ? <FormItem name="body" label="脚本">
                          <Input.TextArea autoComplete='off' onChange={_handleChange} value={formState.body}/>
                        </FormItem>
                        : null
                  }
                  {
                    flowConditionForm.scriptType === 'externalScript'
                        ? <FormItem name="resource" label="资源地址">
                          <Input autoComplete='off' onChange={_handleChange} value={formState.resource}/>
                        </FormItem>
                        : null
                  }
                </>
                : null
          }
        </Form>
      </div>
  )
}

</script>
