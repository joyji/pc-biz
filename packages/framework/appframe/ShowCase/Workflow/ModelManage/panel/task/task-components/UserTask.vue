<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Input, Select} from 'ant-design-vue'

const {Option} = Select

const mockData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const props = defineProps({
  id: String,
  getInnerFormValue: Function,
  getFormInstance: Function
})

const state = reactive({
  userTaskForm: {}
})

const _this = getCurrentInstance().proxy
_this.defaultTaskForm = {
  assignee: '',
  candidateUsers: [],
  candidateGroups: [],
  dueDate: '',
  followUpdate: '',
  priority: ''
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
  const userTaskForm = _this.cloneDeep(state.userTaskForm)
  for (const key in _this.defaultTaskForm) {
    let value
    if (key === 'candidateUsers' || key === 'candidateGroups') {
      value = _this.bpmnElement?.businessObject[key] ? _this.bpmnElement.businessObject[key].split(',') : []
    } else {
      value = _this.bpmnElement?.businessObject[key] || _this.defaultTaskForm[key]
    }
    userTaskForm[key] = value
  }
  props.getInnerFormValue(userTaskForm)
  state.userTaskForm = userTaskForm
}

const _handleChange = (key) => {
  if (!_this.instance) {
    _this.instance = props.getFormInstance()
  }
  const {async, ...values} = _this.instance
  _updateTask(key, values)
}

const _updateTask = (key, values) => {
  const taskAttr = Object.create(null)
  if (key === 'candidateUsers' || key === 'candidateGroups') {
    taskAttr[key] = values[key] && values[key].length ? values[key].join() : null
  } else {
    taskAttr[key] = values[key] || null
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, taskAttr)
  state.userTaskForm = values
}

const render = () => {
  return (
      <>
        <FormItem label="处理用户" name="assignee">
          <Select onChange={() => _handleChange('assignee')}>
            {
              mockData.map(item => (
                  <Option key={`user${item}`} value={`user${item}`}>用户{item}</Option>
              ))
            }
          </Select>
        </FormItem>
        <FormItem label="候选用户" name="candidateUsers">
          <Select mode='multiple' showArrow onChange={() => _handleChange('candidateUsers')}>
            {
              mockData.map(item => (
                  <Option key={`user${item}`} value={`user${item}`}>用户{item}</Option>
              ))
            }
          </Select>
        </FormItem>
        <FormItem label="候选分组" name="candidateGroups">
          <Select mode='multiple' showArrow onChange={() => _handleChange('candidateGroups')}>
            {
              mockData.map(item => (
                  <Option key={`group${item}`} value={`group${item}`}>分组{item}</Option>
              ))
            }
          </Select>
        </FormItem>
        <FormItem label="到期时间" name="dueDate">
          <Input autoComplete='off' onChange={() => _handleChange('dueDate')}/>
        </FormItem>
        <FormItem label="跟踪时间" name="followUpdate">
          <Input autoComplete='off' onChange={() => _handleChange('followUpdate')}/>
        </FormItem>
        <FormItem label="优先级" name="priority">
          <Input autoComplete='off' onChange={() => _handleChange('priority')}/>
        </FormItem>
      </>
  )
}

</script>
