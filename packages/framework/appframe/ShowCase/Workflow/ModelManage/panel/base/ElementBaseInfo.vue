<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Form, Input} from 'ant-design-vue'

const _this = getCurrentInstance().proxy;

const props = defineProps({
  id: String,
  businessObject: Object
})

const state = reactive({
  businessObject: _this.$utils.cloneDeep(props.businessObject)
})

const formState = reactive({})

const _initInfo = () => {
  _this.elementRegistry = window.bpmnInstances.elementRegistry.get(props.id)
  _this.bpmnElement = window?.bpmnInstances?.bpmnElement || {}
  let documentation
  const newBsObj = _this.$utils.cloneDeep(props.businessObject)
  const documentations = window.bpmnInstances.bpmnElement.businessObject?.documentation
  documentation = documentations && documentations.length ? documentations[0].text : ''
  if (newBsObj && newBsObj.$type === 'bpmn:SubProcess') {
    newBsObj.isExpanded = newBsObj.di?.isExpanded
  }
  formState.id = newBsObj.id
  formState.name = newBsObj.name
  formState.versionTag = newBsObj?.versionTag
  formState.isExecutable = newBsObj?.isExecutable
  formState.isExpanded = newBsObj?.isExpanded
  formState.description = documentation
  state.businessObject = newBsObj
}

onMounted(() => {
  _initInfo()
})

watch(() => props.businessObject.id, (newId, oldId) => {
  if (oldId !== newId) {
    _initInfo()
  }
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
  _this.elementRegistry = null
})

const _handleChange = (e, type) => {
  const value = typeof e === 'boolean' ? e : e.target.value
  const newBsObj = _this.$utils.cloneDeep(state.businessObject)
  newBsObj[type] = value
  formState[type] = value
  _updateBaseInfo(type, value)
  state.businessObject = newBsObj
}

const _updateBaseInfo = (key, value) => {
  if (key === 'id') {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      id: value,
      di: {id: `${value}_di`}
    })
    return
  }
  if (key === 'isExpanded') {
    window?.bpmnInstances?.modeling.toggleCollapse(_this.bpmnElement)
    return
  }
  if (key === 'description') {
    const documentations = window.bpmnInstances.bpmnFactory.create('bpmn:Documentation', {text: value})
    window.bpmnInstances.modeling.updateProperties(_this.elementRegistry, {
      documentation: [documentations]
    })
    return
  }
  const attrObj = Object.create(null)
  attrObj[key] = value
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, attrObj)
}

const render = () => {
  const {prefix = 'ro'} = props
  const {businessObject} = state
  const ProcessVisible = businessObject.$type === 'bpmn:Process'
  return (
      <Form
          model={formState}
          class={`${prefix}-form-general`}
          labelCol={{
            span: 4
          }}
          wrapperCol={{
            span: 20
          }}
          ref={(inst) => _this.formInstance = inst}
          // initialValues={{
          //     id: businessObject.id,
          //     name: businessObject.name,
          //     versionTag: businessObject?.versionTag,
          //     isExecutable: businessObject?.isExecutable,
          //     isExpanded: businessObject?.isExpanded,
          //     description: businessObject?.description
          // }}
      >
        <FormItem name="id" label={ProcessVisible ? '流程唯一标识' : 'ID'}>
          <Input
              // disabled={ProcessVisible}
              onChange={e => _handleChange(e, 'id')}
              autoComplete="off"
              value={formState.id}
          />
        </FormItem>
        <FormItem name="name" label={ProcessVisible ? '流程名称' : '名称'}>
          <Input onChange={e => _handleChange(e, 'name')} autoComplete="off" value={formState.name}/>
        </FormItem>
        <FormItem name="description" label="任务描述">
          <Input onChange={e => _handleChange(e, 'description')} onBlur={e => _handleChange(e, 'description')}
                 autoComplete="off" value={formState.description}/>
        </FormItem>
        {/* {
                        ProcessVisible ?
                            <>
                                <FormItem name="versionTag" label="版本标签">
                                    <Input onChange={e => _handleChange(e, 'versionTag')} autoComplete="off"/>
                                </FormItem>
                                <FormItem name="isExecutable" label="可执行" valuePropName='checked'>
                                    <Switch
                                        checkedChildren="是"
                                        unCheckedChildren="否"
                                        onChange={value => _handleChange(value,'isExecutable')}
                                    />
                                </FormItem>
                            </> : null
                    }
                    {
                        businessObject.$type === 'bpmn:SubProcess' ?
                        <FormItem name='isExpanded' label="状态" valuePropName='checked'>
                            <Switch
                                checkedChildren="展开"
                                unCheckedChildren="折叠"
                                onChange={value => _handleChange(value,'isExpanded')}
                            />
                        </FormItem> : null
                    } */}
      </Form>
  )
}

</script>
