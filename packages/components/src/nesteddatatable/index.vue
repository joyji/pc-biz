<template>
  <component :is="_renderNestedDatatable"/>
</template>

<script setup lang="jsx">
import {DataTable, Message, Modal, rest} from '..'
import * as dataForm from '../../utils/dataform'
import {getComponentLangData} from '../../utils/lang';
import * as assistTool from '../datatable/assistTool'
import {objectFuncs} from "@amix/tools"
import {
  getNewExpandedRowKeys,
  getNewExpandedRowKeysWhenDataRefresh,
  getPageSelectRowsObj,
  indentSize,
  judgeRowsIncludesRow,
  privateExpandedRowRender
} from './tool.jsx'

const COMPONENT_NAME = 'RoNestedDataTable'
defineOptions({
  name: COMPONENT_NAME,
})

const { filterProps } = objectFuncs
const expandedRowFields = ['__key', '__dataFormId', '__parentRowRecord']

const getNestedDataTableSelectedRows = () => {
  let selectedRows = _this.voList.getSelectedRows()
  // selectedRows = selectedRows.map((row) => {
  //   return {
  //     ...row,
  //     __dataFormId: props.dataFormId,
  //     __parentRowRecord: null
  //   }
  // })
  // _this.sonDataFormList.forEach((sonDataForm) => {
  //   const sonSelectedRows = sonDataForm.getSelectedRows()
  //   sonSelectedRows.forEach((row) => {
  //     selectedRows.push({
  //       ...row
  //     })
  //   })
  // })
  return selectedRows
}
const deleteNestedDataTableRows = (rows) => {
  return new Promise((resolve, reject) => {
    if (!rows || rows.length === 0) {
      reject(new Error(getComponentLangData().deleteAnyData))
      return Modal.error({
        okText: getComponentLangData().confirm,
        title: getComponentLangData().deleteFailed,
        content: getComponentLangData().deleteAnyData
      })
    }
    return rest.post('/nestedDataTableController/deleteNestedDataRows', rows.map((row) => {
      return {
        ...filterProps(row, expandedRowFields),
        __dataFormId: row.__dataFormId
      }
    })).then((res) => {
      resolve(res)
      refresh()
      Message.success(getComponentLangData().deleteSuccess)
    }).catch(e => {
      Modal.error({
        okText: getComponentLangData().confirmInter,
        title: getComponentLangData().deleteFailed,
        content: e.message
      })
      reject(e)
    })
  })
}

const getAllNestedDataTableSelectedRows = () => {
  return [...state.allSelectedRows]
}
const refresh = () => {
  _this.voList.refresh()
  _this.refreshState = true
  state.expandedRowKeys = []
}

const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  defaultSelectedRows: {
    type: Array,
    default: () => []
  },
  crossPageSelect: {
    type: Boolean,
    default: true
  },
  dataFormId: String,
  params:Object,
  majorKey: String,
  disabledRows: Array,
  formReady: Function,
  setFilterVisible: Function,
  setColumnVisible: Function,
  dataReady: Function,
  sonDataForm: Object,
  onSelectRow: Function,
  dataFormMeta: {
    type: String,
    default: '/dataform/meta'
  },
  lazyLoading: {
    type: Boolean,
    default: true
  },
  selectionType: {
    type: String,
    default: 'multiple'
  },
  contextPath:String,
  defaultExpandAllRows:{
    type:Boolean,
    default:false
  },
  className:String,
  parentSelectRow:Function,
  sonSelectedRow:Function,
  expandIcon: Function,
  adBtnOnChange:Function,
  canDrag:{
    type:Boolean,
    default:false
  },
})

const state = reactive({
  expandedRowKeys: [],
  allSelectedRows: [...props.defaultSelectedRows]
})

_this.nestedDataTable = {
  getSelectedRows: getNestedDataTableSelectedRows,
  getAllSelectedRows: getAllNestedDataTableSelectedRows,
  deleteNestedDataTableRows,
  refresh,
  getSonList:()=>_this.sonDataFormList
}
_this.lastSelectedRowKeys = []
_this.voList = null
_this.firstLoad = true
_this.sonDataFormList = []
_this.dataFormMetaMap = new Map()
_this.refreshState = false
_this.getCheckboxProps = (record) => {
  const majorKey = props.majorKey || '__key'
  return {
    disabled: props.disabledRows && props.disabledRows.indexOf(record[majorKey]) !== -1
  }
}
// const sonDataFormId = props.sonDataForm?.dataFormId
// if (sonDataFormId) {
//   dataForm.getMeta(props.dataFormMeta, sonDataFormId,{},props.contextPath).then((res) => {
//     addDataFormMeta(sonDataFormId, res)
//   })
// }

const formReady = (voList) => {
  _this.voList = voList
  props.formReady && props.formReady({
    ...voList,
    ..._this.nestedDataTable
  })
  props.setFilterVisible && props.setFilterVisible.forEach((it) => {
    _this.voList.setFilterVisible(it.code, it.show)
  })
  props.setColumnVisible && props.setColumnVisible.forEach((it) => {
    _this.voList.setColumnVisible(it.code, it.show)
  })
}

const dataReady = (voList) => {
  _this.voList = voList
  const pageData = _this.voList.getData()
  _this.sonDataFormList.forEach((sonDataForm) => {
    sonDataForm.refreshDataList&&sonDataForm.refreshDataList(_this.refreshState)
  })
  _this.refreshState = false
  props.dataReady && props.dataReady({
    ...voList,
    ..._this.nestedDataTable
  })
  _this.lastSelectedRowKeys = []
  if (!props.crossPageSelect && !_this.firstLoad) {
    _this.voList.setSelectedRows([])
    state.allSelectedRows = []
  } else {
    const {
      pageSelectedRows,
      otherPageSelectedRows
    } = getPageSelectRowsObj(pageData, state.allSelectedRows, props.majorKey)
    state.allSelectedRows.splice(0, state.allSelectedRows.length)
    state.allSelectedRows.push(...pageSelectedRows)
    state.allSelectedRows.push(...otherPageSelectedRows)
    _this.voList.setSelectedRows(pageSelectedRows)
    // state.allSelectedRows = state.allSelectedRows
     
    if(!props.defaultExpandAllRows){
      state.expandedRowKeys = getNewExpandedRowKeysWhenDataRefresh(state.allSelectedRows, pageData, state.expandedRowKeys, props.majorKey)
    }
    else{
      //默认展开所有
      state.expandedRowKeys = _this.voList.getData().map(it=>it[props.majorKey])
    }
  }
}

const getDataFormMeta = (dataFormId) => {
  return _this.dataFormMetaMap.get(dataFormId)
}

const addDataFormMeta = (dataFormId, dataFormMeta) => {
  _this.dataFormMetaMap.set(dataFormId, {
    dict: assistTool.dictI18n(dataFormMeta.dict, getComponentLangData),
    meta: dataFormMeta.meta,
    dictMapping:dataFormMeta.dictMapping
  })
}

const selectedRowsChange = (addSelectedRows, cancelSelectedRows) => {
  const newSelectedRows = []
  newSelectedRows.push(...addSelectedRows)
  state.allSelectedRows.forEach((row) => {
    if (!judgeRowsIncludesRow(row, newSelectedRows, props.majorKey) && !judgeRowsIncludesRow(row, cancelSelectedRows, props.majorKey)) {
      newSelectedRows.push(row)
    }
  })
  state.allSelectedRows.splice(0, state.allSelectedRows.length)
  state.allSelectedRows.push(...newSelectedRows)
  props.sonSelectedRow&& props.sonSelectedRow(newSelectedRows)
}

const addSonDataFormRef = (ref) => {
  _this.sonDataFormList.push(ref)
}

const removeSonDataFormRef = (ref) => {
  const index = _this.sonDataFormList.findIndex((value) => {
    return value === ref
  })
  if (index >= 0) {
    _this.sonDataFormList.splice(index, 1)
  }
}

const expandedRowRender = (record, index, indent, expanded) => {
  return privateExpandedRowRender({
    ...record,
    __dataFormId: props.dataFormId,
    __parentRowRecord: undefined
  }, index, indent, expanded, {
    ...filterProps(props, ['defaultSelectedRows']),
    ...props.sonDataForm,
    sonDataForm: props.sonDataForm.sonDataForm,
    majorKey: props.sonDataForm.majorKey,
    columnTemplate: props.sonDataForm.columnTemplate,
    getDataFormMeta,
    addDataFormMeta,
    addSonDataFormRef,
    removeSonDataFormRef,
    allSelectedRows: state.allSelectedRows,
    topMajorKey: props.majorKey,
    selectedRowsChange
  })
}

const onSelectRow = (keyArr, rowArr) => {
    const pageData = _this.voList.getData()
  const addSelectedRows = keyArr.filter((key) => {
    return !_this.lastSelectedRowKeys.includes(key)
  }).map((key) => {
    return pageData.filter((data) => data[props.majorKey] === key)[0]
  })
  const cancelSelectedRows = _this.lastSelectedRowKeys.filter((key) => {
    return !keyArr.includes(key)
  }).map((key) => {
    return pageData.filter((data) => data[props.majorKey] === key)[0]
  })
  selectedRowsChange(addSelectedRows, cancelSelectedRows)
  _this.lastSelectedRowKeys = [...keyArr]
  props.onSelectRow && props.onSelectRow(keyArr, rowArr)
}

const __onExpand = (expanded, record) => {
  console.log(expanded,record);
  const recordKey = record[props.majorKey]
  state.expandedRowKeys = getNewExpandedRowKeys(expanded, state.expandedRowKeys, recordKey)
  console.log(state.expandedRowKeys);
}
//一键收起
const hideAll = () =>{
  state.expandedRowKeys = []
}
//一键展开
const expandAll = () =>{
  state.expandedRowKeys = _this.voList.getData().map(it=>it[props.majorKey])
}

const refreshAllSonForm=(refreshState=false)=>{
     if(!_this.sonDataFormList) return;
  
  _this.sonDataFormList.forEach((sonDataForm) => {    
    sonDataForm.exposed.refreshDataList && sonDataForm.exposed.refreshDataList(refreshState)
  })
}
const parentSelectRow = (keys,rows) =>{
  props.parentSelectRow&&props.parentSelectRow(keys,rows)
  state.allSelectedRows = rows
}
const _renderNestedDatatable = () => {
  let roExpandedRowRender
  if (props.sonDataForm?.dataFormId) {
    roExpandedRowRender = expandedRowRender
  }
  return (
      <div class={props.className?props.className:'amix-son-datatable-div'}>
        <DataTable
            {...filterProps(props, ['defaultSelectedRows','onSelectRow','formReady',])}
            adBtnOnChange={props.adBtnOnChange}
            indentSize={indentSize}
            expandedRowKeys={state.expandedRowKeys}
            expandedRowRender={roExpandedRowRender}
            onExpand={__onExpand}
            dataReady={dataReady}
            formReady={formReady}
            onSelectRow={parentSelectRow}
            getCheckboxProps={_this.getCheckboxProps}
            defaultExpandAllRows={props.defaultExpandAllRows||true}
        >
          {{ ..._this.$slots }}
        </DataTable>
      </div>
  )
}
defineExpose({
  hideAll,
  expandAll,
  refreshAllSonForm
})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
