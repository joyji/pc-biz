<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Form, Input, message, Modal, Select} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'
import {ref} from 'vue'

const {Option} = Select

const messageMap = {}

const props = defineProps({
  id: String,
  getInnerFormValue: Function,
  getFormInstance: Function
})
messageMap['-1'] = '无' // 添加一个空对象，保证可以取消原消息绑定

const state = reactive({
  newMessageForm: {},
  visible: false,
  messageMap
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
_this.innerRef = ref(null)
_this.bindMessageId = ''
_this.instance = null
_this.bpmnMessageRefsMap = Object.create(null)
_this.bpmnRootElements = window.bpmnInstances.modeler.getDefinitions().rootElements
_this.bpmnRootElements
    .filter(el => el.$type === 'bpmn:Message')
    .forEach(m => {
      _this.bpmnMessageRefsMap[m.id] = m
      messageMap[m.id] = m.name
    })

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _getBindMessage()
  }
})

onMounted(() => {
  _getBindMessage()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
  _this.instance = null
})

const _getBindMessage = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.bindMessageId = _this.bpmnElement.businessObject?.messageRef?.id || '-1'
  _this.instance && (_this.instance.messageRef = _this.bindMessageId)
}

const _openMessage = () => {
  state.visible = true
  state.newMessageForm = {}
}

const _createNewMessage = () => {
  const messageMap = _this.cloneDeep(state.messageMap)
  const newMessageForm = _this.cloneDeep(formState)
  if (messageMap[newMessageForm.id]) {
    message.error('该消息已存在,请修改id后重新保存')
    return
  }
  const newMessage = window.bpmnInstances.moddle.create('bpmn:Message', newMessageForm)
  _this.bpmnRootElements.push(newMessage)
  messageMap[newMessageForm.id] = newMessageForm.name
  _this.bpmnMessageRefsMap[newMessageForm.id] = newMessage
  state.newMessageForm = newMessage
  state.messageMap = messageMap
  state.visible = false
}

const _updateTaskMessage = (messageId) => {
  if (messageId === '-1') {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      messageRef: null
    })
  } else {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      messageRef: _this.bpmnMessageRefsMap[messageId]
    })
  }
}

const render = () => {
  const {prefix = 'ro'} = props
  const {messageMap, visible} = state
  if (!_this.instance) {
    _this.instance = props.getFormInstance()
  }
  return (
      <>
        <FormItem name="messageRef" label="消息实例">
          <Select onChange={_updateTaskMessage}>
            {Object.keys(messageMap).map(item => (
                <Option value={item} key={item}>{messageMap[item]}</Option>
            ))}
          </Select>
        </FormItem>
        <Button class='receive-task-btn-add' type="primary" onClick={_openMessage}><PlusOutlined/> 添加实例</Button>
        <Modal
            open={visible}
            title="创建新消息"
            footer={<Button type='primary' onClick={_createNewMessage}>确定</Button>}
            getContainer={() => document.querySelector(`.${prefix}-element-task`)}
        >
          <Form
              ref={inst => _this.innerRef = inst}
              labelCol={{
                span: 4
              }}
              wrapperCol={{
                span: 20
              }}
              size="small"
          >
            <FormItem name="id" label="消息ID">
              <Input autoComplete='off' value={formState.id}/>
            </FormItem>
            <FormItem name="name" label="消息名称">
              <Input autoComplete='off' value={formState.name}/>
            </FormItem>
          </Form>
        </Modal>
      </>
  )
}

</script>
