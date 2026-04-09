<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import * as components from "@amix/components"
import * as dataform from '@/lib/dataform'

import { onUnmounted } from 'vue';
import {eventBus} from "@amix/tools";
import {parse} from 'flatted';
const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const {
  Form, Collapse, Text, RadioBox, TextArea, Table,
  Button, Icon, Modal, Notify, Select, Switch, Panel
} = components

const comSize = 'small'
_this.filterLWidth = 200
_this.filterMWidth = 150
_this.filterSWidth = 50
const compId = Math.uuid()
const props = defineProps({
  param: Object,
  form: Object
})
const state = reactive({
  reading: true,
  data: {},
  //字段信息 列
  columns: [{
    title: '#',
    dataIndex: 'number',
    key: 'number',
    width: _this.filterSWidth,
    customRender: (text, record, index) => <span>{text.renderIndex+1}</span>
  },
  /* 去掉操作列
    {
      title: langData.base.appframe.system.operation,
      dataIndex: 'opt',
      key: 'opt',
      width: '160px',
      visible:false
      // customRender: (text, record, index) => _createButton(text.record, index)
    },
  */
  {
    title: langData.base.appframe.system.orderNo,
    dataIndex: 'sortCode',
    key: 'sortCode',
    render: (text, record, index) => _renderColumns('sortCode', 'Text', text, record, index)
  },
  {
    title: langData.base.appframe.system.displayName,
    dataIndex: 'name',
    key: 'name',
    customRender: (text, record, index) => {
      return _renderColumns('name', 'Text',  text.record,text, index)}
  },
  {
    title: langData.base.appframe.system.englishCode,
    dataIndex: 'code',
    key: 'code',
    customRender:(text, record, index) => {
      return _renderColumns('code', 'Text',  text.record,text, index)}
  },
  {
    title: langData.base.appframe.system.columnName,
    dataIndex: 'column',
    key: 'column',
    customRender:(text, record, index) => {
      return _renderColumns('column', 'Text',  text.record,text, index)
    }
  },
  {
    title: langData.base.appframe.system.dataTable,
    dataIndex: 'table',
    key: 'table',
    render: (text, record, index) => _renderColumns('table', 'Text', text, record, index)
  },
  {
    title: langData.base.appframe.system.visible,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.visible',
    customRender: (text, record, index) =>
      _renderColumns('elementUIHint.visible', 'CheckBoxItem',
        text === undefined || text.record.visible === undefined ? true : text && text.record.visible,
        text.record, index, [])
  },
  {
    title: langData.base.appframe.system.readOnly,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.readonly',
    customRender: (text, record, index) =>
      _renderColumns('elementUIHint.readonly', 'CheckBoxItem',
        text === undefined || text.record.readonly === undefined ? true : text && text.record.readonly,
        text.record, index, [])
  },
  {
    title: langData.base.appframe.system.mustBe,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.required',
    customRender: (text, record, index) =>
      _renderColumns('elementUIHint.required', 'CheckBoxItem',
        text === undefined || text.record.required === undefined ? true : text && text.record.required,
        text.record, index, [])
  },
  {
    title: langData.base.appframe.system.columnFigures,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.colspan',
    customRender: (text, record, index) =>
      _renderColumns('elementUIHint.colspan', 'Select', (text && text.record.colspan) || 1, text.record, index,
        [
          { code: 1, name: '1' },
          { code: 2, name: '2' },
          { code: 3, name: '3' },
          { code: 4, name: '4' }
        ])
  },
  {
    title: langData.base.appframe.system.dataType,
    dataIndex: 'dataType',
    key: 'dataType',
    render: (text, record, index) => _renderColumns('dataType', 'Select',
      text || 'String', record, index,
      ['String', 'Integer', 'Double', 'Date', 'StringArray', 'Boolean'])
  },
  {
    title: langData.base.appframe.system.editform,
    width: 150,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.editStyle',
    customRender: (text, record, index) =>
      _renderColumns('elementUIHint.editStyle', 'Select', text?.record?.editStyle || 'Text', text.record, index,
        [
          { code: 'Label', name: langData.base.appframe.system.text },
          { code: 'Text', name: langData.base.appframe.system.textBox },
          { code: 'Double', name: langData.base.appframe.system.decimalInputBox },
          { code: 'Integer', name: langData.base.appframe.system.integerInputBox },
          { code: 'Currency', name: langData.base.appframe.system.amountOfInputBox },
          { code: 'TextArea', name: langData.base.appframe.system.multilineTextBox },
          { code: 'RichText', name: langData.base.appframe.system.richText },
          { code: 'Select', name: langData.base.appframe.system.dropDownBox },
          { code: 'Cascader', name: langData.base.appframe.system.cascadeSelector },
          { code: 'TreeSelect', name: langData.base.appframe.system.treeSelector },
          { code: 'CheckBox', name: langData.base.appframe.system.checkBox },
          { code: 'RadioBox', name: langData.base.appframe.system.radioButtons },
          { code: 'DatePicker', name: langData.base.appframe.system.dateSelection },
          { code: 'YearMonthPicker', name: langData.base.appframe.system.monthChoose },
          // {code: 'DateTimePicker', name: '*****'},
          { code: 'DateRange', name: langData.base.appframe.system.dateRange },
          { code: 'Password', name: langData.base.appframe.system.password },
          { code: 'AddressPicker', name: langData.base.appframe.system.address },
          { code: 'StarRating', name: langData.base.appframe.system.fiveStarRating }
        ])
  },
  {
    title: langData.base.appframe.system.dictionaryForm,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.dictCodeMode',
    customRender: (text, record, index) =>
  {  
   return   _renderColumns('elementUIHint.dictCodeMode', 'Select', (text && text.record.elementUIHint.dictCodeMode) || '', text.record, index,
      ['SQLQuery', 'DictCode', 'JSON'])
  }
  },
  {
    title: langData.base.appframe.system.dictionaryExpression,
    dataIndex: 'elementUIHint',
    key: 'elementUIHint.dictCodeExpr',
    customRender: (text, record, index) =>{
      return _renderColumns('elementUIHint.dictCodeExpr', 'Text', text && text.record.elementUIHint.dictCodeExpr||"", text.record, index)
    }
  },
  {
    title: langData.base.appframe.system.levelOneGroupInformation,
    dataIndex: 'group',
    key: 'group',
    render: (text, record, index) =>
      _renderColumns('group', 'Text', text && text, record, index)
  }],
  //筛选条件配置 列
  filterColumns: [
    {
      title: '#',
      dataIndex: 'number',
      key: 'number',
      width: '20px',
      customRender: (text, record, index) => <span style={{ width: _this.filterSWidth }}>{text.renderIndex+1}</span>
    },
    /*
    {
      title: langData.base.appframe.system.operation,
      dataIndex: 'opt',
      key: 'opt',
      width: '120px',
      render: (text, record, index) => _createFilterButton(record, index)
    },
    */
    {
      title: langData.base.appframe.system.orderNo,
      dataIndex: 'sortCode',
      key: 'sortCode',
      width: _this.filterMWidth,
      render: (text, record, index) => _renderFiltersColumns('sortCode', 'Text', text && text, record, index)
    },
    {
      title: langData.base.appframe.system.filterCode,
      dataIndex: 'code',
      key: 'code',
      width: _this.filterMWidth,
      render: (text, record, index) =>
        _renderFiltersColumns('code', 'Text', text && text, record, index)
    },
    {
      title: langData.base.appframe.system.bindTarget,
      dataIndex: 'bindFor',
      key: 'bindFor',
      width: _this.filterMWidth,
      render: (text, record, index) =>
        _renderFiltersColumns('bindFor', 'Text', text && text, record, index)
    },
    {
      title: langData.base.appframe.system.name,
      dataIndex: 'name',
      key: 'name',
      width: _this.filterMWidth,
      render: (text, record, index) =>
        _renderFiltersColumns('name', 'Text', text && text, record, index)
    },
    {
      title: langData.base.appframe.system.enable,
      dataIndex: 'enable',
      key: 'enable',
      width: 60,
      customRender: (text, record, index) =>
      _renderFiltersColumns('enable', 'CheckBoxItem',
          text === undefined || text.record.enable === undefined ? true : text && text.record.enable, text.record, index, [])
    },
    {
      title: langData.base.appframe.system.quickQuery,
      dataIndex: 'quick',
      key: 'quick',
      width: _this.filterMWidth,
      customRender: (text, record, index) =>
        _renderFiltersColumns('quick', 'CheckBoxItem', (text && text.record.quick) || false, text.record, index,
          [
            { code: true, name: langData.base.appframe.system.is },
            { code: false, name: langData.base.appframe.system.no }
          ])
    },
    {
      title: langData.base.appframe.system.matchPattern,
      dataIndex: 'comparePattern',
      key: 'comparePattern',
      width: _this.filterLWidth,
      customRender: (text, record, index) =>
        _renderFiltersColumns('comparePattern', 'Select', (text && text.record.comparePattern) || 'Equal', text.record, index,
          [
            { code: 'StartWith', name: langData.base.appframe.system.start },
            { code: 'EndWith', name: langData.base.appframe.system.end },
            { code: 'Equal', name: langData.base.appframe.system.equal },
            { code: 'NotEqual', name: langData.base.appframe.system.NotEqual },
            { code: 'Contain', name: langData.base.appframe.system.contains },
            { code: 'Range', name: langData.base.appframe.system.between },
            { code: 'GreaterThan', name: langData.base.appframe.system.greaterThan },
            { code: 'LessThan', name: langData.base.appframe.system.lessThan }
          ])
    }
  ]
})
onMounted(() => {
  requestDataForm()
  eventBus.on('WidthChange', (evt) => {
    state.width = evt.width || 0
    state.height = evt.height || 0
  })
})
onUnmounted(() => {
  _this.$widthChangeRemoveListen(compId)
})
const sortCompare = (v1, v2) => {
  if (v1.sortCode && v2.sortCode) {
    return v1.sortCode.valueOf() - v2.sortCode.valueOf()
  }
  return 0
}

const requestDataForm = () => {
  //从缓存取数据
  if(!localStorage.getItem('help')) return;
  
  state.data=parse( localStorage.getItem('help'));
  const elements = (state.data.elements || []).map(ele => ({ ...ele, key: Math.uuid() }))
  const filters = (state.data.filters || []).map(ele => ({ ...ele, key: Math.uuid() }))
  filters.sort((v1, v2) => sortCompare(v1, v2))
  // elementfilterss.sort((v1, v2) => sortCompare(v1, v2))
  state.formStyle = state.data.formUIHint.formStyle

  state.data = {
    ... state.data,
    elements,
    filters
  }

 /* if (props.param && props.param.dataId && !props.param.flag) {
    _this.$openLoading()
    dataform.getAdmin(`/dataform/${props.param.dataId}`).then((res) => {
      const elements = (res.elements || []).map(ele => ({ ...ele, key: Math.uuid() }))
      const filters = (res.filters || []).map(ele => ({ ...ele, key: Math.uuid() }))
      filters.sort((v1, v2) => sortCompare(v1, v2))
      elementfilterss.sort((v1, v2) => sortCompare(v1, v2))
      state.formStyle = res.formUIHint.formStyle
      state.data = {
        ...res,
        elements,
        filters
      }
      _this.$closeLoading()
    })
  }*/
}

const _dataChange = (name, value, key, colType) => {
  state.data = {
    ...state.data,
    [colType]: state.data[colType].map((ele) => {
      if (ele.key === key) {
        if (name.includes('.')) {
          const arrays = name.split('.')
          return {
            ...ele,
            [arrays[0]]: {
              ...ele[arrays[0]],
              [arrays[1]]: typeof value === 'string' ? value.trim() : value
            }
          }
        }
        return {
          ...ele,
          [name]: typeof value === 'string' ? value.trim() : value
        }
      }
      return ele
    })
  }
}
const _renderColumns = (name, com, text, record, index, options) =>{ 
  let value=text[name] || text;
  return (
     <EditableCell
        value={value}
        com={com}
        // onChange={value => _dataChange(name, value, record.key, 'elements')}
        options={options}
        reading={state.reading}
    />
)
}
const _renderFiltersColumns = (name, com, text, record, index, options) => (
    <EditableCell
        value={text}
        com={com}
        onChange={value => _dataChange(name, value, record.key, 'filters')}
        options={options}
        reading={state.reading}
    />
)

const _createButton = (record, index) => {
  return (
        <>
            <Button onClick={() => _checkDataId(record)} icon="edit" type="primary" size={comSize} />
            <Button onClick={() => _addTableData(record, index)} icon="plus" type="primary" size={comSize} />
            <Button onClick={() => _deleteTableData(record)} icon="minus" type="primary" size={comSize} />
        </>
  )
}

const _createFilterButton = (record, index) => {
  return (
        <>
            <Button onClick={() => _addFilterData(record, index)} icon="plus" type="primary" size={comSize} />
            <Button onClick={() => _deleteFilterData(record)} icon="minus" type="primary" size={comSize} />
        </>
  )
}

const _checkDataId = (record) => {
  if (!state.data.id) {
    _this.$Modal.confirm({
      okText: langData.base.appframe.system.confirm,
      cancelText: langData.base.appframe.system.cancel,
      title: langData.base.appframe.system.whetherSaveCurrentTemplate,
      content: langData.base.appframe.system.currentTemplateForTheNewTemplate,
      onOk () {
        _saveData().then(res => {
          state.data = res
          createTab(record)
        })
      }
    })
  } else {
    createTab(record)
  }
}
const createTab = (record) => {
  const tab = {
    name: `langData.base.appframe.system.field:${record.name}`,
    url: 'System/SystemManage/DisplayTemplate/ElementDetail'
  }
  if (_this.$flexTabs && _this.$flexTabs.open && !props.param.windowTab) {
    _this.$flexTabs.open({
      ...tab,
      param: {
        dataId: state.data.id,
        dataCode: record.code,
        tabId: props.param.__id
      }
    })
  } else {
    const paramStr = window.btoa(encodeURIComponent(JSON.stringify({
      dataId: state.data.id,
      dataCode: record.code,
      noMenu: true,
      tabId: props.param.__id
    })))
    window.open(_this.$rest.getLocationURL(`/#/${tab.url}/?${paramStr}`))
  }
}
const _addTableData = (record, index) => {
  const tempArray = [...(state.data.elements || [])]
  const nextElement = tempArray[index + 1]
  let sortC = parseInt(record.sortCode) || 1000
  sortC = parseInt(nextElement ? (parseInt(nextElement.sortCode) + sortC) / 2 : sortC + 10)
  const newField = { name: `${langData.base.appframe.system.newField}${(state.data.elements || []).length}`, code: `${langData.base.appframe.system.newField}${(state.data.elements || []).length}`, key: Math.uuid(), sortCode: sortC, group: record.group }
  if (!record) {
    tempArray.push(newField)
  } else {
    tempArray.splice(index + 1, 0, newField)
  }
  state.data = {
    ...state.data,
    elements: tempArray
  }
}

const _addFilterData = (record, index) => {
  // 添加筛选条件
  const tempArray = [...(state.data.filters || [])]
  const nextElement = tempArray[index + 1]
  let sortC = parseInt(record.sortCode) || 1000
  sortC = parseInt(nextElement ? (parseInt(nextElement.sortCode) + sortC) / 2 : sortC + 10)
  const newField = {
    name: `${langData.base.appframe.system.newConditions}${(state.data.elements || []).length}`,
    code: `${langData.base.appframe.system.newConditions}${(state.data.elements || []).length}`,
    key: Math.uuid(),
    sortCode: sortC,
    bindFor: `${langData.base.appframe.system.newConditions}${(state.data.elements || []).length}`,
    enable: true,
    quick: false,
    comparePattern: 'Equal'
  }
  if (!record) {
    tempArray.push(newField)
  } else {
    tempArray.splice(index + 1, 0, newField)
  }
  state.data = {
    ...state.data,
    filters: tempArray
  }
}

const _filterField = (obj, field) => {
  const tempObj = {}
  Object.keys(obj).filter(f => f !== field).forEach((f) => {
    tempObj[f] = obj[f]
  })
  return tempObj
}
const _saveData = () => {
  _this.$Modal.info({
    title: langData.base.appframe.system.warmPrompt,
    content: langData.base.appframe.system.accordingToTheConfigurationOfTheTemplateAndDataDictionaryHasBeenMovedToTheTool
  })
}
const _deleteTableData = (record) => {
  state.data = {
    ...state.data,
    elements: state.data.elements.filter(ele => ele.code !== record.code)
  }
}

const _deleteFilterData = (record) => {
  state.data = {
    ...state.data,
    filters: state.data.filters.filter(filtersItem => filtersItem.code !== record.code)
  }
}

const widthChange = (width, height) => {
  state.width = width
  state.height = height
}

const _getElements = (type) => {
  dataform.devtoolDataform(props.form.getFieldValue('code'), props.form.getFieldValue('from')).then((res) => {
    if (type === 'all') {
      state.data = {
        ...state.data,
        elements: (res || [])
          .map(ele => ({ ...ele, key: Math.uuid() }))
          .sort((v1, v2) => sortCompare(v1, v2))
      }
    } else {
      // 找出当前elements中没有的属性
      const tempElements = [...(res || [])]
      const dataElementCodes = [...(state?.data?.elements || [])].map(ele => ele.code)
      const incElements = tempElements.filter(ele => !dataElementCodes.includes(ele.code))
      state.data = {
        ...state.data,
        elements: (state.data.elements || []).concat(incElements)
          .map(ele => ({ ...ele, key: ele.key || Math.uuid() }))
          .sort((v1, v2) => sortCompare(v1, v2))
      }
    }
  })
}
const _editTypeChange = (value) => {
  state.reading = value
}

const EditableCell = ({ value, com, onChange, options, reading }) => {
  const Com = components[com]
  if (com === 'Select' || com === 'RadioBox' || com === 'CheckBoxItem') {
    return (
            <Com
                size={comSize}
                value={value}
                onChange={onChange}
                options={options}
                optionName="name"
                optionField="code"
                reading={reading}
                isTable
            />
    )
  }
  return (
        <Com
            size={comSize}
            value={value}
            onChange={onChange}
            reading={reading}
            isTable
        />
  )
}
const render = () => {
  const formItemLayout = {
    labelCol: { span: 8 },
    wrapperCol: { span: 16 }
  }
  const style = { width: '100%', display: 'flex', minWidth: '200px' }
  const defaultPackValue = props.param ? props.param.dataFromPack : ''
  return (
        <div>
          {
            /* 去掉操作按钮
            <div class={`${_prefix}-template-detail-all-save`} style={{ width: 'calc(100% - 30px)' }}>
                <Button
                    onClick={_saveData}
                    class={`${_prefix}-template-detail-all-save-button`}
                    loading={state.loading}
                    type="primary"
                    icon={'save'}
                >{langData.base.appframe.system.save}</Button>&nbsp;
                <Switch checked={state.reading} checkedChildren={langData.base.appframe.system.viewMode} unCheckedChildren={langData.base.appframe.system.editMode} onChange={_editTypeChange} />
            </div>
            */
          }
            <div class={`${_prefix}-template-detail`}
                style={{
                  overflow: 'auto',
                  height: (state.height && state.height - 10),
                  width: (state.width && state.width - 10)
                }}>
                <div class={`${_prefix}-template-detail-collapse`}>
                    <Collapse defaultActiveKey={['1', '2', '3']}>
                        <Panel header={langData.base.appframe.system.basicInformation} key="1">
                            <Form class={`${_prefix}-template-detail-info-layout`}>
                                <FormItem
                                    style={{ ...style, width: '30%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.package}
                                    colon={false}
                                    wrapperCol={{ span: 13 }}
                                    name='pack'
                                    rules={[{ required: true }]}
                                >
                                  <Text reading={state.reading} value ={state.data.pack ? state.data.pack : defaultPackValue} />
                                </FormItem>
                                <FormItem
                                    style={{ ...style, width: '65%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.templateCode}
                                    colon={false}
                                    wrapperCol={{ span: 12 }}
                                    name='code'
                                    rules={[{ required: true }]}
                                >
                                  <Text reading={state.reading} value ={state.data.code} />
                                </FormItem>
                                <FormItem
                                    style={{ ...style, width: '50%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.name}
                                    colon={false}
                                    wrapperCol={{ span: 18 }}
                                    name='name'
                                    rules={[{ required: true }]}
                                >
                                    <Text reading={state.reading} value = {state.data.name}/>
                                </FormItem>
                                <FormItem
                                    style={{ ...style, width: '50%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.sortCode}
                                    colon={false}
                                    wrapperCol={{ span: 8 }}
                                    name='sortCode'
                                    rules={[{ required: false }]}
                                >
                                    <Text reading={state.reading} value = {state.data.sortCode}/>
                                </FormItem>
                                <FormItem
                                    style={{ ...style, width: '50%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.displayMode}
                                    colon={false}
                                    wrapperCol={{ span: 18 }}
                                    name='formStyle'
                                    rules={[{ required: true }]}
                                >
                                    <Select reading={state.reading}
                                    value = {(state.data.formUIHint &&
                                        state.data.formUIHint.formStyle) || 'DataTable'}
                                    options={[
                                      { code: 'DataTable', name: 'DataTable' },
                                      { code: 'DetailInfo', name: 'DetailInfo' },
                                      { code: 'TreeTable', name: 'TreeTable' },
                                      { code: 'ListItem', name: 'ListItem' },
                                      { code: 'ListCard', name: 'ListCard' }
                                    ]}
                                        optionName="name"
                                        optionField="code"
                                    />
                                </FormItem>
                                <FormItem
                                    style={{ ...style, width: '45%' }}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.numberColumns}
                                    colon={false}
                                    wrapperCol={{ span: 18 }}
                                    name='columnNumber'
                                    rules={[{ required: false }]}
                                >
                                    <RadioBox reading={state.reading}
                                    value = {(state.data.formUIHint &&
                                        state.data.formUIHint.columnNumber) || 1}
                                    options={[
                                      { code: 1, name: '1' },
                                      { code: 2, name: '2' },
                                      { code: 3, name: '3' },
                                      { code: 4, name: '4' }
                                    ]}
                                    />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.keyword}
                                    colon={false}
                                    wrapperCol={{ span: 12 }}
                                    name='tags'
                                    rules={[{ required: false }]}
                                >
                                    <Text reading={state.reading} value = {state.data.tags}/>
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.templateDescription}
                                    colon={false}
                                    name='description'
                                    rules={[{ required: false }]}
                                >
                                    <Text reading={state.reading} value = {state.data.description}/>
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.dataModel}
                                    colon={false}
                                    wrapperCol={{ span: 12 }}
                                    name='dataModelType'
                                    rules={[{ required: true }]}
                                >
                                    <RadioBox reading={state.reading}
                                    value = {state.data.dataModelType || 'JavaBean'}
                                    options={[
                                      { code: 'JavaBean', name: 'JavaBean' },
                                      { code: 'DataMap', name: 'DataMap' }
                                    ]} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.dataEntity}
                                    colon={false}
                                    wrapperCol={{ span: 8 }}
                                    name='dataModel'
                                    rules={[{ required: false }]}
                                >
                                    <Text reading={state.reading} value = {state.data.dataModel} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.dealWithHandler}
                                    colon={false}
                                    wrapperCol={{ span: 12 }}
                                    name='handler'
                                    rules={[{ required: false }]}

                                >
                                    <Text reading={state.reading} value ={state.data.handler}/>
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="SELECT:"
                                    colon={false}
                                    wrapperCol={{ span: 6 }}
                                    name='select'
                                    rules={[{ required: false }]}
                                >
                                    <Text reading={state.reading} value = {(state.data.query &&
                                        state.data.query.select) || 'select'} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label={langData.base.appframe.system.fieldSubsidiary}
                                    colon={false}
                                >
                                    <code>{langData.base.appframe.system.automaticCalculation}</code>
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="FROM:"
                                    colon={false}
                                    name='from'
                                    rules={[{ required: true }]}
                                >
                                    <TextArea reading={state.reading}
                                    value ={state.data.query &&
                                        state.data.query.from} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="WHERE:"
                                    colon={false}
                                    name='where'
                                    rules={[{ required: false }]}
                                >
                                    <TextArea reading={state.reading} value = {state.data.query &&
                                        state.data.query.where} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="GROUP BY:"
                                    colon={false}
                                    name='groupBy'
                                    rules={[{ required: false }]}
                                >
                                    <TextArea reading={state.reading} value = {state.data.query &&
                                        state.data.query.groupBy}/>
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="ORDER BY:"
                                    colon={false}
                                    name='orderBy'
                                    rules={[{ required: false }]}

                                >
                                    <TextArea reading={state.reading} value = {state.data.query &&
                                        state.data.query.orderBy} />
                                </FormItem>
                                <FormItem
                                    style={style}
                                    {...formItemLayout}
                                    label="HAVING:"
                                    colon={false}
                                    name='having'
                                    rules={[{ required: false }]}
                                >
                                    <TextArea reading={state.reading} value = {state.data.query &&
                                        state.data.query.having}/>
                                </FormItem>
                            </Form>
                        </Panel>
                        <Panel header={langData.base.appframe.system.filterConfiguration} key="2">
                            <div>
                                <Table
                                    class={`${_prefix}-template-field-table`}
                                    rowKey={record => record.key}
                                    columns={state.filterColumns}
                                    dataSource={state.data.filters || []}
                                    pagination={false}
                                    scroll={{ x: 1500 }}
                                    size={comSize}
                                    locale={{
                                      emptyText: ''
                                    }}
                                    style={{ width: state.width && state.width - 80 }}
                                />
                            </div>
                        </Panel>
                        <Panel header={langData.base.appframe.system.fieldInformation} key="3">
                            <div>
                              {
                               /* <div class={`${_prefix}-template-field-buttons`}>
                                    <Button onClick={() => _getElements('all')}>{langData.base.appframe.system.fullAmountExtracted}</Button>
                                    <Button onClick={() => _getElements('inc')}>{langData.base.appframe.system.incrementExtract}</Button>
                                </div>*/
                              }
                                {
 

                                <Table
                                    class={`${_prefix}-template-field-table`}
                                    rowKey={record => record.key}
                                    columns={state.columns && state.columns
                                      .filter(columnItems => ((state.formStyle) && (state.formStyle === 'DetailInfo')
                                        ? columnItems.dataIndex !== ''
                                        : columnItems.dataIndex !== 'group')
                                      )}
                                    dataSource={state.data.elements || []}
                                    pagination={false}
                                    scroll={{ x: 2000 }}
                                    locale={{
                                      emptyText: <Button onClick={_addTableData}>{langData.base.appframe.system.addfield}</Button>
                                    }}
                                    style={{ width: state.width && state.width - 80 }}
                                />

                                
                                  }
                            </div>
                        </Panel>
                    </Collapse>
                </div>
            </div>
        </div>
  )
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
