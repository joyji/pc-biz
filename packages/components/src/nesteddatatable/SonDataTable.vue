<template>
    <component :is="_renderSonDataTable"/>
</template>

<script setup lang="jsx">
import * as dataForm from '../../utils/dataform'
import * as assistTool from '../datatable/assistTool'
// import RoEasyTable from '../datatable/easyTable'
import EditableCell from '../datatable/editableCell'
import {getComponentLangData} from '../../utils/lang'
import {
  getNewExpandedRowKeys,
  getNewExpandedRowKeysWhenDataRefresh,
  getPageSelectRowsObj,
  indentSize,
  privateExpandedRowRender
} from './tool.jsx'
import {objectFuncs} from "@amix/tools"
import {isEmpty} from "@amix/tools/src/utils";
const {getValue} = objectFuncs

const { _prefix } = inject('GLOBAL_CONFIG', {})
const currentInstance=getCurrentInstance();
const { proxy } =currentInstance;
const _this = proxy
const attrs = useAttrs()
const props = defineProps({
  lazyLoading: {
    type: Boolean,
    default: true,
  },
  crossPageSelect: {
    type: Boolean,
    default: true
  },
  selectionType: {
    type: String,
    default: 'single'
  },
  sonDataForm: Object,
  getCheckboxProps: Object,
  closeSelection: String,
  expandedRowRenderParam: Object,
  getParamFunc: Function,
  addDataFormMeta: Function,
  majorKey: String,
  allSelectedRows: Array,
  topMajorKey: String,
  getDataFormMeta: Function,
  dataFormId: String,
  addSonDataFormRef: Function,
  disabledContainer: {
    type: [Boolean, String]
  },
  filterItemsL: Array,
  filterMultiple: Array,
  disIndexColumn: Array,
  filterTitleProp: Object,
  operationObject: Object,
  columnTemplate: Object,
  onSelectRow: Function,
  selectedRowsChange: Function,
  removeSonDataFormRef: Function,
  dataFormMeta: {
    type: String,
    default: '/dataform/meta'
  },
  dataFormDataList: {
		type: String,
		default: '/dataform/data/list'
	},
  pageSize: {
    type: Number,
    default: 10
  },
  contextPath:String,
  onSelectAll:Function,
  defaultExpandAllRows:{
    type:Boolean,
    default:false
  },
  pagination:{
    type:[Object,Boolean]
  }
})

const filterTitleChecked = (checkedKeys, filterTitleKeys) => {
  const dataFormElements = props.getDataFormMeta(props.dataFormId)?.meta?.elements || []
  const eles = dataFormElements.map(item => {
    if (checkedKeys.contains(item.code)) {
      return {
        ...item,
        elementUIHint: {
          ...item.elementUIHint,
          visibleData: true
        }
      }
    } else if (filterTitleKeys.contains(item.code)) {
      return {
        ...item,
        elementUIHint: {
          ...item.elementUIHint,
          visibleData: false
        }
      }
    }
    return item
  })
  state.columns = columnsHandler(eles,filterTitleChecked, props.dataFormId,'','N')
}
const _renderColumns = (text, comp, record, index, column) => {
  const elementUIHint = {
    ...column.elementUIHint,
    decimalDigits: column.decimalDigits,
    multiplier: column.multiplier
  }
  return (
            <EditableCell
                key={column.code}
                record={record}
                id={column.code + index}
                disabledContainer={props.disabledContainer}
                elementUIHint={elementUIHint}
                comp={comp}
                column={column}
                editable={false}
                tipsLangData={getComponentLangData?.tips || {}}
                placeholderLangData={getComponentLangData?.placeholder || {}}
                value={text}
                item={{
                  ...column
                }}                
                param={{ dataFormId: props.dataFormId }}
            />
  )
}
const divideIntoGroups = (value) => {
  return value.map((item) => {
    if (item?.colSource?.group) {
      if (item?.colSource?.subGroup) {
        return {
          ...item,
          group: item.colSource.group.indexOf(':') !== -1 ? item.colSource.group.split(':')[1] : item.colSource.group,
          subGroup: item.colSource.subGroup.indexOf(':') !== -1 ? item.colSource.subGroup.split(':')[1] : item.colSource.subGroup
        }
      }
      return {
        ...item,
        group: item.colSource.group.indexOf(':') !== -1 ? item.colSource.group.split(':')[1] : item.colSource.group
      }
    }
    return item
  })
}
const transformColumns = (value, group) => {
  const finallyData = [];
  let itemObj = {};
  const exit = [];
  for (let i = 0; i < value.length; i++) {
    if (!value[i][group]) {
      finallyData.push(value[i]);
    } else if (!exit.includes(value[i][group])) {
      itemObj.title = value[i][group];
      itemObj.children = [].concat(value[i]);
      for (let j = i + 1; j < value.length; j++) {
        if (value[i][group] === value[j][group]) {
          itemObj.children.push(value[j]);
        }
      }
      exit.push(value[i][group]);
      finallyData.push(itemObj);
      itemObj = {};
    }
  }
  return finallyData;
};
//table 首列序号
const columnFilter = (filterTitle, filterTitleChecked, dataformId, titleFilterValue) => {
  titleFilterValue = Array.isArray(titleFilterValue) ? titleFilterValue : []
  return {
    className: 'ro-data-table-first-td',
    title: '#',
    dataIndex: '__i',
    key: '__i',
    sortCode: '0',
    width:50,
    fixed:'left',
    // filterDropdown: ({clearFilters, confirm}) => {
    //   return (
    //     <TreeFilterTitle
    //       confirm={confirm}
    //       clearFilters={clearFilters}
    //       filterTitleChecked={filterTitleChecked}
    //       filterTitle={filterTitle}
    //       dataformId={dataformId}
    //       titleFilterValue={titleFilterValue}
    //     />
    //   )
    // },
    render: (text, record, index, pageSize, pageIndex) => {
      return (
          <div
              key="__i"
              record={record}
              readOnly
              style={{ padding: '0 5px' }}
          >
            {(pageIndex * pageSize) + index + 1}
          </div>
      )
    }
  }
}

const getDefaultAlignStyle = () => {
  return 'left'
}
const getDefaultWidthStyle = (item) => {
  let width;
  switch (item.dataType) {
      // case 'Date':
      //   width  = '150px';
      //   break;
      // case 'Double':
      //   width =  '100px';
      //   break;
    default:
      width =  'auto';
      break;
  }

  return width;
}

const setTableCellWidth = (htmlStyle, column) => {
  if (htmlStyle.width) {
    const ret = htmlStyle.width
    return (typeof ret !== 'number' || (/^(100|[1-9]?\d(\.\d\d?)?)%$/.test(ret)))
        ? ret
        : Number((htmlStyle.width+'').replace(/[^0-9]/ig, ''))
  }
  return getDefaultWidthStyle(column)
}

const useSortCode = (array) => {
  return array.sort((v1, v2) => {
    if (v1.sortCode && v2.sortCode) {
      return v1.sortCode.valueOf() - v2.sortCode.valueOf()
    }
    return 0
  })
}
const columnsHandler = (columns, filterTitleChecked, dataformId, titleFilterValue, withColumnFilter='Y') => {
  let filtCol = columns && columns.filter(column => column.elementUIHint.visible) || [];
  let flag = false;
  columns && columns.forEach(item => {
    if (item.elementUIHint.visibleData) {
      flag = true;
    }
  });
  if (flag) {
    filtCol = filtCol.filter(column => column.elementUIHint.visibleData) || [];
  }
  useSortCode(filtCol);
  filtCol = filtCol.map((column) => {
    let htmlStyle = {};
    try {
      htmlStyle = (column.elementUIHint.htmlStyle && JSON.parse(column.elementUIHint.htmlStyle))
          || {};
    } catch (e) {
      Modal.error({
        title: getComponentLangData().fieldInter,
        content: `${column.name}[${column.code}]${column.elementUIHint.htmlStyle}`,
      });
    }

    if (props.filterItems && Object.keys(props.filterItems).includes(column.code)) {
      return {
        title: getValue({}, column.nameI18nCode || '') || column.name,
        dataIndex: column.code,
        key: column.code,
        sortCode: column.sortCode,
        sorter: column.sortable,
        filters: props.filterItems[column.code],
        filterMultiple: props.filterMultiple[column.code],
        align: htmlStyle.align || getDefaultAlignStyle(column),
        width: setTableCellWidth(htmlStyle, column),
        // width: htmlStyle.width && Number(htmlStyle.width) || getDefaultWidthStyle(column),
        render: (text, record, index) => _renderColumns(isEmpty(text) ? column.defaultValue : text,
            column.elementUIHint.editStyle, record, index, column),
        colSource: column,
        fixed:column.fixed
      };
    }

    return {
      title: getValue(getComponentLangData?.dataform || {}, column.nameI18nCode || '') || column.name,
      dataIndex: column.code,
      key: column.code,
      sortCode: column.sortCode,
      sorter: column.sortable,
      align: htmlStyle.align || getDefaultAlignStyle(column),
      width: setTableCellWidth(htmlStyle, column),
      // // width: htmlStyle.width && Number(htmlStyle.width) || getDefaultWidthStyle(column),
      render: (text, record, index) => _renderColumns(isEmpty(text) ? column.defaultValue : text,
          column.elementUIHint.editStyle, record, index, column),
      colSource: column,
      fixed:column.fixed
    };
  });
  filtCol = transformColumns(divideIntoGroups(filtCol), 'group').map((item) => {
    if (item.children) {
      return {
        ...item,
        children: transformColumns(item.children, 'subGroup'),
      };
    }
    return item;
  });
  if (props.disIndexColumn) {
    return filtCol;
  }
  let filterTitle = columns.filter(fit => fit.elementUIHint.visible === true).map(item => {
    return {
      'title': getValue(getComponentLangData?.dataform || {}, item.nameI18nCode || '') || item.name, // 国际化代码
      'key': item.code
    }
  });
  if(withColumnFilter === 'Y'){
    filtCol.unshift(columnFilter(filterTitle, filterTitleChecked, dataformId, titleFilterValue));
  }
  return filtCol;
};


const getColumnsByDataFormMeta = (dataFormMeta) => {
  if (!dataFormMeta) {
    return
  }
  const colElements = dataFormMeta.meta.elements || []

  let dict = {}
  Object.keys(dataFormMeta.dictMapping).map(item=>{
      dict[item] = dataFormMeta.dict[dataFormMeta.dictMapping[item]]
  })


  assistTool.useSortCode(colElements)
  let columns = columnsHandler(colElements,filterTitleChecked, props.dataFormId,'','N')

    columns=columns.map((col) => {
      if (props.columnTemplate && props.columnTemplate[col.key]) {
          col.customRender=props.columnTemplate[col.key];//处理自定义列回调
      }

      const parentRecord=props.getParamFunc?.(props.expandedRowRenderParam.record.record)
      
      return ({
        ...col,
        customRender: ({ text, record, index }) => {
          if(col.customRender){
            record.parent=parentRecord;
          }
          //列表字段对应字典的值
          text=assistTool.getDictName(dict, col.key, text);
          return col.customRender
            ? col.customRender({ text, record, index})
            : col.render && col.render(text, record, index);
        }
      })  
    })
  return columns
}
const dataFormMeta = props.getDataFormMeta(props.dataFormId)
const state = reactive({
  columns: getColumnsByDataFormMeta(dataFormMeta) || [],
  responseData: {},
  loading: false,
  selectedRowKeys: [],
  expandedRowKeys: []
})
_this.lastSelectedRowKeys = []
// const sonDataFormId = props.sonDataForm?.dataFormId
// const sonDataFormMeta = props.getDataFormMeta(sonDataFormId)
// if (sonDataFormId && !sonDataFormMeta) {
//   debugger
//   dataForm.getMeta(props.dataFormMeta, sonDataFormId,{},props.contextPath).then((res) => {
//     props.addDataFormMeta(sonDataFormId, res)
//   })
// }

onBeforeUnmount(
  () => {
    // props.removeSonDataFormRef(_this)
    props.removeSonDataFormRef(currentInstance)
  }
)
onMounted(() => {
  const sonDataFormId = props.dataFormId
  const sonDataFormMeta = props.getDataFormMeta(sonDataFormId)

  if (sonDataFormId && !sonDataFormMeta) {
    dataForm.getMeta(props.dataFormMeta, sonDataFormId,assistTool.serializeParam('1=1'),props.contextPath).then((res) => {
      props.addDataFormMeta(sonDataFormId, res)
    })
  }

  refreshDataList()
  // _this.refreshDataList=refreshDataList();

  props.addSonDataFormRef(currentInstance)
})

const refreshDataList = (clearState = false) => {  
  state.loading = true
  const paramStr = assistTool.serializeParam(props.getParamFunc?.(props.expandedRowRenderParam.record.record) || '1=1') || '1=1'
  dataForm.getDataList(props.dataFormDataList, props.dataFormId, paramStr, '1=1', 0, props.pageSize, {},props.contextPath).then((res) => {
    let dataList = res.body?.dataList || []
    dataList = dataList.map((data) => {
      return {
        ...data,
        __key: data[props.majorKey] || Math.uuid()
      }
    })
    res.body = {
      dataList
    }
    if (!props.getDataFormMeta(props.dataFormId)) {
      props.addDataFormMeta(props.dataFormId, res)
    }
    let columns = state.columns
   
    //去掉条件，确保在外部更新了子列表的字典字段之后，可以回写最新的值到页面上
    // if (columns.length === 0) {
      columns = getColumnsByDataFormMeta(res)
    // }

    let newSelectedRowKeys = state.selectedRowKeys.filter((key) => {
      return dataList.some((row) => {
        return row.__key === key
      })
    })
    let newExpandedRowKeys = state.expandedRowKeys.filter((key) => {
      return dataList.some((row) => {
        return row.__key === key
      })
    })
    if (clearState || !props.crossPageSelect) {
      newSelectedRowKeys = []
      newExpandedRowKeys = []
      __onSelect(newSelectedRowKeys, [], res)
    } else {
      _this.lastSelectedRowKeys = []
      const completeDataList = dataList.map((row) => {
        return {
          ...row,
          __dataFormId: props.dataFormId,
          __parentRowRecord: { ...props.expandedRowRenderParam.record }
        }
      })
      const { pageSelectedRows } = getPageSelectRowsObj(completeDataList, props.allSelectedRows, props.topMajorKey)
      pageSelectedRows.forEach((row) => {
        if (!newSelectedRowKeys.includes(row.__key)) {
          newSelectedRowKeys.push(row.__key)
        }
      })
      const parentRows = props.allSelectedRows.map((row) => {
        return row.__parentRowRecord || {}
      })
      newExpandedRowKeys = getNewExpandedRowKeysWhenDataRefresh(props.allSelectedRows, completeDataList, newExpandedRowKeys, props.topMajorKey)
    }
    // __onSelect(newSelectedRowKeys, __getRowRecordWithByKeys(newSelectedRowKeys, res), res)
    state.responseData = res
    state.loading = false
    state.columns = columns
    state.expandedRowKeys = newExpandedRowKeys
  }).catch((err) => {
    console.error(err)
    state.loading = false
  })
}

const __getRowByKey = (key, responseData) => {
  return (responseData || state.responseData).body.dataList.find((data) => {
    return data.__key === key
  })
}

const __getRowRecordWithByKeys = (keyArr, responseData) => {
  return keyArr.map((key) => {
    const rowRecord = __getRowByKey(key, responseData)
    return {
      ...rowRecord,
      __dataFormId: props.dataFormId,
      __parentRowRecord: { ...props.expandedRowRenderParam.record }
    }
  })
}

const getSelectedRows = () => {
  return __getRowRecordWithByKeys(state.selectedRowKeys)
}


const expandedRowRender = (record, index, indent, expanded) => {
  return privateExpandedRowRender({
    ...record,
    __dataFormId: props.dataFormId,
    __parentRowRecord: {
      ...props.expandedRowRenderParam.record
    }
  }, index, indent, expanded, {
    ...props,
    ...props.sonDataForm,
    sonDataForm: props.sonDataForm.sonDataForm,
    majorKey: props.sonDataForm.majorKey,
    onSelectRow: props.sonDataForm.onSelectRow,
    columnTemplate: props.sonDataForm.columnTemplate
  })
}

const __onRow = (record) => {
  return {
    onClick: event => {
      __rowOnClick(event, record)
    }
  }
}

const __rowOnClick = (event, record) => {
  if (state.selectedRowKeys.includes(record.__key)) {
    state.selectedRowKeys = state.selectedRowKeys.filter((key) => {
      return record.__key !== key
    })
  } else {
    if (props.selectionType === 'multiple') {
      state.selectedRowKeys.push(record.__key)
    } else {
      state.selectedRowKeys = [record.__key]
    }
  }
  __onSelect(state.selectedRowKeys)
}

const __rowOnClassName = (record, index) => {
  let className = 'ant-table-row  ant-table-row-level-0'
  if (!props.closeSelection) {
    if (props.selectionType !== 'multiple') {
      const selected = state.selectedRowKeys.includes(record?.__key)
      if (selected) {
        className = `ant-table-row  ant-table-row-level-0 ${_prefix}-data-table-row-selected`
      }
    }
  }
  return className
}

const __onSelect = (selectedRowKeys, rows, responseData) => {
  const addSelectedRowKeys = selectedRowKeys.filter((key) => {
    return !_this.lastSelectedRowKeys.includes(key)
  })
  const cancelSelectedRowKeys = _this.lastSelectedRowKeys.filter((key) => {
    return !selectedRowKeys.includes(key)
  })
  _this.lastSelectedRowKeys = [...selectedRowKeys]
  state.selectedRowKeys = selectedRowKeys
  props.onSelectRow && props.onSelectRow(selectedRowKeys, __getRowRecordWithByKeys(selectedRowKeys, responseData),props.expandedRowRenderParam.record.record)
  props.selectedRowsChange(__getRowRecordWithByKeys(addSelectedRowKeys, responseData), __getRowRecordWithByKeys(cancelSelectedRowKeys, responseData))
}
const setSelectedRows= (rowKeys) =>{
  // state.selectedRowKeys = rowKeys
  __onSelect(rowKeys)
}
const __onExpand = (expanded, record) => {
  const recordKey = record.__key
  state.expandedRowKeys = getNewExpandedRowKeys(expanded, state.expandedRowKeys, recordKey)
}

const _renderSonDataTable = () => {
  let expandRowRender
  if (props.sonDataForm?.dataFormId) {
    expandRowRender = expandedRowRender
  }
  const rowSelection = !props.closeSelection && props.selectionType === 'multiple'
    ? {
        type: 'checkbox',
        selections: true,
        selectedRowKeys: state.selectedRowKeys,
        onChange: __onSelect,
        getCheckboxProps: props.getCheckboxProps,
        onSelectAll: props.onSelectAll,
        defaultExpandAllRows:props.defaultExpandAllRows
      }
    : null
  return <ATable 
                rowSelection={rowSelection}
                size={'small'}
                columns={state.columns}
                dataSource={state.responseData.body?.dataList}
                indentSize={indentSize}
                expandedRowKeys={state.expandedRowKeys}
                expandedRowRender={expandRowRender}
                onExpand={__onExpand}
                pagination={props.pagination}
                pageSize={props.pageSize}
                loading={state.loading}
                onRow={__onRow}
                rowclass={__rowOnClassName}
                rowKey={'__key'}
            />
}
defineExpose({
  refreshDataList,
  setSelectedRows,
  getSelectedRows,
  getData:()=>state.responseData.body?.dataList,
  getParentRecord:()=>props.getParamFunc?.(props.expandedRowRenderParam.record.record),
})
</script>

<style lang="less">
  @import url('./style/index.less');
</style>
