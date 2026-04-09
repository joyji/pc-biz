<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Divider, Drawer, Form, Input, Modal, Popconfirm, Select, Table} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'
import {getBpmnPrefix} from '../../utils'
import {ref} from 'vue'

const {Option} = Select

const props = defineProps({
  id: String
})

const state = reactive({
  fieldList: [],
  formFieldForm: {},
  formFieldIndex: -1, // 编辑中的字段， -1 为新增
  formFieldOptionIndex: -1, // 编辑中的字段配置项， -1 为新增
  drawerVisible: false,
  modalVisible: false,
  openModalTitile: '',
  fieldOptionForm: {}, // 当前激活的字段配置项数据
  fieldOptionType: '', // 当前激活的字段配置项弹窗 类型
  fieldEnumList: [], // 枚举值列表
  fieldConstraintsList: [], // 约束条件列表
  fieldPropertiesList: [] // 绑定属性列表
})

const formState = reactive({})

const _this = getCurrentInstance().proxy
const __prefix = getBpmnPrefix()
_this.formRef = ref(null)
_this.wrapRef = ref(null)
_this.modalForm = ref(null)
_this.fieldType = {
  long: '长整型',
  string: '字符串',
  boolean: '布尔类',
  date: '日期类',
  enum: '枚举类',
  custom: '自定义类型'
}
_this.columns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '字段名称',
    dataIndex: 'label',
    key: 'label'
  },
  {
    title: '字段类型',
    dataIndex: 'typeType',
    key: 'typeType',
    customRender: ({text, record, index}) =>
        record.typeType === 'custom' ? record.type : _this.fieldType[record.typeType]
  },
  {
    title: '默认值',
    dataIndex: 'defaultValue',
    key: 'defaultValue'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _openFieldForm(record, index)}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeField(record, index)}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]
_this.enumColumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '枚举值编号',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '枚举值名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _openFieldOptionForm(record, index, 'enum')}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeFieldOptionItem(record, index, 'enum')}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]
_this.cstColumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '约束名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '约束配置',
    dataIndex: 'config',
    key: 'config'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _openFieldOptionForm(record, index, 'constraint')}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeFieldOptionItem(record, index, 'constraint')}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]
_this.propColumns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '属性编号',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '属性值',
    dataIndex: 'value',
    key: 'value'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customRender: ({text, record, index}) => <>
      <a onClick={() => _openFieldOptionForm(record, index, 'property')}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeFieldOptionItem(record, index, 'property')}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    resetFormList()
  }
})

onMounted(() => {
  resetFormList()
})

const _handleChange = (e) => {
  if (e.target) {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {formKey: e.target.value})
    formState.formKey = e.target.value
  } else {
    window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.formData, {
      businessKey: e
    })
    formState.businessKey = e
  }
}

const resetFormList = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  const formKey = _this.bpmnElement.businessObject.formKey
  // 获取元素扩展属性 或者 创建扩展属性
  _this.elExtensionElements =
      _this.bpmnElement.businessObject.get('extensionElements') || window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {values: []})
  // 获取元素表单配置 或者 创建新的表单配置
  _this.formData =
      _this.elExtensionElements.values.filter(ex => ex.$type === `${__prefix}:FormData`)?.[0] ||
      window.bpmnInstances.moddle.create(`${__prefix}:FormData`, {fields: []})

  // 业务标识 businessKey， 绑定在 formData 中
  const businessKey = _this.formData.businessKey

  // 保留剩余扩展元素，便于后面更新该元素对应属性
  _this.otherExtensions = _this.elExtensionElements.values.filter(ex => ex.$type !== `${__prefix}:FormData`)

  // 复制原始值，填充表格
  const fieldList = _this.$utils.cloneDeep(_this.formData.fields || [])
  fieldList.forEach(fl => {
    if (!_this.fieldType[fl.type]) {
      fl.typeType = 'custom'
    } else {
      fl.typeType = fl.type
      delete fl.type
    }
  })
  // 更新元素扩展属性，避免后续报错
  updateElementExtensions()
  formState.formKey = formKey
  formState.businessKey = businessKey
  state.fieldList = fieldList
}

const updateElementExtensions = () => {
  // 更新回扩展元素
  const newElExtensionElements = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.otherExtensions.concat(_this.formData)
  })
  // 更新到元素上
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: newElExtensionElements
  })
}

const _openFieldForm = (field, index) => {
  let formFieldForm, fieldEnumList, fieldConstraintsList, fieldPropertiesList
  if (index !== -1) {
    const FieldObject = _this.formData.fields[index]
    formFieldForm = _this.$utils.cloneDeep(field)
    // 设置自定义类型
    if (field.typeType !== 'custom') {
      const {type, ...ret} = formFieldForm
      formFieldForm = {...ret}
    }
    // 初始化枚举值列表
    field.typeType === 'enum' && (fieldEnumList = _this.$utils.cloneDeep(FieldObject?.values || []))
    // 初始化约束条件列表
    fieldConstraintsList = _this.$utils.cloneDeep(FieldObject?.validation?.constraints || [])
    // 初始化自定义属性列表
    fieldPropertiesList = _this.$utils.cloneDeep(FieldObject?.properties?.values || [])
  } else {
    formFieldForm = {}
    // 初始化枚举值列表
    fieldEnumList = []
    // 初始化约束条件列表
    fieldConstraintsList = []
    // 初始化自定义属性列表
    fieldPropertiesList = []
  }
  state.drawerVisible = true
  state.formFieldIndex = index
  state.formFieldForm = formFieldForm
  state.fieldEnumList = fieldEnumList
  state.fieldConstraintsList = fieldConstraintsList
  state.fieldPropertiesList = fieldPropertiesList
}

const _removeField = (field, index) => {
  const fieldList = _this.$utils.cloneDeep(state.fieldList)
  fieldList.splice(index, 1)
  _this.formData.fields.splice(index, 1)
  updateElementExtensions()
  state.fieldList = fieldList
}

const _onClose = () => {
  state.drawerVisible = false
}

const _handleInnerChange = (value, key) => {
  state.formFieldForm[key] = value
}

const _openFieldOptionForm = (option, index, type) => {
  let fieldOptionForm
  if (type === 'property') {
    fieldOptionForm = option ? _this.$utils.cloneDeep(option) : {}
    state.openModalTitile = '属性配置'
    state.fieldOptionType = type
    state.formFieldOptionIndex = index
    state.modalVisible = true
    state.fieldOptionForm = fieldOptionForm
    return
  }
  if (type === 'enum') {
    fieldOptionForm = option ? _this.$utils.cloneDeep(option) : {}
    state.openModalTitile = '枚举值配置'
    state.fieldOptionType = type
    state.formFieldOptionIndex = index
    state.modalVisible = true
    state.fieldOptionForm = fieldOptionForm
    return
  }
  fieldOptionForm = option ? _this.$utils.cloneDeep(option) : {}
  state.openModalTitile = '约束条件配置'
  state.fieldOptionType = type
  state.formFieldOptionIndex = index
  state.modalVisible = true
  state.fieldOptionForm = fieldOptionForm
}

const _removeFieldOptionItem = (option, index, type) => {
  const fieldPropertiesList = _this.$utils.cloneDeep(state.fieldPropertiesList)
  const fieldConstraintsList = _this.$utils.cloneDeep(state.fieldConstraintsList)
  const fieldEnumList = _this.$utils.cloneDeep(state.fieldEnumList)
  if (type === 'property') {
    fieldPropertiesList.splice(index, 1)
    return state.fieldPropertiesList = fieldPropertiesList
  }
  if (type === 'enum') {
    fieldEnumList.splice(index, 1)
    return state.fieldEnumList = fieldEnumList
  }
  fieldConstraintsList.splice(index, 1)
  statusbar.fieldConstraintsList = fieldConstraintsList
}

const _handleModalFormChange = (value, key) => {
  state.fieldOptionForm[key] = value
}

const _saveModal = () => {
  const {formFieldOptionIndex, fieldOptionType, fieldOptionForm} = state
  const fieldPropertiesList = _this.$utils.cloneDeep(state.fieldPropertiesList)
  const fieldConstraintsList = _this.$utils.cloneDeep(state.fieldConstraintsList)
  const fieldEnumList = _this.$utils.cloneDeep(state.fieldEnumList)
  if (formFieldOptionIndex === -1) {
    if (fieldOptionType === 'property') {
      fieldPropertiesList.push(fieldOptionForm)
    }
    if (fieldOptionType === 'constraint') {
      fieldConstraintsList.push(fieldOptionForm)
    }
    if (fieldOptionType === 'enum') {
      fieldEnumList.push(fieldOptionForm)
    }
  } else {
    fieldOptionType === 'property' && fieldPropertiesList.splice(formFieldOptionIndex, 1, fieldOptionForm)
    fieldOptionType === 'constraint' && fieldConstraintsList.splice(formFieldOptionIndex, 1, fieldOptionForm)
    fieldOptionType === 'enum' && fieldEnumList.splice(formFieldOptionIndex, 1, fieldOptionForm)
  }
  state.modalVisible = false
  state.fieldOptionForm = {}
  state.fieldPropertiesList = fieldPropertiesList
  state.fieldConstraintsList = fieldConstraintsList
  state.fieldEnumList = fieldEnumList
}

const _saveField = () => {
  const {fieldPropertiesList, fieldConstraintsList, fieldEnumList, formFieldIndex, formFieldForm} = state
  const {id, type, label, defaultValue, datePattern, typeType} = formFieldForm
  const fieldList = _this.$utils.cloneDeep(state.fieldList)
  const Field = window.bpmnInstances.moddle.create(`${__prefix}:FormField`, {
    id,
    label,
    type: typeType === 'custom' ? type : typeType
  })
  defaultValue && (Field.defaultValue = defaultValue)
  datePattern && (Field.datePattern = datePattern)
  // 构建属性
  if (fieldPropertiesList && fieldPropertiesList.length) {
    const fieldPropertyList = fieldPropertiesList.map(fp => {
      return window.bpmnInstances.moddle.create(`${__prefix}:Property`, {id: fp.id, value: fp.value})
    })
    Field.properties = window.bpmnInstances.moddle.create(`${__prefix}:Properties`, {
      values: fieldPropertyList
    })
  }
  // 构建校验规则
  if (fieldConstraintsList && fieldConstraintsList.length) {
    const fieldConstraintList = fieldConstraintsList.map(fc => {
      return window.bpmnInstances.moddle.create(`${__prefix}:Constraint`, {name: fc.name, config: fc.config})
    })
    Field.validation = window.bpmnInstances.moddle.create(`${__prefix}:Validation`, {
      constraints: fieldConstraintList
    })
  }
  // 构建枚举值
  if (fieldEnumList && fieldEnumList.length) {
    Field.values = fieldEnumList.map(fe => {
      return window.bpmnInstances.moddle.create(`${__prefix}:Value`, {name: fe.name, id: fe.id})
    })
  }
  // 更新数组 与 表单配置实例
  if (formFieldIndex === -1) {
    fieldList.push(formFieldForm)
    _this.formData.fields.push(Field)
  } else {
    fieldList.splice(formFieldIndex, 1, formFieldForm)
    _this.formData.fields.splice(formFieldIndex, 1, Field)
  }
  updateElementExtensions()
  state.drawerVisible = false
  state.fieldList = fieldList
}

const render = () => {
  const {prefix = 'ro'} = props
  const {
    fieldList, drawerVisible, formFieldForm, fieldEnumList, fieldConstraintsList,
    fieldPropertiesList, modalVisible, openModalTitile, fieldOptionType, fieldOptionForm
  } = state
  return (
      <div class={`${prefix}-element-form`} ref={inst => _this.container = inst}>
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
          <FormItem label="表单标识" name="formKey">
            <Input autoComplete='off' onChange={_handleChange} value={formState.formKey}/>
          </FormItem>
          <FormItem label="业务标识" name="businessKey">
            <Select placeholder="请选择" onChange={_handleChange} value={formState.businessKey}>
              {
                fieldList.map(item => {
                  return <Option key={item.id} value={item.id}>{item.label}</Option>
                })
              }
              <Option value="">无</Option>
            </Select>
          </FormItem>
          <Divider>表单字段</Divider>
          <Table
              columns={_this.columns}
              dataSource={fieldList}
              bordered
              size='small'
              rowKey={record => Math.uuid()}
              pagination={false}
          />
          <Button class={`${prefix}-element-form-add`}
                  type="primary"
                  onClick={() => _openFieldForm(null, -1)}
          >
            <PlusOutlined/>添加字段
          </Button>
        </Form>
        <Drawer
            title="字段配置"
            open={drawerVisible}
            onClose={_onClose}
            getContainer={() => _this.container}
            width={440}
            destroyOnClose={true}
        >
          <Form
              ref={inst => _this.wrapRef = inst}
              labelCol={{
                span: 4
              }}
              wrapperCol={{
                span: 20
              }}
              size="small"
          >
            <FormItem name="id" label="字段ID">
              <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'id')}
                     value={formFieldForm.id}/>
            </FormItem>
            <FormItem name="typeType" label="类型" placeholder="请选择字段类型">
              <Select onChange={e => _handleInnerChange(e, 'typeType')} value={formFieldForm.typeType}>
                {
                  Object.entries(_this.fieldType).map(item => (
                      <Option key={item[0]} value={item[0]}>{item[1]}</Option>
                  ))
                }
              </Select>
            </FormItem>
            {
              formFieldForm.typeType === 'custom'
                  ? <FormItem name='type' label='类型名称'>
                    <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'type')}
                           value={formFieldForm.type}/>
                  </FormItem>
                  : null
            }
            <FormItem name='label' label='名称'>
              <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'label')}
                     value={formFieldForm.label}/>
            </FormItem>
            {
              formFieldForm.typeType === 'date'
                  ? <FormItem name='datePattern' label='时间格式'>
                    <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'datePattern')}
                           value={formFieldForm.datePattern}/>
                  </FormItem>
                  : null
            }
            <FormItem name='defaultValue' label='默认值'>
              <Input autoComplete='off' onChange={e => _handleInnerChange(e.target.value, 'defaultValue')}
                     value={formFieldForm.defaultValue}/>
            </FormItem>
            {
              formFieldForm.typeType === 'enum'
                  ? <>
                    <Divider/>
                    <div class='drawer-table-header'>
                      <span>枚举值列表</span>
                      <Button type='primary' onClick={() => _openFieldOptionForm(null, -1, 'enum')}>
                        <PlusOutlined/>添加枚举值
                      </Button>
                    </div>
                    <Table
                        columns={_this.enumColumns}
                        dataSource={fieldEnumList}
                        bordered
                        size='small'
                        rowKey={record => Math.uuid()}
                        pagination={false}
                    />
                  </>
                  : null
            }
            <Divider/>
            <div class='drawer-table-header'>
              <span>约束条件列表</span>
              <Button type='primary' onClick={() => _openFieldOptionForm(null, -1, 'constraint')}>
                <PlusOutlined/>添加约束
              </Button>
            </div>
            <Table
                columns={_this.cstColumns}
                dataSource={fieldConstraintsList}
                bordered
                size='small'
                rowKey={record => Math.uuid()}
                pagination={false}
            />
            <Divider/>
            <div class='drawer-table-header'>
              <span>字段属性列表</span>
              <Button type='primary' onClick={() => _openFieldOptionForm(null, -1, 'property')}>
                <PlusOutlined/>添加属性
              </Button>
            </div>
            <Table
                columns={_this.propColumns}
                dataSource={fieldPropertiesList}
                bordered
                size='small'
                rowKey={record => Math.uuid()}
                pagination={false}
            />
            <div class='drawer-btn-group'>
              <Button type='primary' onClick={_onClose}>取消</Button>
              <Button htmlType='submit' type='primary' onClick={_saveField}>保存</Button>
            </div>
          </Form>
        </Drawer>
        <Modal
            title={openModalTitile}
            open={modalVisible}
            okText="确定"
            cancelText="取消"
            onCancel={() => state.modalVisible = false}
            onOk={_saveModal}
            getContainer={() => _this.container}
            destroyOnClose={true}
        >
          <Form
              ref={inst => _this.modalForm = inst}
              labelCol={{
                span: 4
              }}
              wrapperCol={{
                span: 20
              }}
              size="small"
              model={fieldOptionForm}
          >
            {
              fieldOptionType !== 'constraint'
                  ? <FormItem label="编号/ID" name="id">
                    <Input autoComplete='off' onChange={e => _handleModalFormChange(e.target.value, 'id')}
                           value={fieldOptionForm.id}/>
                  </FormItem>
                  : null
            }
            {
              fieldOptionType !== 'property'
                  ? <FormItem label="名称" name="name">
                    <Input autoComplete='off' onChange={e => _handleModalFormChange(e.target.value, 'name')}
                           value={fieldOptionForm.name}/>
                  </FormItem>
                  : null
            }
            {
              fieldOptionType === 'constraint'
                  ? <FormItem label="配置" name="config">
                    <Input autoComplete='off' onChange={e => _handleModalFormChange(e.target.value, 'config')}
                           value={fieldOptionForm.config}/>
                  </FormItem>
                  : null
            }
            {
              fieldOptionType === 'property'
                  ? <FormItem label="值" name="value">
                    <Input autoComplete='off' onChange={e => _handleModalFormChange(e.target.value, 'value')}
                           value={fieldOptionForm.value}/>
                  </FormItem>
                  : null
            }
          </Form>

        </Modal>
      </div>
  )
}

</script>
