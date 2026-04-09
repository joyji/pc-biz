<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Checkbox, Form} from 'ant-design-vue'
import UserTask from './task-components/UserTask'
import ScriptTask from './task-components/ScriptTask'
import ReceiveTask from './task-components/ReceiveTask'
import {ref} from 'vue'

const checkboxOptions = [{
  label: '异步前',
  value: 'asyncBefore'
}, {
  label: '异步后',
  value: 'asyncAfter'
}
]

const props = defineProps({
  id: String,
  type: String
})

const state = reactive({
  taskConfigForm: {
    asyncAfter: false,
    asyncBefore: false,
    exclusive: false
  },
  taskComp: <UserTask/>,
  options: checkboxOptions
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
_this.formRef = ref(null)
_this.installComponent = {
  UserTask: <UserTask/>, // 用户任务配置
  ScriptTask: <ScriptTask/>, // 脚本任务配置
  ReceiveTask: <ReceiveTask/> // 消息接受任务
}
_this.retFormValues = null

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _initTask(props.type)
  }
})

onMounted(() => {
  _initTask(props.type)
})

const _initTask = (type) => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  const asyncBefore = _this.bpmnElement?.businessObject?.asyncBefore
  const asyncAfter = _this.bpmnElement?.businessObject?.asyncAfter
  const exclusive = _this.bpmnElement?.businessObject?.exclusive
  const comp = _this.installComponent[type]
  const taskConfigForm = {
    asyncBefore,
    asyncAfter,
    exclusive
  }
  const arr = []
  const options = _this.cloneDeep(state.options)
  if (asyncBefore || asyncAfter) {
    if (!options.some(opt => opt.value === 'exclusive')) {
      options.push({label: '排除', value: 'exclusive'})
    }
  }
  Object.entries(taskConfigForm).forEach(item => {
    if (item[1] && _this.bpmnElement.type.includes(type)) {
      arr.push(item[0])
    }
  })
  state.taskConfigForm = taskConfigForm
  state.taskComp = comp
  state.options = options
  const ret = _this.retFormValues || {}
  formState.async = arr
  Object.keys(ret).forEach((key) => {
    formState[key] = ret[key]
  })
}

const _changeTaskAsync = (values) => {
  const asyncBefore = values.includes('asyncBefore')
  const asyncAfter = values.includes('asyncAfter')
  const exclusive = values.includes('exclusive')
  if (asyncAfter || asyncBefore) {
    const options = _this.cloneDeep(state.options)
    const taskConfigForm = {
      asyncAfter,
      asyncBefore,
      exclusive
    }
    if (!options.some(opt => opt.value === 'exclusive')) {
      options.push({label: '排除', value: 'exclusive'})
    }
    window.bpmnInstances.modeling.updateProperties(window.bpmnInstances.bpmnElement, {
      ...taskConfigForm
    })
    state.options = options
    state.taskConfigForm = taskConfigForm
  } else {
    let taskConfigForm = _this.cloneDeep(state.taskConfigForm)
    taskConfigForm = {...taskConfigForm, exclusive: false}
    state.options = options
    state.taskConfigForm = taskConfigForm
    window.bpmnInstances.modeling.updateProperties(window.bpmnInstances.bpmnElement, {
      ...taskConfigForm
    })
  }
}

const _getFormInstance = () => {
  return formState
}
const _getInnerFormValue = (value) => {
  _this.retFormValues = value
}

const render = () => {
  const {prefix = 'ro', id} = props
  const {options, taskComp} = state
  return (
      <div class={`${prefix}-element-task`}>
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
          <FormItem label="异步延续" name="async">
            <Checkbox.Group options={options} onChange={_changeTaskAsync} value={formState.async}/>
          </FormItem>
          {taskComp && h(taskComp, {id, getFormInstance: _getFormInstance, getInnerFormValue: _getInnerFormValue})}
        </Form>
      </div>
  )
}

</script>
