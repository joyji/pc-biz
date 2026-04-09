<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Form, Input, notification, Select, Switch, Table} from 'ant-design-vue'
import {getBpmnPrefix} from '../../utils'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  id: String,
  type: String,
  modeler: Object
})
const state = reactive({
  dictType: 'assignee',
  dataSource: [],
  relativeSelectedKey: '',
  manualEnter: false
})

const formState = reactive({})

_this.formRef = ref(null)
_this.selectedRowStore = new Map()
_this.restKeyMap = new Map()
_this.options = [{
  key: 'assignee',
  label: '指定处理人',
  value: 'assignee'
}, {
  key: 'candidateUsers',
  label: '候选人',
  value: 'candidateUsers'
}, {
  key: 'candidateGroups',
  label: '候选组',
  value: 'candidateGroups'
}, {
  key: 'RelativeNode',
  label: '相对节点',
  value: 'RelativeNode'
}, {
  key: 'CustomGroups',
  label: '自定义组',
  value: 'CustomGroups'
}]
_this.relativeNodeOptions = [{
  key: 'sameAssignee',
  label: '相同受理人',
  value: 'sameAssignee'
}, {
  key: 'DL',
  label: '部门领导',
  value: 'DL'
}, {
  key: 'DH',
  label: '部门长',
  value: 'DH'
}]
_this.columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name'
  }
]
const __prefix = getBpmnPrefix()

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    state.relativeSelectedKey = ''
    _initTask()
  }
})

onMounted(() => {
  _initTask()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
  _this.voList = null
})

const _initTask = async () => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  let dictType;
  let manualEnter = false
  _this.formRef.resetFields(['assignee', 'candidateUsers', 'candidateGroups', 'RelativeNode', 'CustomGroups', 'RelativeNodeParam'])
  _this.extensionList = []
  // 相对节点,自定义组二者有且只会存在一个
  // 相对节点扩展属性
  _this.relativeProperty =
      _this.bpmnElement.businessObject?.extensionElements?.values?.find(ex => {
        if (!ex.$type.includes('RelativeNode')) {
          _this.extensionList.push(ex)
        }
        return ex.$type.includes('RelativeNode')
      })
  // 自定义组扩展属性
  _this.cstGroupProperty = _this.bpmnElement.businessObject?.extensionElements?.values?.find(ex => {
    if (!ex.$type.includes('CustomGroups')) {
      _this.extensionList.push(ex)
    }
    return ex.$type.includes('CustomGroups')
  })
  if (_this.bpmnElement?.businessObject.assignee) {
    dictType = 'assignee'
  } else if (_this.bpmnElement?.businessObject.candidateUsers) {
    dictType = 'candidateUsers'
  } else if (_this.bpmnElement?.businessObject.candidateGroups) {
    dictType = 'candidateGroups'
  } else if (_this.cstGroupProperty) {
    dictType = 'CustomGroups'
  } else if (_this.relativeProperty) {
    dictType = 'RelativeNode'
    await _this._getRelativeData()
  }
  let value, name
  if (dictType === 'RelativeNode') {
    value = _this.relativeProperty.value
    name = _this.relativeProperty.name
  } else if (dictType === 'CustomGroups') {
    value = _this.cstGroupProperty.value
  } else {
    value = _this.bpmnElement?.businessObject[dictType]
  }
  if (/\$\{(.*)\}/.test(value)) {
    manualEnter = true
  }
  state.dictType = dictType
  state.manualEnter = manualEnter
  const fieldObj = {
    [dictType]: value,
    manualEnter
  }
  if (dictType !== 'assignee' && dictType !== 'RelativeNode') {
    value = Array.isArray(value) ? value : value?.split(',')
    Reflect.set(fieldObj, dictType, value)
    Object.keys(fieldObj).forEach((key) => {
      formState[key] = fieldObj[key]
    })
  } else if (dictType === 'RelativeNode') {
    Reflect.set(fieldObj, 'RelativeNodeParam', name ?? 'sameAssignee')
    Object.keys(fieldObj).forEach((key) => {
      formState[key] = fieldObj[key]
    })
    const record = state.dataSource.find(item => item.id === value)
    _handleRelativeSelected(record, dictType)
  }
}

const _getRelativeData = async () => {
  const {id} = props
  const {xml} = await props.modeler.saveXML({format: true})
  const params = {
    xml
  }
  await _this.$rest.put(`/workflow/model/${id}/getBackNode`, {}, {
    data: _this.$utils.param(params, true),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest'
    }
  })
      .then(res => {
        state.dataSource = res
      })
      .catch(err => console.log(err))
}

const _handleDictSelect = async (key) => {
  if (key === 'RelativeNode' || key === 'CustomGroups') {
    // 清空其他人员类型
    const taskAttr = {
      assignee: undefined,
      candidateUsers: undefined,
      candidateGroups: undefined
    }
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, taskAttr)
    key === 'RelativeNode' && await _getRelativeData()
  } else {
    _updateElementExtensions([])
  }
  formState[key] = ''
  _this.selectedRowStore.clear()
  _this.restKeyMap.clear()
  state.dictType = key
  state.relativeSelectedKey = ''
}

const _handleTips = () => {
  notification.warn({
    message: '请通过下方表格勾选用户',
    top: 50,
    style: {width: 360}
  })
}

const _renderInput = (dictType) => {
  const item = _this.options.find(opt => opt.key === dictType)
  return (
      item
          ? <FormItem name={dictType} label={item.label}>
            <Input
                value={formState[dictType]}
                allowClear
                autoComplete='off'
                onChange={(e) => {
                  _updateSelect(e.target.value, dictType)
                }}
            />
          </FormItem>
          : null
  )
}

const _renderRelativeNodeSelect = () => {
  return (
      <FormItem name={'RelativeNodeParam'} label={'节点参数'}>
        <Select
            options={_this.relativeNodeOptions}
            onSelect={_handleRelativeParam}
            value={formState.RelativeNodeParam}
        />
      </FormItem>
  )
}

const _handleRelativeParam = (name) => {
  const value = formState?.RelativeNode
  _updateSelect(value, state.dictType, name)
}

const _renderFormItem = (dictType) => {
  const item = _this.options.find(opt => opt.key === dictType)
  const mode = dictType === 'assignee' || dictType === 'RelativeNode' || dictType === 'customGroup' ? '' : 'multiple'
  if (!item) return null
  return (
      <FormItem name={dictType} label={item.label} class="disableSelectItem">
        <Select
            mode={mode}
            open={false}
            disabled
            value={formState[dictType]}
            // onClick={this._handleTips}
        />
      </FormItem>
  )
}

const _renderTable = (dictType) => {
  const {id} = props
  const mode = dictType === 'assignee' ? 'single' : 'multiple'
  if (dictType === 'assignee' || dictType === 'candidateUsers') {
    return (
        <DataTable
            key={id + dictType}
            dataFormId="system-UserList"
            dataReady={dataReady}
            hideOnSinglePage
            selectionType={mode}
            onSelectRow={_handleSelect}
        />
    )
  } else if (dictType === 'candidateGroups' || dictType === 'CustomGroups') {
    return (
        <DataTable
            key={dictType + id}
            dataFormId="system-RoleList"
            dataReady={dataReady}
            hideOnSinglePage
            selectionType={mode}
            onSelectRow={_handleSelect}
        />
    )
  } else if (dictType === 'RelativeNode') {
    return (
        <Table
            key={dictType}
            size="small"
            bordered
            rowKey={record => Math.uuid()}
            columns={_this.columns}
            dataSource={state.dataSource}
            pagination={{hideOnSinglePage: true}}
            customRow={(record, index) => ({onClick: () => _handleRelativeSelected(record, dictType)})}
            rowclass={(record) => record.id === state.relativeSelectedKey ? 'clickRowStyle' : ''}
        />
    )
  }
}

const _handleSwitch = (value) => {
  formState.manualEnter = value
  state.manualEnter = value
}

const _handleRelativeSelected = (record, dictType) => {
  let {relativeSelectedKey} = state
  if (!relativeSelectedKey || record.id !== relativeSelectedKey) {
    relativeSelectedKey = record.id
  } else {
    relativeSelectedKey = ''
  }
  const name = formState?.RelativeNodeParam
  _updateSelect(relativeSelectedKey, dictType, name)
  state.relativeSelectedKey = relativeSelectedKey
}

const _handleSelect = (key, row) => {
  const {dictType} = state
  const {current} = _this.voList.getPagination()
  const value = row.map(item => item.code)
  _this.selectedRowStore.set(current, value)
  _this.restKeyMap.set(current, value)
  let values = []
  for (const v of _this.selectedRowStore.values()) {
    values = [...new Set(values.concat(v))]
  }
  if (dictType === 'assignee') {
    values = values[0]
    _this.selectedRowStore.clear()
    _this.restKeyMap.clear()
  }
  _updateSelect(values, dictType)
}

const _updateSelect = (value, dictType, name) => {
  formState[dictType] = value
  const taskAttr = {
    assignee: undefined,
    candidateUsers: undefined,
    candidateGroups: undefined
  }
  if (dictType === 'RelativeNode') {
    if (_this.relativeProperty) {
      window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.relativeProperty, {value, name})
    } else {
      const node = window.bpmnInstances.moddle.create(`${__prefix}:RelativeNode`, {value, name})
      _updateElementExtensions(node)
    }
  } else if (dictType === 'CustomGroups') {
    if (_this.cstGroupProperty) {
      window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, _this.cstGroupProperty, {value})
    } else {
      const node = window.bpmnInstances.moddle.create(`${__prefix}:CustomGroups`, {value})
      _updateElementExtensions(node)
    }
  } else {
    Reflect.set(taskAttr, dictType, value)
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, taskAttr)
}

const _updateElementExtensions = (properties) => {
  const extensions = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.extensionList.concat(properties)
  })
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: extensions
  })
}

const dataReady = async (voList) => {
  _this.voList = voList
  const value = formState[state.dictType]
  const rows = _this.voList.getData()
  const {pageSize} = _this.voList.getPagination()
  const currentSelectRows = Array.isArray(value)
      ? rows.filter(item => value.includes(item.code))
      : rows.filter(item => value === item.code)
  const currentSelectRowsKeys = currentSelectRows.map(item => item.code)
  // 处理不在当前页的选中的数据
  if (Array.isArray(value) && currentSelectRows.length < value.length) {
    const restValues = value.filter(item => !currentSelectRowsKeys.includes(item))
    await _this.voList.getAllData().then(res => {
      const data = res.dataList
      const dataKeys = data.map(item => item.code)
      dataKeys.forEach((item, index) => {
        if (restValues.includes(item)) {
          const currentPage = Math.ceil((index + 1) / pageSize)
          if (_this.restKeyMap.has(currentPage)) {
            const value = _this.restKeyMap.get(currentPage)
            value.push(item)
            _this.restKeyMap.set(currentPage, [...new Set(value)])
          } else {
            _this.restKeyMap.set(currentPage, [...new Set().add(item)])
          }
        }
      })
      for (const [currentPage, value] of _this.restKeyMap.entries()) {
        _this.selectedRowStore.set(currentPage, [...value])
      }
    })
  }
  currentSelectRows.length && voList.setSelectedRows(currentSelectRows)
}

const render = () => {
  const {prefix = 'ro', id} = props
  const {dictType, manualEnter} = state
  // const manualEnterVisible = (dictType === 'assignee' || dictType === 'candidateUsers' || dictType === 'candidateGroups');
  const manualEnterVisible = dictType !== 'RelativeNode'
  return (
      <div class={`${prefix}-task-assign`}>
        <Form
            model={formState}
            ref={inst => _this.formRef = inst}
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
        >
          <FormItem label="人员类型" value="PersonType">
            <Select
                value={dictType}
                options={_this.options}
                onChange={_handleDictSelect}
                getPopupContainer={node => node.parentNode}
            />
          </FormItem>
          {manualEnterVisible
              ? <FormItem name="manualEnter" label="手动输入" valuePropName='checked'>
                <Switch
                    checked={formState.manualEnter}
                    checkedChildren="是"
                    unCheckedChildren="否"
                    onChange={_handleSwitch}
                />
              </FormItem>
              : null}
          {manualEnter && manualEnterVisible && _renderInput(dictType)}
          {(!manualEnter || dictType === 'RelativeNode') && _renderFormItem(dictType)}
          {dictType === 'RelativeNode' && _renderRelativeNodeSelect()}
          {(!manualEnter || dictType === 'RelativeNode') && _renderTable(dictType)}
        </Form>
      </div>
  )
}

</script>
