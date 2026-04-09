<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Form, Input, Select, Tooltip} from 'ant-design-vue'
import {getBpmnPrefix} from '../../utils'
import {InfoCircleOutlined} from '@ant-design/icons-vue'
import {ref} from 'vue'

const {Option} = Select
const checkboxOptions = [{
  label: '异步前',
  value: 'asyncBefore'
}, {
  label: '异步后',
  value: 'asyncAfter'
}
]

const props = defineProps({
  businessObject: Object
})

const state = reactive({
  loopCharacteristics: '',
  loopInstanceForm: {},
  options: checkboxOptions
})

const _this = getCurrentInstance().proxy
_this.formRef = ref(null)
// 默认配置，用来覆盖原始不存在的选项，避免报错
_this.defaultLoopInstanceForm = {
  completionCondition: '',
  loopCardinality: '',
  extensionElements: [],
  asyncAfter: false,
  asyncBefore: false,
  exclusive: false
}
const __prefix = getBpmnPrefix()

watch(() => props.businessObject.id, (newId, oldId) => {
  if (newId !== oldId) {
    _getElementLoop()
  }
})

onMounted(() => {
  _getElementLoop()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
  _this.multiLoopInstance = null
})

const _getElementLoop = () => {
  const {businessObject} = props
  let loopCharacteristics, loopInstanceForm
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  if (!businessObject.loopCharacteristics) {
    loopCharacteristics = 'Null'
    loopInstanceForm = {}
    state.loopCharacteristics = loopCharacteristics
    state.loopInstanceForm = loopInstanceForm
    _this.formRef.resetFields(['completionCondition', 'loopCardinality', 'elementVariable', 'collection', 'timeCycle'])
    return
  }
  if (businessObject.loopCharacteristics.$type === 'bpmn:StandardLoopCharacteristics') {
    loopCharacteristics = 'StandardLoop'
    loopInstanceForm = {}
    state.loopCharacteristics = loopCharacteristics
    state.loopInstanceForm = loopInstanceForm
    _this.formRef.resetFields(['completionCondition', 'loopCardinality', 'elementVariable', 'collection', 'timeCycle'])
    return
  }
  if (businessObject.loopCharacteristics.isSequential) {
    loopCharacteristics = 'SequentialMultiInstance'
  } else {
    loopCharacteristics = 'ParallelMultiInstance'
  }
  // 合并配置
  loopInstanceForm = {
    ..._this.defaultLoopInstanceForm,
    ...businessObject.loopCharacteristics,
    completionCondition: businessObject.loopCharacteristics?.completionCondition?.body ?? '',
    loopCardinality: businessObject.loopCharacteristics?.loopCardinality?.body ?? ''
  }
  // 保留当前元素 businessObject 上的 loopCharacteristics 实例
  _this.multiLoopInstance = window.bpmnInstances.bpmnElement.businessObject.loopCharacteristics
  // 更新表单
  if (
      businessObject.loopCharacteristics.extensionElements &&
      businessObject.loopCharacteristics.extensionElements.values &&
      businessObject.loopCharacteristics.extensionElements.values.length
  ) {
    loopInstanceForm.timeCycle = businessObject.loopCharacteristics.extensionElements.values[0].body
  }
  _this.formRef.resetFields(['completionCondition', 'loopCardinality', 'elementVariable', 'collection', 'timeCycle'])
  state.loopCharacteristics = loopCharacteristics
  state.loopInstanceForm = loopInstanceForm
}

const _handleChange = (type) => {
  state.loopCharacteristics = type
  state.loopInstanceForm.collection = ''
  state.loopInstanceForm.completionCondition = ''
  _this.formRef.resetFields(['completionCondition', 'loopCardinality', 'elementVariable', 'collection', 'timeCycle'])
  if (type === 'Null') {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {loopCharacteristics: null})
    return
  }
  // 配置循环
  // if (type === "StandardLoop") {
  //     const loopCharacteristicsObject = window.bpmnInstances.moddle.create("bpmn:StandardLoopCharacteristics");
  //     window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
  //         loopCharacteristics: loopCharacteristicsObject
  //     });
  //     _this.multiLoopInstance = null;
  //     return;
  // }
  // 串行
  if (type === 'SequentialMultiInstance') {
    _this.multiLoopInstance = window.bpmnInstances.moddle.create('bpmn:MultiInstanceLoopCharacteristics', {
      isSequential: true
    })
  } else {
    _this.multiLoopInstance = window.bpmnInstances.moddle.create('bpmn:MultiInstanceLoopCharacteristics')
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    loopCharacteristics: _this.multiLoopInstance
  })
}

// 循环基数
const _updateLoopCardinality = (e) => {
  const cardinality = e.target.value
  const loopInstanceForm = _this.cloneDeep(state.loopInstanceForm)
  let loopCardinality = null
  if (cardinality && cardinality.length) {
    loopCardinality = window.bpmnInstances.moddle.create('bpmn:FormalExpression', {body: cardinality})
  }
  window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.multiLoopInstance, {
    loopCardinality
  })
  state.loopInstanceForm = {...loopInstanceForm, cardinality}
}

// 直接更新的基础信息
const _updateLoopBase = (e) => {
  const collection = e.target.value
  const {elementVariable} = state.loopInstanceForm
  const loopInstanceForm = _this.cloneDeep(state.loopInstanceForm)
  window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.multiLoopInstance, {
    collection: collection || null,
    elementVariable: elementVariable || null
  })
  state.loopInstanceForm = {...loopInstanceForm, collection, elementVariable}
}

// 完成条件
const _updateLoopCondition = (e) => {
  const condition = e.target.value
  const loopInstanceForm = _this.cloneDeep(state.loopInstanceForm)
  let completionCondition = null
  if (condition && condition.length) {
    completionCondition = window.bpmnInstances.moddle.create('bpmn:FormalExpression', {body: condition})
  }
  window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.multiLoopInstance, {
    completionCondition
  })
  state.loopInstanceForm = {...loopInstanceForm, completionCondition: condition}
}

// 异步状态
const _updateLoopAsync = (values) => {
  const options = _this.cloneDeep(state.options)
  const loopInstanceForm = _this.cloneDeep(state.loopInstanceForm)
  const asyncBefore = values.includes('asyncBefore')
  const asyncAfter = values.includes('asyncAfter')
  const exclusive = values.includes('exclusive')
  let asyncAttr = Object.create(null)
  if (asyncBefore || asyncAfter) {
    asyncAttr = {asyncBefore, asyncAfter, exclusive}
    if (!options.some(opt => opt.value === 'exclusive')) {
      options.push({label: '排除', value: 'exclusive'})
    }
    state.options = options
    state.loopInstanceForm = {
      ...loopInstanceForm,
      ...asyncAttr
    }
  } else {
    asyncAttr = {asyncBefore: false, asyncAfter: false, exclusive: false, extensionElements: null}
    state.options = checkboxOptions
    state.loopInstanceForm = {
      ...loopInstanceForm,
      exclusive: false,
      asyncBefore: false,
      asyncAfter: false
    }
  }
  window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.multiLoopInstance, asyncAttr)
}

// 重试周期
const _updateLoopTimeCycle = (e) => {
  const timeCycle = e.target.value
  const loopInstanceForm = _this.cloneDeep(state.loopInstanceForm)
  const extensionElements = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: [
      window.bpmnInstances.moddle.create(`${__prefix}:FailedJobRetryTimeCycle`, {
        body: timeCycle
      })
    ]
  })
  window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.multiLoopInstance, {
    extensionElements
  })
  state.loopInstanceForm = {...loopInstanceForm, timeCycle}
}

const render = () => {
  const {prefix = 'ro'} = props
  const {loopCharacteristics, loopInstanceForm, options} = state
  return (
      <div class={`${prefix}-element-multi-instance`}>
        <Form
            ref={inst => _this.formRef = inst}
            size='small'
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            model={_this.defaultLoopInstanceForm}
        >
          <FormItem
              name="type"
              label="回路特性"
          >
            <Select onChange={_handleChange} value={state.loopCharacteristics}>
              <Option value="ParallelMultiInstance">并行多实例</Option>
              <Option value="SequentialMultiInstance">串行多实例</Option>
              {/* <Option value="StandardLoop">循环事件</Option> */}
              <Option value="Null">无</Option>
            </Select>
          </FormItem>
          {
            loopCharacteristics === 'ParallelMultiInstance' || loopCharacteristics === 'SequentialMultiInstance'
                ? <>
                  {/* <FormItem
                                    name="loopCardinality"
                                    label="循环基数"
                                >
                                    <Input autoComplete='off' onChange={_updateLoopCardinality} />
                                </FormItem> */}
                  <FormItem
                      name="collection"
                      label="集合"
                  >
                    <Input autoComplete='off' onChange={_updateLoopBase} value={state.loopInstanceForm.collection}
                           suffix={<Tooltip title="例:userList" arrowPointAtCenter placement='topRight'>
                             <InfoCircleOutlined/>
                           </Tooltip>}
                    />
                  </FormItem>
                  {/* <FormItem
                                    name="elementVariable"
                                    label="元素变量"
                                >
                                    <Input autoComplete='off' onChange={_updateLoopBase} />
                                </FormItem> */}
                  <FormItem
                      name="completionCondition"
                      label="完成条件"
                  >
                    <Input autoComplete='off' onChange={_updateLoopCondition}
                           value={state.loopInstanceForm.completionCondition}
                           suffix={<Tooltip title="例:${nrOfCompletedInstances/nrOfInstances ===1/2}" arrowPointAtCenter
                                            placement='topRight'>
                             <InfoCircleOutlined/>
                           </Tooltip>}
                    />
                  </FormItem>
                  {/* <FormItem
                                    name="async"
                                    label="异步状态"
                                >
                                    <Checkbox.Group
                                        options={options}
                                        onChange={_updateLoopAsync}
                                    />
                                </FormItem>
                                {
                                    loopInstanceForm.asyncAfter || loopInstanceForm.asyncBefore ?
                                        <FormItem
                                            name="timeCycle"
                                            label="重试周期"
                                        >
                                            <Input autoComplete='off' onChange={_updateLoopTimeCycle} />
                                        </FormItem> : null
                                } */}

                </> : null
          }
        </Form>
      </div>
  )
}

</script>
