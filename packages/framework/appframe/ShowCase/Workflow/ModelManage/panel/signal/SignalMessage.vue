<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Divider, Form, Input, Modal, Table} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  id: String
})

const state = reactive({
  signalList: [],
  messageList: [],
  modelVisible: false,
  modelType: '',
  modelObjectForm: {}
})

const formState = reactive({})

_this.formRef = ref(null)
_this.mscolumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '消息ID',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '消息名称',
    dataIndex: 'name',
    key: 'name'
  }
]
_this.sgcolumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '信号ID',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '信号名称',
    dataIndex: 'name',
    key: 'name'
  }
]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _initDataList()
  }
})

onMounted(() => {
  _initDataList()
})

const _initDataList = () => {
  _this.rootElements = window.bpmnInstances.modeler.getDefinitions().rootElements
  _this.messageIdMap = {}
  _this.signalIdMap = {}
  _this.messageList = []
  _this.signalList = []
  _this.rootElements.forEach(el => {
    if (el.$type === 'bpmn:Message') {
      _this.messageIdMap[el.id] = true
      _this.messageList.push({...el})
    }
    if (el.$type === 'bpmn:Signal') {
      _this.signalIdMap[el.id] = true
      _this.signalList.push({...el})
    }
  })
  state.messageList = _this.messageList
  state.signalList = _this.signalList
}

const _createEvent = (type) => {
  formState.messageid = ''
  formState.messagename = ''
  formState.signalid = ''
  formState.signalname = ''
  state.modelVisible = true
  state.modelObjectForm = {}
  state.modelType = type
}

const _handleOK = () => {
  state.modelVisible = false
  state.modelObjectForm = _this.cloneDeep(formState)
  formState.messageid = ''
  formState.messagename = ''
  formState.signalid = ''
  formState.signalname = ''
  _addNewObject()
}

const _handleCancel = () => {
  formState.messageid = ''
  formState.messagename = ''
  formState.signalid = ''
  formState.signalname = ''
  state.modelVisible = false
}

const _handleChange = (value, key) => {
  formState[key] = value
}

const _addNewObject = () => {
  const {modelType, modelObjectForm} = state
  const obj = {
    id: modelObjectForm[`${modelType}id`],
    name: modelObjectForm[`${modelType}name`]
  }
  if (modelType === 'message') {
    if (_this.messageIdMap[obj.id]) {
      return _this.$Message.error('该消息已存在，请修改id后重新保存')
    }
    const messageRef = window.bpmnInstances.moddle.create('bpmn:Message', obj)
    _this.rootElements.push(messageRef)
  } else {
    if (_this.signalIdMap[obj.id]) {
      return _this.$Message.error('该信号已存在，请修改id后重新保存')
    }
    const signalRef = window.bpmnInstances.moddle.create('bpmn:Signal', obj)
    _this.rootElements.push(signalRef)
  }
  _initDataList()
}

const render = () => {
  const {prefix = 'ro'} = props
  const {messageList, signalList, modelType, modelVisible, modelObjectForm} = state
  const type = modelType === 'message' ? '消息' : '信号'
  const msStyle = modelType === 'message' ? '' : 'none'
  const sgStyle = modelType === 'signal' ? '' : 'none'
  return (
      <div class={`${prefix}-signal-message`} ref={inst => _this.container = inst}>
        <div class={`${prefix}-signal-message-group`}>
          <span>消息列表</span>
          <Button type='primary' onClick={e => _createEvent('message')}><PlusOutlined/>创建新消息</Button>
        </div>
        <Table
            columns={_this.mscolumns}
            dataSource={messageList}
            size="small"
            bordered
            rowKey={record => record.id}
            pagination={false}
        />
        <Divider/>

        <div class={`${prefix}-signal-message-group`}>
          <span>信号列表</span>
          <Button type='primary' onClick={e => _createEvent('signal')}><PlusOutlined/>创建新信号</Button>
        </div>
        <Table
            columns={_this.sgcolumns}
            dataSource={signalList}
            size="small"
            bordered
            rowKey={record => record.id}
            pagination={false}
        />

        <Modal
            open={modelVisible}
            bodyStyle={{padding: '24px 100px'}}
            title={`创建${type}`}
            onOk={_handleOK}
            onCancel={_handleCancel}
            okText="保存"
            cancelText="取消"
            getContainer={() => _this.container}
        >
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
            <FormItem name={'messageid'} label={`${type}ID`} style={{display: msStyle}}>
              <Input size="small" autoComplete='off' onChange={e => _handleChange(e.target.value, 'messageid')}
                     value={formState.messageid}/>
            </FormItem>
            <FormItem name={'messagename'} label={`${type}名称`} style={{display: msStyle}}>
              <Input size="small" autoComplete='off' onChange={e => _handleChange(e.target.value, 'messagename')}
                     value={formState.messagename}/>
            </FormItem>
            <FormItem name={'signalid'} label={`${type}ID`} style={{display: sgStyle}}>
              <Input size="small" autoComplete='off' onChange={e => _handleChange(e.target.value, 'signalid')}
                     value={formState.signalid}/>
            </FormItem>
            <FormItem name={'signalname'} label={`${type}名称`} style={{display: sgStyle}}>
              <Input size="small" autoComplete='off' onChange={e => _handleChange(e.target.value, 'signalname')}
                     value={formState.signalname}/>
            </FormItem>
          </Form>
        </Modal>
      </div>

  )
}

</script>
