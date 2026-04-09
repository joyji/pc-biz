<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import {AdSearch, Button, Modal, Pagination, QuickSearch, rest, Spin} from '..'
import * as assistTool from '../datatable/assistTool'
import * as dataForm from '../../utils/dataform'
import {getDataformPermissions} from '../../utils/permissions'
import {cache} from "@amix/tools"
import {getComponentLangData} from '../../utils/lang'

const COMPONENT_NAME = 'RoListItem'
defineOptions({
  name: COMPONENT_NAME,
})

const {buttonPermissionType, _prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  showPagination: {
    type: Boolean,
    default: true
  },
  pageSize: {
    type: Number,
    default: 10
  },
  rowTemplate: {
    type: String,
    default: ''
  },
  dataReady: Function,
  formReady: Function,
  dataFormId: String,
  params: Object,
  onSelect: Function,
  closeSelection: Boolean,
  size: String,
  hideAdBtn: Boolean,
  dataFormDataList: {
		type: String,
		default: '/dataform/data/list'
	},
  dataFormDataListDelete: {
		type: String,
		default: '/dataform/delete/list'
	},
})
const state = reactive({
  selectedRows: [],
  buttons: [],
  dataBody: {},
  totalCount: 0,
  pageIndex: 0,
  pageSize: props.pageSize,
  dataSource: [],
  loading: false,
  adSearch: false,
  meta: {},
  dict: {},
  filters: [],
  adSearchTerm: {},
  rowTemplate: props.rowTemplate,
  filterFootVisible: true,
  filterTemplate: null,
  filterItemTemplate: null,
  
  contextPath:String
})
const _this = getCurrentInstance().proxy
_this.flag = true
_this.button = []
_this.buttonFlag = true
_this.colElements = []

onMounted(() => {
  _this.table = {
    addButton,
    removeRows,
    deleteRows,
    refresh,
    getData,
    removeData,
    saveData,
    setFilterTemplate,
    setFilterItemTemplate,
    setFilterValue,
    getFilter,
    setFilterExpanded,
    setFilterFooterVisible,
    doSearch,
    getDictItem,
    getColumnMeta,
    setRowTemplate,
    getSelectedRow
  }
  props.formReady && props.formReady(_this.table)
  _getDataList(props.dataFormId, props.params, state.pageIndex, state.pageSize).then(() => {
    props.dataReady && props.dataReady(_this.table)
  })
})

watch(() => props, (newProps, oldProps) => {
  if (newProps.pageSize !== oldProps.pageSize) {
    state.pageSize = newProps.pageSize
  }
  if (newProps.rowTemplate !== oldProps.rowTemplate) {
    state.rowTemplate = newProps.rowTemplate
  }
  const nextParams = newProps.params && rest.serializeParam(newProps.params)
  const thisParams = oldProps.params && rest.serializeParam(oldProps.params)
  props.formReady && props.formReady(_this.table)
  if ((nextParams !== thisParams) || (newProps.dataFormId !== oldProps.dataFormId)) {
    _getDataList(newProps.dataFormId, newProps.params, state.pageIndex, state.pageSize)
  }
}, {deep: true})

onBeforeUnmount(() => {
  _this.flag = false
})

const getDictItem = (dictCode, itemCode) => {
  const item = state.dict[dictCode] || []
  return item.filter(d => d.code === itemCode)[0]
}

const getColumnMeta = (fieldCode) => {
  const fields = state.meta.elements || []
  return fields.filter(field => field.code === fieldCode)[0]
}

const setFilterTemplate = filterJsx => state.filterTemplate = filterJsx

const getFilter = () => Object.assign({}, state.adSearchTerm)

const setFilterItemTemplate = (field, itemTemplate) => {
  _this.filterItems[field] = itemTemplate
  if (field && itemTemplate && _this.filterItemFlag) {
    state.filterItemTemplate = {..._this.filterItems}
  }
}

const setFilterValue = (term, cb) => {
  state.adSearchTerm = Object.assign({}, state.adSearchTerm, term)

  cb && cb(state.adSearchTerm)
}

const setFilterExpanded = bool => state.adSearch = bool

const setFilterFooterVisible = bool => state.filterFootVisible = bool

const setRowTemplate = (rowTemplate) => {
  state.rowTemplate = rowTemplate
}

const getSelectedRow = () => {
  return state.dataSource
      .filter(d => d.__key === state.selectedRows[0])
}

const getData = () => state.dataSource

const addButton = (button) => {
  state.buttons = state.buttons.concat(button)
}

const removeData = () => state.dataSource = []

const saveData = (rows) => {
  // 此处修改是否需要修改请求头
  const result = getDataformPermissions(cache.getCache('permissions'), props.dataFormId, buttonPermissionType)
  let type = 'post'
  if (result === 4) {
    Modal.error({
      title: '保存失败',
      content: '无权访问'
    })
    // eslint-disable-next-line prefer-promise-reject-errors
    return Promise.reject('无权访问')
  } else if (result === 3) {
    type = 'put'
  }
  return new Promise((resolve, reject) => {
    if ((!rows || rows.length === 0) && (!state.dataSource || state.dataSource.length === 0)) {
      reject(new Error(getComponentLangData().noDataSave))
      return Modal.error({
        title: getComponentLangData().saveFailed,
        content: getComponentLangData().noDataSave
      })
    }
    state.loading = true
    return dataForm.saveDataList(props.dataFormId, rows || state.dataSource, type,props.contextPath)
        .then((res) => {
          state.loading = false
          resolve(res)
        }).catch((e) => {
          Modal.error({
            title: getComponentLangData().saveFailed,
            content: e.message
          })
          state.loading = false
          reject(e)
        })
  })
}

const deleteRows = (rows) => {
  state.loading = true

  return new Promise((resolve, reject) => {
    if (!rows || rows.length === 0) {
      reject(new Error(getComponentLangData().deleteAnyData))
      return Modal.error({
        title: getComponentLangData().deleteFailed,
        content: getComponentLangData().deleteAnyData
      })
    }
    return dataForm.deleteDataList(props.dataFormDataListDelete, props.dataFormId, rows,props.contextPath)
        .then((res) => {
          resolve(res)
          refresh(null, null, state.dataSource.length === 1 ? 0 : null)
        }).catch((e) => {
          Modal.error({
            title: getComponentLangData().deleteFailed,
            content: e.message
          })
          reject(e)
          state.loading = false
        })
  })
}

const removeRows = (rows, callback) => {
  if (Array.isArray(rows)) {
    state.dataSource = state.dataSource.filter(item = !rows.includes(item))
    callback && callback()
  } else {
    state.dataSource = state.dataSource.filter(item => rows.__key !== item.__key)
    callback && callback()
  }
}

const refresh = (dataFormIdX, paramsX, pageIndexX) => {
  return _getDataList(dataFormIdX || props.dataFormId, paramsX || props.params,
      pageIndexX || state.pageIndex, state.pageSize)
      .then(() => state.selectedRows = [])
}

const doSearch = () => _adSearchRequest()

const _getDataList = (dataFormId, params, index, size, scParam) => {
  state.loading = true
  return dataForm.getDataList(props.dataFormDataList, dataFormId, rest.serializeParam(params || '1=1'),
      'sort_code=ASC', index, size, scParam,props.contextPath)
      .then((res) => {
        _this.colElements = (res.meta && res.meta.elements) || []
        if (_this.flag) {
          state.dataBody = res.body || {}
          state.dataSource = (res.body && _addUUID(res.body.dataList)) || []
          state.pageIndex = res.body && res.body.index
          state.pageSize = res.body && res.body.size
          state.totalCount = res.body && res.body.totalRowCount
          state.meta = res.meta
          state.loading = false
          state.dict = res.dict
          state.filters = (res.meta && res.meta.filters) || []
        }
      }).catch((e) => {
        Modal.error({
          title: getComponentLangData().obtainListDataFailed,
          content: e.message
        })
        state.loading = false
      })
}

const _addUUID = (dataSource) => {
  return dataSource.map((item) => {
    return {
      ...item,
      __key: item.__key || Math.uuid()
    }
  })
}

const _getRowTemplate = (data, row) => {
  if (typeof state.rowTemplate === 'string') { // rowTemplate不支持字符串，无实际意义,这里为了兼容rowTemplate为空时处理
    return (<div>{state.rowTemplate}</div>)
  } else if (typeof state.rowTemplate === 'function') {
    return state.rowTemplate(data, row)
  }
  return state.rowTemplate
}

const _onChange = (page, pageSize) => {
  const reducedTerm = assistTool.reduceObj(state.adSearchTerm, state.dict)

  state.pageIndex = page - 1
  state.pageSize = pageSize

  _getDataList(props.dataFormId, props.params, page - 1, pageSize, reducedTerm).then(() => {
    props.dataReady && props.dataReady(_this.table)
  })
}

const _onShowSizeChange = (current, pageSize) => {
  const reducedTerm = assistTool.reduceObj(state.adSearchTerm, state.dict)
  state.pageSize = pageSize
  state.pageIndex = current - 1

  _getDataList(props.dataFormId, props.params, state.pageIndex, pageSize, reducedTerm)
      .then(() => {
        props.dataReady && props.dataReady(_this.table)
      })
}

const _rowClick = (e, key) => {
  if (state.selectedRows[0] === key) {
    state.selectedRows = []

    props.onSelect && props.onSelect([])
  } else {
    state.selectedRows = [key]
    props.onSelect && props.onSelect(state.dataSource
        .filter(d => d.__key === key))
  }
}

const _adBtnState = (value) => {
  state.adSearch = value
}

const _quickSearchRequest = (value) => {
  _getDataList(props.dataFormId, props.params, 0, state.pageSize, {__quick: value})
}

const _adSearchRequest = () => {
  const reducedTerm = assistTool.reduceObj(state.adSearchTerm, state.dict)
  return _getDataList(props.dataFormId, props.params, 0, state.pageSize, reducedTerm)
      .then(() => {
        state.adSearchTerm = reducedTerm
      })
}

const render = () => {
  return (
      <Spin spinning={state.loading}>
        <div>
          <div>
            {state.buttons && state.buttons.map(item =>
                (<Button
                    key={item.name}
                    style={{margin: 2, ...item.style}}
                    icon={item.icon}
                    onClick={item.onClick}
                    type={item.type}
                    disabled={item.selectBind && (props.closeSelection || state.selectedRows.length === 0)}>
                  {item.name}
                </Button>))
            }
          </div>
          <div>
            <QuickSearch
                filters={state.filters}
                size={props.size}
                quickSearch={_quickSearchRequest}
                adBtnState={state.adSearch}
                hideAdBtn={props.hideAdBtn}
                adBtnOnChange={_adBtnState}
            />
            {state.filters.length ? <AdSearch
                filters={state.filters}
                adSearchTerm={state.adSearchTerm}
                open={state.adSearch}
                dict={state.dict}
                colElements={_this.colElements}
                adSearchRequest={_adSearchRequest}
                filterTemplate={state.filterTemplate}
                filterItemTemplate={state.filterItemTemplate}
                footVisible={state.filterFootVisible}
            /> : null}
            <div class={`${_prefix}-listitem`}>
              {
                state.dataSource.map((item) => {
                  return (
                      <div
                          class={`${_prefix}-listitem-item`}
                          key={item.__key}
                          style={{background: state.selectedRows[0] === item.__key ? '#fff6e5' : ''}}
                      >
                        <div class={`${_prefix}-listitem-item-line`}>{}</div>
                        <div class={`${_prefix}-listitem-item-content`} onClick={e => _rowClick(e, item.__key)}>
                          {
                            h(_getRowTemplate(state.dataBody, item), {data: state.dataBody, item})

                          }
                        </div>
                      </div>
                  )
                })
              }
            </div>
            <div
                style={props.showPagination ? null : {display: 'none'}}
                class={`${_prefix}-listitem-pagination`}
            >
              <Pagination
                  total={state.totalCount}
                  current={state.pageIndex + 1}
                  onChange={_onChange}
                  onShowSizeChange={_onShowSizeChange}
                  showSizeChanger
                  showQuickJumper
                  size={props.size}
              />
            </div>
          </div>
        </div>
      </Spin>
  )
}

</script>
<style lang="less">
@import url("./style/index.less");
</style>
