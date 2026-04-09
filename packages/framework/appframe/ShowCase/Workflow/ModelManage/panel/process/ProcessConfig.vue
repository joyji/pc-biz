<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Checkbox, Table} from 'ant-design-vue'
import {getBpmnPrefix} from '../../utils'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  id: String,
  modelKey: String
})

const state = reactive({
  btnList: [],
  linkList: [],
  fieldsetList: []
})

_this.resource = null
const __prefix = getBpmnPrefix()
_this.btnColumns = [{
  title: '按钮',
  dataIndex: 'name',
  key: 'name'
}, {
  title: '资源描述',
  dataIndex: 'actionHint',
  key: 'actionHint'
}, {
  title: '显示',
  dataIndex: 'show',
  key: 'show',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record.show} onChange={e => _handleChange(e, record, 'btnList', 'show')}/>
  )
}]
_this.linkColumns = [{
  title: '快速链接',
  dataIndex: 'name',
  key: 'name'
}, {
  title: '显示',
  dataIndex: 'show',
  key: 'show',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record.show} onChange={e => _handleChange(e, record, 'linkList', 'show')}/>
  )
}, {
  title: '只读',
  dataIndex: 'readOnly',
  key: 'readOnly',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record.show && record.readOnly}
                onChange={e => _handleChange(e, record, 'linkList', 'readOnly')}/>
  )
}]
_this.fieldsetColumns = [{
  title: '信息块',
  dataIndex: 'name',
  key: 'name'
}, {
  title: '显示',
  dataIndex: 'show',
  key: 'show',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record?.show} onChange={e => _handleChange(e, record, 'fieldsetList', 'show')}/>
  )
}, {
  title: '只读',
  dataIndex: 'readOnly',
  key: 'readOnly',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record.show && record.readOnly}
                onChange={e => _handleChange(e, record, 'fieldsetList', 'readOnly')}/>
  )
}, {
  title: '展开',
  dataIndex: 'expand',
  key: 'expand',
  customRender: ({text, record, index}) => (
      <Checkbox checked={record.show && record.expand}
                onChange={e => _handleChange(e, record, 'fieldsetList', 'expand')}/>
  )
}]

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _this.resource = null
    _getResource()
  }
})

onMounted(() => {
  _getResource()
})

const _getResource = async () => {
  const {modelKey} = props
  if (!_this.resource) {
    await _this.$rest.get(`/workflow/resource/workflowResource/${modelKey}`).then(res => {
      _this.resource = res
    }).catch(err => console.log(err))
  }
  const btnList = [];
  const linkList = [];
  const fieldsetList = []
  _initConfig()
  _this.resource.forEach(item => {
    Reflect.set(item, 'readOnly', undefined)
    Reflect.set(item, 'expand', undefined)
    Reflect.set(item, 'show', undefined)
    if (_this.propertiesId.includes(item.id)) {
      Reflect.set(item, 'show', true)
      if (_this.propertiesReadOnlyId.includes(item.id)) {
        Reflect.set(item, 'readOnly', true)
      }
      if (_this.propertiesExpandId.includes(item.id)) {
        Reflect.set(item, 'expand', true)
      }
    }
    if (item.type === 'Button') {
      btnList.push(item)
    } else if (item.type === 'Link') {
      linkList.push(item)
    } else if (item.type === 'Fieldset') {
      fieldsetList.push(item)
    }
  })
  state.btnList = btnList
  state.linkList = linkList
  state.fieldsetList = fieldsetList
}

const _initConfig = () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.otherExtensionList = [] // 其他扩展配置
  _this.bpmnElementProperties =
      _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex => {
        if (ex.$type !== `${__prefix}:FormProperty`) {
          _this.otherExtensionList.push(ex)
        }
        return ex.$type === `${__prefix}:FormProperty`
      }) ?? []
  _this.propertiesId = _this.bpmnElementProperties.map(item => item.id)
  // writable 'false' 只读
  _this.propertiesReadOnlyId = _this.bpmnElementProperties.filter(item => item.writable === 'false').map(item => item.id)
  // required 'true' 展开
  _this.propertiesExpandId = _this.bpmnElementProperties.filter(item => item.required === 'true').map(item => item.id)
}

const _handleChange = (e, record, type, key) => {
  const value = e.target.checked
  const list = _this.cloneDeep(state[type])
  list.forEach(item => {
    if (record.id === item.id) {
      Reflect.set(item, key, value)
    }
  })
  const target = list.find(item => item.id === record.id)
  state[type] = list
  _updatePropoerty(target)
  _initConfig()
}

const _updatePropoerty = (record) => {
  const obj = {
    id: record.id,
    name: record.name,
    type: record.type
  }
  if (_this.propertiesId.includes(record.id)) {
    const index = _this.bpmnElementProperties.findIndex(item => item.id === record.id)
    if (!record.show) { // 删除
      _this.bpmnElementProperties.splice(index, 1)
      _updateElementExtensions(_this.bpmnElementProperties)
    } else { // 更新只读 展开
      const readOnly = record.readOnly ? 'false' : 'true'
      const expand = record.expand ? 'true' : 'false'
      Reflect.set(obj, 'writable', readOnly)
      Reflect.set(obj, 'required', expand)
      window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.bpmnElementProperties[index], obj)
    }
  } else {
    if (record.show) { // 新增
      const newPropertyObject = window.bpmnInstances.moddle.create(`${__prefix}:FormProperty`, obj)
      const propertiesObject = _this.bpmnElementProperties.concat(newPropertyObject)
      _updateElementExtensions(propertiesObject)
    }
  }
}

const _updateElementExtensions = (properties) => {
  const extensions = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.otherExtensionList.concat(properties)
  })
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: extensions
  })
}

const render = () => {
  const {prefix = 'ro'} = props
  const {btnList, linkList, fieldsetList} = state
  return (
      <div class={`${prefix}-process-config`}>
        <Table
            columns={_this.btnColumns}
            dataSource={btnList}
            bordered
            size='small'
            rowKey={record => Math.uuid()}
            pagination={{hideOnSinglePage: true}}
        />
        <Table
            columns={_this.linkColumns}
            dataSource={linkList}
            bordered
            size='small'
            rowKey={record => Math.uuid()}
            pagination={{hideOnSinglePage: true}}
        />
        <Table
            columns={_this.fieldsetColumns}
            dataSource={fieldsetList}
            bordered
            size='small'
            rowKey={record => Math.uuid()}
            pagination={{hideOnSinglePage: true}}
        />
      </div>
  )
}

</script>
