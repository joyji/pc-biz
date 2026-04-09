<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Form, Input, Modal, Popconfirm, Table} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'
import {getBpmnPrefix} from '../../utils'
import {ref} from 'vue'

const props = defineProps({
  id: String
})

const state = reactive({
  elementPropertyList: [],
  propertyFormModelVisible: false,
  propertyForm: {},
  editingPropertyIndex: -1
})

const _this = getCurrentInstance().proxy
const __prefix = getBpmnPrefix()
_this.formRef = ref(null)
_this.columns = [
  {
    title: '序号',
    dataIndex: 'index',
    key: 'index',
    customRender: ({text, record, index}) => index + 1
  },
  {
    title: '属性名',
    dataIndex: 'name',
    key: 'name'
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
      <a onClick={() => _openAttributesForm(record, index)}>编辑</a>
      &nbsp;|&nbsp;
      <Popconfirm
          title="确认移除该字段吗"
          placement='topRight'
          okText='是'
          cancelText='否'
          onConfirm={() => _removeAttributesForm(record, index)}
      >
        <a class='remove'>移除</a>
      </Popconfirm>
    </>
  }
]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _resetAttributesList()
  }
})

onMounted(() => {
  _resetAttributesList()
})

const _resetAttributesList = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.otherExtensionList = [] // 其他扩展配置
  _this.bpmnElementProperties =
      _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex => {
        if (ex.$type !== `${__prefix}:Properties`) {
          _this.otherExtensionList.push(ex)
        }
        return ex.$type === `${__prefix}:Properties`
      }) ?? []

  // 保存所有的 扩展属性字段
  _this.bpmnElementPropertyList = _this.bpmnElementProperties.reduce((pre, current) => pre.concat(current.values), [])
  // 复制 显示
  const elementPropertyList = _this.cloneDeep(_this.bpmnElementPropertyList ?? [])
  state.elementPropertyList = elementPropertyList
}

const _openAttributesForm = (attr, index) => {
  const propertyForm = index === -1 ? {} : _this.cloneDeep(attr)
  state.propertyFormModelVisible = true
  state.editingPropertyIndex = index
  state.propertyForm = propertyForm
}

const _removeAttributesForm = (attr, index) => {
  const elementPropertyList = _this.cloneDeep(state.elementPropertyList)
  elementPropertyList.splice(index, 1)
  _this.bpmnElementPropertyList.splice(index, 1)
  // 新建一个属性字段的保存列表
  const propertiesObject = window.bpmnInstances.moddle.create(`${__prefix}:Properties`, {
    values: _this.bpmnElementPropertyList
  })
  _updateElementExtensions(propertiesObject)
  _resetAttributesList()
}

const _handleVisible = (flag) => {
  if (flag) {
    _saveAttribute()
  } else {
    state.propertyFormModelVisible = false
  }
}

const _handleInputChange = (value, key) => {
  propertyForm[key] = value
}

const _saveAttribute = () => {
  const {propertyForm, editingPropertyIndex} = state
  const {name, value} = propertyForm
  if (editingPropertyIndex !== -1) {
    window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.bpmnElementPropertyList[editingPropertyIndex], {
      name,
      value
    })
  } else {
    // 新建属性字段
    const newPropertyObject = window.bpmnInstances.moddle.create(`${__prefix}:Property`, {name, value})
    // 新建一个属性字段的保存列表
    const propertiesObject = window.bpmnInstances.moddle.create(`${__prefix}:Properties`, {
      values: _this.bpmnElementPropertyList.concat([newPropertyObject])
    })
    _updateElementExtensions(propertiesObject)
  }
  _resetAttributesList()
  state.propertyFormModelVisible = false
}

const _updateElementExtensions = (properties) => {
  const extensions = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.otherExtensionList.concat([properties])
  })
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: extensions
  })
}

const render = () => {
  const {prefix = 'ro'} = props
  const {elementPropertyList, propertyFormModelVisible, propertyForm} = state
  return (
      <div class={`${prefix}-element-properties`} ref={inst => _this.container = inst}>
        <Table
            columns={_this.columns}
            dataSource={elementPropertyList}
            bordered
            size='small'
            rowKey={record => Math.uuid()}
            pagination={false}
        />
        <Button class={`${prefix}-element-properties-add`}
                type="primary"
                onClick={() => _openAttributesForm(null, -1)}
        >
          <PlusOutlined/>添加属性
        </Button>
        <Modal
            title="属性配置"
            open={propertyFormModelVisible}
            destroyOnClose={true}
            onOk={() => _handleVisible(true)}
            onCancel={() => _handleVisible(false)}
            okText="确定"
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
              model={propertyForm}
          >
            <FormItem
                name="name"
                label="属性名"
            >
              <Input autoComplete="off" onChange={e => _handleInputChange(e.target, 'name')} value={propertyForm.name}/>
            </FormItem>
            <FormItem
                name="value"
                label="属性值"
            >
              <Input autoComplete="off" onChange={e => _handleInputChange(e.target, 'value')}
                     value={propertyForm.value}/>
            </FormItem>
          </Form>
        </Modal>
      </div>
  )
}

</script>
