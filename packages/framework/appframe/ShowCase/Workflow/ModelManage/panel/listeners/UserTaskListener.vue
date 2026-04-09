<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Divider, Drawer, Form, Input, Modal, Popconfirm, Select, Table} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'
import {eventType, fieldType, initListenerForm, initListenerType, listenerType} from './init'
import {createListenerObject, getBpmnPrefix, updateElementExtensions} from '../../utils'
import {ref} from 'vue'

const {Option} = Select

const props = defineProps({
  id: String,
  type: String
})

const state = reactive({
  drawerVisible: false,
  modalVisible: false,
  elementListenersList: [], // 监听器列表
  listenerForm: {}, // 监听器详情表单,
  fieldsListOfListener: [],
  listenerFieldForm: {}, // 监听器 注入字段 详情表单
  editingListenerIndex: -1, // 监听器所在下标，-1 为新增,
  editingListenerFieldIndex: -1, // 字段所在下标，-1 为新增
  listenerTypeObject: listenerType,
  listenerEventTypeObject: eventType,
  fieldTypeObject: fieldType
})

const _this = getCurrentInstance().proxy
_this.formRef = ref(null)
_this.innerFormRef = ref(null)
const __prefix = getBpmnPrefix()
_this.columns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '事件类型',
    dataIndex: 'event',
    key: 'event',
    customRender: ({text, record, index}) => state.listenerEventTypeObject[record.event]
  },
  {
    title: '事件id',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '监听器类型',
    dataIndex: 'listenerType',
    key: 'listenerType',
    customRender: ({text, record, index}) => state.listenerTypeObject[record.listenerType]
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _openListener(record, index)}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeListener(record, index)}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]
_this.innerColumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '字段名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '字段类型',
    dataIndex: 'fieldType',
    key: 'fieldType',
    customRender: ({text, record, index}) => state.fieldTypeObject[record.fieldType]
  },
  {
    title: '字段值/表达式',
    dataIndex: 'value',
    key: 'value',
    customRender: ({text, record, index}) => (record.string || record.expression)
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _hanldeModalVisible(true, 'edit', record, index)}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeListenerField(record, index)}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    resetListenersList()
  }
})

onMounted(() => {
  resetListenersList()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
})

const resetListenersList = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.otherExtensionList = []
  _this.bpmnElementListeners = _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex =>
      ex.$type === `${__prefix}:TaskListener`) ?? []
  const elementListenersList = _this.bpmnElementListeners.map(listener => initListenerType(listener))
  state.elementListenersList = elementListenersList
}

const _openListener = (listener, index) => {
  let listenerForm = {};
  let editingListenerIndex = -1;
  let fieldsListOfListener = []
  if (listener) {
    listenerForm = initListenerForm(listener)
    editingListenerIndex = index
  }
  if (listener && listener.fields) {
    fieldsListOfListener = listener.fields.map(field => ({
      ...field,
      fieldType: field.string ? 'string' : 'expression'
    }))
  } else {
    listenerForm.fields = []
  }

  state.drawerVisible = true
  state.listenerForm = listenerForm
  state.editingListenerIndex = editingListenerIndex
  state.fieldsListOfListener = fieldsListOfListener
}

const _removeListener = (listener, index) => {
  const elementListenersList = _this.cloneDeep(state.elementListenersList)
  elementListenersList.splice(index, 1)
  _this.bpmnElementListeners.splice(index, 1)
  updateElementExtensions(_this.bpmnElement, _this.otherExtensionList.concat(_this.bpmnElementListeners))
  state.elementListenersList = elementListenersList
}

const _removeListenerField = (listener, index) => {
  const fieldsListOfListener = _this.cloneDeep(state.fieldsListOfListener)
  const listenerForm = _this.cloneDeep(state.listenerForm)
  fieldsListOfListener.splice(index, 1)
  listenerForm.fields.splice(index, 1)
  state.fieldsListOfListener = fieldsListOfListener
  state.listenerForm = listenerForm
}

const _onClose = () => {
  state.drawerVisible = false
}

const _handleChange = (value, key) => {
  state.listenerForm[key] = value
}

const _handleInnerChange = (value, key) => {
  state.listenerFieldForm[key] = value
}

const _saveListenerField = (values) => {
  const {editingListenerFieldIndex} = state
  const listenerFieldForm = _this.cloneDeep(values)
  const fieldsListOfListener = _this.cloneDeep(state.fieldsListOfListener)
  const listenerForm = _this.cloneDeep(state.listenerForm)
  if (editingListenerFieldIndex === -1) {
    fieldsListOfListener.push(listenerFieldForm)
    listenerForm.fields.push(listenerFieldForm)
  } else {
    fieldsListOfListener.splice(editingListenerFieldIndex, 1, listenerFieldForm)
    listenerForm.fields.splice(editingListenerFieldIndex, 1, listenerFieldForm)
  }
  state.fieldsListOfListener = fieldsListOfListener
  state.listenerFieldForm = listenerFieldForm
  state.listenerForm = listenerForm
  state.modalVisible = false
}

const _hanldeModalVisible = (flag, type, field, i) => {
  if (type === 'save') {
    _this.innerFormRef.validateFields().then(values => {
      _saveListenerField(values)
    }).catch(err => {
      // console.log(err)
      state.modalVisible = true
    })
  } else if (type === 'edit') {
    state.modalVisible = flag
    state.editingListenerFieldIndex = i
    state.listenerFieldForm = field
  } else {
    state.modalVisible = flag
    state.listenerFieldForm = {}
    state.editingListenerFieldIndex = -1
  }
}

const _onFinish = (values) => {
  const {listenerForm, editingListenerIndex} = state
  const elementListenersList = _this.cloneDeep(state.elementListenersList)
  const listenerObject = createListenerObject(listenerForm, false, __prefix)
  if (editingListenerIndex === -1) {
    _this.bpmnElementListeners.push(listenerObject)
    elementListenersList.push(listenerForm)
  } else {
    _this.bpmnElementListeners.splice(editingListenerIndex, 1, listenerObject)
    elementListenersList.splice(editingListenerIndex, 1, listenerForm)
  }

  // 保存其他配置
  _this.otherExtensionList = _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex => ex.$type !== `${__prefix}:ExecutionListener`) ?? []
  updateElementExtensions(_this.bpmnElement, _this.otherExtensionList.concat(_this.bpmnElementListeners))
  state.elementListenersList = elementListenersList
  state.drawerVisible = false
}

const render = () => {
  const {prefix = 'ro'} = props
  const {
    drawerVisible,
    modalVisible,
    elementListenersList,
    listenerForm,
    fieldsListOfListener,
    listenerFieldForm
  } = state
  return (
      <div class={`${prefix}-element-listeners`} ref={inst => _this.container = inst}>
        <Table
            columns={_this.columns}
            dataSource={elementListenersList}
            bordered
            size='small'
            rowKey={record => Math.uuid()}
            pagination={false}
        />

        <Button class={`${prefix}-element-listeners-add`}
                type="primary"
                onClick={() => _openListener(null)}
        >
          <PlusOutlined/>添加监听器
        </Button>
        <Drawer
            title="执行监听器"
            open={drawerVisible}
            onClose={_onClose}
            getContainer={() => _this.container}
            width={440}
            destroyOnClose={true}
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
              model={listenerForm}
              onFinish={_onFinish}
          >
            <FormItem name="event" label="事件类型"
                      rules={[{
                        required: true,
                        message: '请选择事件类型'
                      }]}
            >
              <Select onChange={e => _handleChange(e, 'event')} value={listenerForm.event}>
                <Option value="create">创建</Option>
                <Option value="assignment">指派</Option>
                <Option value="complete">完成</Option>
                <Option value="update">更新</Option>
                <Option value="delete">删除</Option>
                <Option value="timeout">超时</Option>
              </Select>
            </FormItem>
            <FormItem name="id" label="监听器ID"
                      rules={[{
                        required: true,
                        message: '监听器ID必输'
                      }]}
            >
              <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'id')} value={listenerForm.id}/>
            </FormItem>
            <FormItem name="listenerType" label="监听器类型"
                      rules={[{
                        required: true,
                        message: '请选择监听器类型'
                      }]}
            >
              <Select onChange={e => _handleChange(e, 'listenerType')} value={listenerForm.listenerType}>
                <Option value="classListener">Java类</Option>
                <Option value="expressionListener">表达式</Option>
                <Option value="delegateExpressionListener">代理表达式</Option>
                <Option value="scriptListener">脚本</Option>
              </Select>
            </FormItem>
            {
              listenerForm.listenerType === 'classListener'
                  ? <FormItem name="class" label="Java类"
                              rules={[{
                                required: true,
                                message: 'Java类必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'class')}
                           value={listenerForm.class}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.listenerType === 'expressionListener'
                  ? <FormItem name="expression" label="表达式"
                              rules={[{
                                required: true,
                                message: '表达式必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'expression')}
                           value={listenerForm.expression}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.listenerType === 'delegateExpressionListener'
                  ? <FormItem name="delegateExpression" label="代理表达式"
                              rules={[{
                                required: true,
                                message: '代理表达式必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'delegateExpression')}
                           value={listenerForm.delegateExpression}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.listenerType === 'scriptListener'
                  ? <FormItem name="scriptFormat" label="脚本格式"
                              rules={[{
                                required: true,
                                message: '脚本格式必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'scriptFormat')}
                           value={listenerForm.scriptFormat}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.listenerType === 'scriptListener'
                  ? <FormItem name="scriptType" label="脚本类型"
                              rules={[{
                                required: true,
                                message: '请选择脚本类型'
                              }]}
                  >
                    <Select onChange={e => _handleChange(e, 'scriptType')} value={listenerForm.scriptType}>
                      <Option value='inlineScript'>内联脚本</Option>
                      <Option value='externalScript'>外部脚本</Option>
                    </Select>
                  </FormItem>
                  : null
            }
            {
              listenerForm.scriptType === 'inlineScript'
                  ? <FormItem name="value" label="脚本内容"
                              rules={[{
                                required: true,
                                message: '脚本内容必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'value')}
                           value={listenerForm.value}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.scriptType === 'externalScript'
                  ? <FormItem name="resource" label="资源地址"
                              rules={[{
                                required: true,
                                message: '资源地址必输'
                              }]}
                  >
                    <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'resource')}
                           value={listenerForm.resource}/>
                  </FormItem>
                  : null
            }
            {
              listenerForm.event === 'timeout'
                  ? <>
                    <FormItem
                        name="eventDefinitionType"
                        label="定时器类型"
                    >
                      <Select onChange={e => _handleChange(e, 'eventDefinitionType')}
                              value={listenerForm.eventDefinitionType}>
                        <Option value="date">日期</Option>
                        <Option value="duration">持续时长</Option>
                        <Option value="cycle">循环</Option>
                        <Option value="null">无</Option>
                      </Select>
                    </FormItem>
                    {
                      !!listenerForm.eventDefinitionType && listenerForm.eventDefinitionType !== 'null'
                          ? <FormItem
                              name="eventTimeDefinitions"
                              label="定时器"
                              rules={[{
                                required: true,
                                message: '定时器必输'
                              }]}
                          >
                            <Input autoComplete='off' onChange={e => _handleChange(e.target.value, 'eventTimeDefinitions')}
                                   value={listenerForm.eventTimeDefinitions}/>
                          </FormItem>
                          : null
                    }
                  </>
                  : null
            }
            <Divider/>
            <div class='drawer-table-header'>
              <span>注入字段</span>
              <Button type='primary' onClick={() => _hanldeModalVisible(true)}>
                <PlusOutlined/>添加字段
              </Button>
            </div>
            <Table
                columns={_this.innerColumns}
                dataSource={fieldsListOfListener}
                bordered
                size='small'
                rowKey={record => Math.uuid()}
                pagination={false}
            />
            <div class='drawer-btn-group'>
              <Button type='primary' onClick={_onClose}>取消</Button>
              <Button htmlType='submit' type='primary'>保存</Button>
            </div>
            <Modal
                open={modalVisible}
                title="字段配置"
                onOk={() => _hanldeModalVisible(false, 'save')}
                onCancel={() => _hanldeModalVisible(false)}
                okText="确定"
                cancelText="取消"
                okButtonProps={{
                  htmlType: 'submit',
                  form: 'modalForm'
                }}
                getContainer={() => _this.container}
                destroyOnClose={true}
            >
              <Form
                  id="modalForm"
                  ref={inst => _this.innerFormRef = inst}
                  labelCol={{
                    span: 4
                  }}
                  wrapperCol={{
                    span: 20
                  }}
                  size="small"
                  model={listenerFieldForm}
              >
                <FormItem
                    name="name"
                    label="字段名称"
                    rules={[{
                      required: true,
                      message: '字段名称必输'
                    }]}
                >
                  <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'name')}
                         value={listenerFieldForm.name}/>
                </FormItem>
                <FormItem
                    name="fieldType"
                    label="字段类型"
                    rules={[{
                      required: true,
                      message: '请选择字段类型'
                    }]}
                >
                  <Select onChange={e => _handleInnerChange(e, 'fieldType')} value={listenerFieldForm.fieldType}>
                    <Option value="string">字符串</Option>
                    <Option value="expression">表达式</Option>
                  </Select>
                </FormItem>
                {
                  listenerFieldForm.fieldType === 'string'
                      ? <FormItem
                          name="string"
                          label="字段值"
                          rules={[{
                            required: true,
                            message: '字符值必输'
                          }]}
                      >
                        <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'string')}
                               value={listenerFieldForm.string}/>
                      </FormItem>
                      : null
                }
                {
                  listenerFieldForm.fieldType === 'expression'
                      ? <FormItem
                          name="expression"
                          label="表达式"
                          rules={[{
                            required: true,
                            message: '表达式必输'
                          }]}
                      >
                        <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'expression')}
                               value={listenerFieldForm.expression}/>
                      </FormItem>
                      : null
                }
              </Form>
            </Modal>
          </Form>
        </Drawer>
      </div>
  )
}

</script>
