<template>
  <component :is="render"/>
</template>

<script setup lang="jsx">
import md5 from 'md5'
import {Button, Message, Modal} from '../../index'
import EditableCell from '../datatable/EditableCell'
// import RoEasyTable from '../datatable/RoEasyTable'
import Form from '../info/Form'
import {objectFuncs} from "@amix/tools"

const COMPONENT_NAME = 'RoInvestigateReport'
defineOptions({
  name: COMPONENT_NAME,
})
const {_prefix} = inject('GLOBAL_CONFIG', {})
const downloadUrl = '/common/FileOperateController/downloadFile'
const {filterProps} = objectFuncs
const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({
  editMode: {
    type: Boolean,
    default: false
  },
  majorKey: {
    type: String,
    default: 'itemCode'
  },
  disabledContainer: {
    type: Boolean,
    default: false
  },
  showTooltips: {
    type: Boolean,
    default: false
  },
  nodeColor: {
    type: Boolean,
    default: null
  },
  footer: Object,
  footerStyle: Object,
  header: String,
  headerStyle: Object,
  modelId: String,
  labelWidth: [Boolean, String],
  valueNullHolder: String,
  labelAlign: String,
  tableBorder: String,
  dataSource: Object,
  dataReady: Function,
  onTableCellChange: Function,
  onInfoCellChange: Function,
  uploadSave: Function
})
const reportData = props.dataSource.reportData || null
const dict = props.dataSource.dict || {}
const reportModel = props.dataSource.reportModel || {}
_this.infoBlockCode = []
_this.currentBlock = {}
_this.form = {}
_this.itemChange = {}
_this.modelName = reportModel.modelName

const state = reactive({
  dataSource: props.dataSource || null,
  dict,
  reportData,
  reportModel,
  confReportBlockPOList: reportModel.confReportBlockPOList || [],
  GroupData: null,
  editMode: props.editMode || false,
  majorKey: props.majorKey,
  tableValidateResult: {},
  detailValidateResult: {}
})

onMounted(() => {
  groupReportData()
  initComponent()
})

// api-start---//
const getData = () => {
  const tempReportData = state.reportData
  // 重新构造table数据，移除组件中使用的临时字段
  const tableKeys = Object.keys(tempReportData)
  tableKeys.forEach((tableKey) => {
    if (tempReportData[tableKey] && Array.isArray(tempReportData[tableKey])) {
      tempReportData[tableKey] = tempReportData[tableKey].map((item) => {
        for (let itemKey in item) { // eslint-disable-line
          if (itemKey !== '__type') {
            item[itemKey] = item[itemKey]; // eslint-disable-line
          } else {
            delete item[itemKey]; // eslint-disable-line
          }
        }
        return item
      })
    }
  })
  // 重新构造detail页面数据
  // _this.infoBlockCode :该模型中所有的详情模块blockCode
  _this.infoBlockCode.forEach((currentBlockCode) => {
    const formData = _this.form[currentBlockCode].getFieldsValue()
    const keys = Object.keys(formData)
    keys.forEach((item) => {
      const blockCode = item.split(':')[0]
      const elementCode = item.split(':')[1]
      if (blockCode && elementCode) {
        tempReportData[blockCode] = {
          ...state.reportData[blockCode],
          [elementCode]: formData[item]
        }
      } else {
        console.warn('blockCode或elementCode为空，请查看meta数据中blockCode或elementCode的值')
      }
    })
  })
  return tempReportData
}

const _getItemValueTable = (blockCode, itemCode, field) => {
  const data = getData()
  if (data[blockCode]) {
    const hitList = data[blockCode].filter(valueItem => valueItem.itemCode === itemCode)
    return hitList[0][field]
  }
  return null
}

const _getItemValueInfo = (blockCode, field) => {
  const data = getData()
  return data?.[blockCode]?.[field] ?? null
}

const getDict = () => state.dict; // eslint-disable-line

const getReportModel = () => state.reportModel; // eslint-disable-line

const validatePassed = () => {
  let flag = true
  const {tableValidateResult, detailValidateResult} = getValidatesList()
  // 获取列表校验信息
  if (tableValidateResult) {
    // 将所有的records保存到数组中
    let tableRecords = []
    Object.values((tableValidateResult)).forEach((groupValue) => {
      Object.values(groupValue).forEach((valueList) => {
        valueList.forEach((rowItem) => {
          tableRecords = tableRecords.concat(Object.values(rowItem?.records))
        })
      })
    })
    if (tableRecords.length) {
      return false
    }
  }
  // 获取详情校验信息
  if (detailValidateResult) {
    let detailRecords = []
    Object.values(detailValidateResult?.records).forEach((ele) => {
      detailRecords = detailRecords.concat(ele)
    })
    flag = !(detailRecords.length)
    return flag
  }
  return flag
}

const getValidatesList = () => {
  const tableValidateResult = getTableValidates()
  const detailValidateResult = getDetailValidates()
  return ({tableValidateResult, detailValidateResult})
}

const getDetailValidates = () => {
  // 处理详情的校验
  const detailBlock = state.confReportBlockPOList.filter(item => item.blockType === 'DETAIL')
  let detailValidateResult = {}
  detailBlock.forEach((blockItem) => {
    const {confReportElementPOList, blockCode} = blockItem
    const reportData = getData() || {}
    const blockData = reportData[blockCode] || {}
    let allValues = {}
    confReportElementPOList.forEach((elementItem) => {
      const formKey = `${blockCode}:${elementItem.elementCode}`
      allValues = {
        [formKey]: blockData[elementItem.elementCode]
      }
      // 对每一个元素都进行遍历
      const validateValuesResult = _validateValuesAsync(
          {[formKey]: {name: formKey, value: allValues[formKey]}}, elementItem
      )
      const errorResult = [validateValuesResult].reduce((a, b) => {
        const fieldName = Object.keys(b)[0]
        a[fieldName] = [...b[fieldName]]; // eslint-disable-line
        return a
      }, {})
      detailValidateResult = {
        ...detailValidateResult,
        records: {
          ...detailValidateResult.records,
          ...errorResult
        }
      }
    })
  })
  state.detailValidateResult = detailValidateResult
  return detailValidateResult
}

const getTableValidates = () => {
  // 处理列表的校验
  const tableBlock = state.confReportBlockPOList.filter(item => item.blockType === 'TABLE')
  let tableValidateResult = {}
  tableBlock.forEach((blockItem) => { // 循环列表的块
    const columns = _getTempColumn(blockItem) // 获取所有的列，也就是表头
    const {blockCode} = blockItem
    // 对数据分组,分组的Map数据，进行遍历操作
    const blockDataMap = state.GroupData.get(blockCode)
    blockDataMap.forEach((itemArray) => {
      itemArray.forEach((dataItem, index) => { // 每一行数据处理，index为行数
        columns
            .sort((a, b) => a.sortCode - b.sortCode)
            .forEach((columnItem) => { // 每一列的数据，columnIndex为每一列的索引
              const value = dataItem?.[columnItem.code] || columnItem.defaultValue // 每一行中，列的值
              const groupCode = dataItem?.groupCode || blockCode // 每一行中，列的值
              const column = {...columnItem, groupCode} // 重新设置groupCode字段
              const res = _validateClientAsync({[column.code]: value}, column)
              const groupValidator = tableValidateResult?.[blockCode]?.[column.groupCode]
              const tempArray = groupValidator ?? []
              if (res && res[0] && res[0][column.code].length > 0) {
                // 返回数组，数组中仅有一个对象，通过>0,判断出有必输项未通过
                if (!tempArray[index]) {
                  for (let i = 0; i < index + 1; i++) { // eslint-disable-line
                    if (!tempArray[i]) {
                      tempArray.push({passed: true, records: {}})
                    }
                  }
                }

                const tempGroupArray = tempArray.map((validate, dex) => {
                  if (dex === index) {
                    return {
                      ...validate,
                      passed: false,
                      records: {
                        ...validate.records,
                        [column.code]: res[0][column.code]
                      }
                    }
                  }
                  return validate
                })
                tableValidateResult = {
                  ...tableValidateResult,
                  [blockCode]: {
                    ...tableValidateResult[blockCode],
                    [column.groupCode]: tempGroupArray
                  }
                }
              } else {
                // 没有不通过的必输项
                const tempGroupArray = tempArray.map((validate, dex) => {
                  if (dex === index) {
                    const tempRecords = {...validate.records}
                    delete tempRecords[column.code]
                    return {
                      ...validate,
                      passed: true,
                      records: tempRecords
                    }
                  }
                  return validate
                })
                tableValidateResult = {
                  ...tableValidateResult,
                  [blockCode]: {
                    ...tableValidateResult[blockCode],
                    [column.groupCode]: tempGroupArray
                  }
                }
              }
            })
      })
    })
  })
  state.tableValidateResult = tableValidateResult
  return tableValidateResult
}

const updateValue = (blockCode, itemCode, field, value, callbackfunc) => {
  // 用于更新列表中具体某一列的值
  if (blockCode && itemCode && field) {
    const newBlockData = state.reportData[blockCode] || []
    const tempReportData = {
      ...state.reportData,
      [blockCode]: newBlockData.map((blockItemData) => {
        if (blockItemData.itemCode === itemCode) {
          return {
            ...blockItemData,
            [field]: value
          }
        }
        return blockItemData
      })
    }
    state.reportData = tempReportData
    groupReportData()
    callbackfunc && callbackfunc()
  } else {
    Modal.info({
      title: '更新方法出错',
      content: 'updateValue方法传递参数不能为空，请确认后重新设置！'
    })
  }
}

const updateValues = (blockCode, itemCode, data, callbackfunc) => {
  // 用于更新列表中具体某一列的值
  if (blockCode && itemCode && data) {
    const newBlockData = state.reportData[blockCode] || []
    state.reportData = {
      ...state.reportData,
      [blockCode]: newBlockData.map((blockItemData) => {
        if (blockItemData.itemCode === itemCode) {
          return {
            ...blockItemData,
            ...data
          }
        }
        return blockItemData
      })
    }
    groupReportData()
    callbackfunc && callbackfunc()
  } else {
    Modal.info({
      title: '更新方法出错',
      content: 'updateValue方法传递参数不能为空，请确认后重新设置！'
    })
  }
}

const updateInfoValue = (blockCode, field, value, callbackfunc) => {
  // 用于更新列表中具体某一列的值
  if (blockCode && field) {
    const newBlockData = state.reportData[blockCode] || {}
    const tempReportData = {
      ...state.reportData,
      [blockCode]: {
        ...newBlockData,
        [field]: value
      }
    }
    _this.form[blockCode].setFieldsValue({
      [`${blockCode}:${field}`]: value
    })
    state.reportData = tempReportData
    groupReportData()
    callbackfunc && callbackfunc()
  } else {
    Modal.info({
      title: '更新方法出错',
      content: 'updateInfoValue方法传递参数不能为空，请确认后重新设置！'
    })
  }
}

const updateInfoValues = (blockCode, data, callbackfunc) => {
  // 用于更新列表中具体某一列的值
  if (blockCode && data) {
    const newBlockData = state.reportData[blockCode] || {}
    const tempReportData = {
      ...state.reportData,
      [blockCode]: {
        ...newBlockData,
        ...data
      }
    }
    const updateData = {}
    Object.keys(data).forEach(key => updateData[`${blockCode}:${key}`] = data[key])
    _this.form[blockCode].setFieldsValue(updateData)
    state.reportData = tempReportData
    groupReportData()
    callbackfunc && callbackfunc()
  } else {
    Modal.info({
      title: '更新方法出错',
      content: 'updateInfoValue方法传递参数不能为空，请确认后重新设置！'
    })
  }
}

const _setElementsReadOnly = (blockCode, readOnlyElements, status = false) => {
  if (!(readOnlyElements || blockCode)) {
    return Modal.info({
      title: '',
      content: '接口setColumnsReadOnlys参数不能为空'
    })
  }
  if (!Array.isArray(readOnlyElements)) {
    return Modal.info({
      title: '',
      content: '接口setColumnsReadOnlys第二个参数应为数组'
    })
  }
  _setElementProps(blockCode, readOnlyElements, 'isReadonly', status ? 'Y' : 'N')
  return null
}

const _setElementsRequired = (blockCode, requiredElements, status = false) => {
  if (!(requiredElements || blockCode)) {
    return Modal.info({
      title: '',
      content: '接口setElementsRequired参数不能为空'
    })
  }
  if (!Array.isArray(requiredElements)) {
    return Modal.info({
      title: '',
      content: '接口setElementsRequired第二个参数应为数组'
    })
  }
  _setElementProps(blockCode, requiredElements, 'required', status ? 'Y' : 'N')
  return null
}

const _setElementProps = (blockCode, elementsProps, field, value) => {
  state.confReportBlockPOList = state.confReportBlockPOList.map((blockItem) => {
    if (blockCode === blockItem.blockCode) {
      return {
        ...blockItem,
        confReportElementPOList: blockItem.confReportElementPOList.map((elementItem) => {
          if (elementsProps.includes(elementItem.elementCode)) {
            return {
              ...elementItem,
              [field]: value
            }
          }
          return elementItem
        })
      }
    }
    return blockItem
  })
}

const _setBlockProps = (blockCode, blockProps) => {
  state.confReportBlockPOList = state.confReportBlockPOList.map((blockItem) => {
    if (blockItem.blockCode === blockCode) {
      return {
        ...blockItem,
        ...blockProps,
        blockCode: blockItem.blockCode,
        modelCode: blockItem.modelCode,
        modelVersion: blockItem.modelVersion,
        confReportGroupPOList: blockItem.confReportGroupPOList
      }
    }
    return blockItem
  })
}

const _setGroupProps = (blockCode, groupCode, groupProps) => {
  state.confReportBlockPOList = state.confReportBlockPOList.map((blockItem) => {
    if (blockItem.blockCode === blockCode) {
      return {
        ...blockItem,
        confReportGroupPOList: blockItem.confReportGroupPOList.map((groupItem) => {
          if (groupItem.groupCode === groupCode) {
            return {
              ...groupItem,
              ...groupProps
            }
          }
          return groupItem
        })
      }
    }
    return blockItem
  })
}

// api-end---//
const initComponent = () => {
  _this.component = {
    getData,
    getItemValueTable: _getItemValueTable,
    getItemValueInfo: _getItemValueInfo,
    getDict,
    getReportModel,
    getValidatesList,
    getDetailValidates,
    getTableValidates,
    updateValue,
    updateValues,
    updateInfoValue,
    updateInfoValues,
    validatePassed,
    setElementsReadOnly: _setElementsReadOnly,
    setElementsRequired: _setElementsRequired,
    setBlockProps: _setBlockProps,
    setGroupProps: _setGroupProps,
    setElementProps: _setElementProps,
    setItemOnChange: _setItemOnChange
  }
  props.dataReady && props.dataReady(_this.component)
}
const _setItemOnChange = (itemId, cb) => {
  _this.itemChange[itemId] = cb
}
const groupReportData = () => {
  const GroupData = new Map()
  state.confReportBlockPOList.forEach((blockItem) => {
    if (blockItem.blockType === 'TABLE') {
      const blockDataMap = new Map()
      const blockDataList = state.reportData?.[blockItem.blockCode] ?? []
      // 对每个block的数据进行分组
      if (blockDataList && blockDataList.length) {
        blockDataList.forEach((blockDataListItem) => {
          if (blockDataListItem.groupCode) { // 存在groupCode
            let itemArray = [blockDataListItem]
            if (blockDataMap.get(blockDataListItem.groupCode)) {
              itemArray = blockDataMap.get(blockDataListItem.groupCode)
              itemArray.push(blockDataListItem)
            }
            // 将已分组数据存入到blockDataMap中，同时对数据进行排序
            blockDataMap.set(blockDataListItem.groupCode, itemArray.sort((a, b) => a.sortCode - b.sortCode)); // eslint-disable-line
          } else { // 不存在groupCode
            let itemArray = [blockDataListItem]
            if (blockDataMap.get(blockItem.blockCode)) {
              itemArray = blockDataMap.get(blockItem.blockCode)
              itemArray.push(blockDataListItem)
            }
            // 将已分组数据存入到blockDataMap中，同时对数据进行排序
            blockDataMap.set(blockItem.blockCode, itemArray.sort((a, b) => a.sortCode - b.sortCode)); // eslint-disable-line
          }
        })
      }
      GroupData.set(blockItem.blockCode, blockDataMap)
    } else {
      GroupData.set(blockItem.blockCode, state.reportData[blockItem.blockCode])
    }
  })
  state.GroupData = GroupData
}

const _removeRow = ({record, column}) => {
  // 移除列表中选中行
  const {blockCode} = column
  const tempBlockData = state.reportData[blockCode]
  if (tempBlockData instanceof Array) {
    const tempReportData = {
      ...state.reportData,
      [blockCode]: tempBlockData.filter(blockData => blockData.itemCode !== record.itemCode)
    }
    state.reportData = tempReportData
    groupReportData()
  }
}

const _addRow = ({blockCode, groupCode}) => {
  // 针对列表中行数据进行新增
  const newBlockData = state.reportData[blockCode] || []
  const itemCode = md5(blockCode + new Date().getTime() + newBlockData.length)
  newBlockData.push({
    itemCode,
    groupCode,
    __type: 'newAdd'
  })
  const tempReportData = {
    ...state.reportData,
    [blockCode]: newBlockData
  }
  state.reportData = tempReportData
  groupReportData()
}

const _getTempColumn = ({blockCode, confReportElementPOList}) => {
  return confReportElementPOList.map((elementItem) => {
    return {
      name: elementItem.elementName,
      code: elementItem.elementCode,
      blockCode,
      sortCode: elementItem.sortCode,
      sortable: elementItem.sortCode,
      defaultValue: elementItem.defaultValue,
      isMergeData: elementItem.isMergeData,
      action: elementItem.action,
      downloadField: elementItem.downloadField,
      multipleDownload: elementItem.multipleDownload
    }
  })
}

const _cellEnableEdit = ({elementItem}) => {
  // 进行判断cell能否编辑
  return state.editMode ? elementItem.isReadonly === 'N' : false
}

const _customElementType = (elementCompType) => {
  // 针对个别组件进行个性化设置，获取具体组件名称
  if (elementCompType) {
    try {
      return typeof elementCompType === 'string' ? JSON.parse(elementCompType) : null
    } catch (e) {
      console.error('自定义组件数据格式错误，格式应该使用JSON字符串')
    }
  }
  return null
}

const _reconstructionReplace = (action, record) => {
  // 进行重新构造action和拼接itemCode
  return action?.replace(/\{.+\}/, record[state.majorKey]) ?? null
}

const _constructorAction = (fileUrl) => {
  let action = {}
  if (!fileUrl) return {}
  try {
    const tempAction = JSON.parse(fileUrl)
    if (typeof tempAction === 'object') {
      action = tempAction
    }
  } catch (e) {
    console.error(e)
    Modal.info({
      title: 'JSON格式错误',
      content: 'element中fileUrl字段值格式有误，请确认！'
    })
  }
  return action
}

const _calCellWidth = (confReportElementPOList) => {
  // 通过elements的总数进行计算每一行占比的大小
  const uploadCell = {}
  const baseWidth = 6
  const uploadElements = confReportElementPOList
      .filter(elementItem => elementItem.elementType === 'Upload')
      .map((ele) => {
        uploadCell[ele.elementCode] = `${baseWidth}%`
        return ele
      })
  const firstCell = '20%'
  const restCell = `${(80 - uploadElements.length * baseWidth) / (confReportElementPOList.length - 1 - uploadElements.length)}%`; // eslint-disable-line
  return {firstCell, restCell, uploadCell}
}

const _columnsData = ({
                        confReportElementPOList,
                        blockCode,
                        groupCode,
                        allowAdd,
                        groupItemData,
                        needMergeElementData
                      }) => { // eslint-disable-line
  const {firstCell, restCell, uploadCell} = _calCellWidth(confReportElementPOList)
  return confReportElementPOList.map((elementItem, columnIndex) => {
    const tempColumn = {
      name: elementItem.elementName,
      code: elementItem.elementCode,
      blockCode,
      groupCode,
      sortCode: elementItem.sortCode,
      sortable: elementItem.sortCode,
      defaultValue: elementItem.defaultValue,
      isMergeData: elementItem.isMergeData,
      action: elementItem.action,
      downloadField: elementItem.downloadField
    }

    const isLastCell = columnIndex === confReportElementPOList.length - 1
    const lastEditCellClass = isLastCell && allowAdd === 'Y' ? 'report-row-flex-space-between' : ''
    const cellEnableEdit = _cellEnableEdit({elementItem, allowAdd})
    const blockGroupTableValidateResult = state.tableValidateResult?.[blockCode]?.[groupCode] || []

    // 获取行列合并的数据
    const rowMergeData = needMergeElementData.filter(mergeItem => mergeItem.elementCode === elementItem.elementCode)[0]; // eslint-disable-line
    let tempText = ''
    return {
      title: elementItem.elementName,
      dataIndex: elementItem.elementCode,
      key: elementItem.elementCode,
      width: columnIndex === 0 ? firstCell : (uploadCell[elementItem.elementCode] || restCell),
      customRender: ({text, record, index}) => { // index为每一行的索引
        const customElementCompType = _customElementType(record.elementCompType)
        const action = _reconstructionReplace(tempColumn.action, record)
        const elementUIHint = {
          tips: text,
          reading: !cellEnableEdit,
          placeholder: elementItem.placeholder,
          readOnly: elementItem.isReadonly === 'Y',
          compPrefix: elementItem.compPrefix,
          suffix: elementItem.suffix,
          decimalDigits: elementItem.decimalDigits,
          multiplier: elementItem.multiplier,
          required: elementItem.required,
          elementType: customElementCompType && customElementCompType[elementItem.elementCode] || elementItem.elementType || 'Text', // eslint-disable-line
          action
        }
        let tempRowSpan = null
        if (elementItem.isMergeData === 'Y' && rowMergeData && rowMergeData.mergeData &&
            rowMergeData.mergeData[encodeURI(text)] && rowMergeData.mergeData[encodeURI(text)].groupCode === groupCode) { // eslint-disable-line
          if ((groupItemData &&
              groupItemData.length &&
              !rowMergeData.mergeData[encodeURI(text)].firstCellIsRender)) {
            rowMergeData.mergeData[encodeURI(text)].firstCellIsRender = true
            tempRowSpan = rowMergeData && rowMergeData.mergeData[encodeURI(text)].rowSpan || groupItemData.length; // eslint-disable-line
            // obj.props.rowSpan = tempRowSpan;
          } else {
            if (groupItemData.length === index + 1) {
              rowMergeData.mergeData[encodeURI(text)].firstCellIsRender = false
            }
            tempRowSpan = 0
          }
        } else if (elementItem.isMergeData === 'Y' && rowMergeData && rowMergeData.mergeData && rowMergeData.mergeData[encodeURI(text)]) { // eslint-disable-line
          if ((groupItemData && groupItemData.length && tempText !== text)) {
            tempText = text
            tempRowSpan = rowMergeData && rowMergeData.mergeData[encodeURI(text)].rowSpan || groupItemData.length; // eslint-disable-line
          } else {
            tempText = text
            tempRowSpan = 0
          }
        }
        return <div class={lastEditCellClass}>
          <EditableCell
              rowSpan={2}
              key={record[state.majorKey]}
              record={record}
              elementUIHint={elementUIHint}
              comp={customElementCompType && customElementCompType[elementItem.elementCode] || elementItem.elementType || 'Text'} // eslint-disable-line
              column={tempColumn}
              editable={cellEnableEdit} // 如果能够新增，则设置
              value={text || tempColumn.defaultValue}
              onChange={
                elementUIHint.elementType === 'Upload'
                    ? (uploadStatus, infoFile, callbackObj) => _onTableCellChange({
                      uploadStatus,
                      infoFile,
                      callbackObj,
                      record,
                      index,
                      column: tempColumn
                    }) : // eslint-disable-line
                    (value) => _updateRowsHandler(value, record, index, tempColumn) // eslint-disable-line
              }
              onDeleteDownloadDataItem={(downloadAction) => {
                _deleteTableCellDownloadDataItem({
                  action: downloadAction,
                  record,
                  column: tempColumn
                })
              }}
              options={state.dict[elementItem.elementCode]}
              help={
                blockGroupTableValidateResult[index] &&
                blockGroupTableValidateResult[index].records &&
                blockGroupTableValidateResult[index].records[elementItem.elementCode]
              }
              item={{
                ...tempColumn,
                action
              }}
          />
          {
            isLastCell && allowAdd === 'Y' &&
            <span>
                    <Button
                        style={{marginLeft: 5}}
                        size="small"
                        shape="circle"
                        icon="Icon-Modal-Delete-Nomal"
                        onClick={() => _removeRow({text, record, column: tempColumn})}
                    />
                  </span>
          }
        </div>
      }
    }
  })
}

const _validateClientAsync = (data, column) => { // 列表同步校验
  const currentBlock = state.confReportBlockPOList.filter(blockItem => blockItem.blockCode === column.blockCode); // eslint-disable-line
  const elements = currentBlock[0] && currentBlock[0].confReportElementPOList
  let result = []
  Object.keys(data)
      .filter(d => elements.map(e => e.elementCode).includes(d))
      .forEach((d) => {
        // 根据字段名获取字段的校验数据
        const field = elements.filter(ele => ele.elementCode === d)[0]
        // 初始化字段的校验信息
        const errors = []
        if (!field) {
          result = [{[d]: errors}]
        } else {
          // 1.检查必须
          if (field.required === 'Y' && !data[d]) { // eslint-disable-line
            errors.push({validateType: 'Required', message: `${field.elementName}是必输字段`, passed: false})
            result = [{[d]: errors}]
          } else {
            result = [{[d]: errors}]
          }
        }
      })
  return result
}

const _validateClient = (data, column) => { // 列表异步校验
  const currentBlock = state.confReportBlockPOList.filter(blockItem => blockItem.blockCode === column.blockCode); // eslint-disable-line
  const elements = currentBlock[0] && currentBlock[0].confReportElementPOList
  return Promise.all(
      Object.keys(data)
          .filter(d => elements.map(e => e.elementCode).includes(d))
          .map((d) => {
            return new Promise((res) => {
              // 根据字段名获取字段的校验数据
              const field = elements.filter(ele => ele.elementCode === d)[0]
              // 初始化字段的校验信息
              const errors = []
              if (!field) {
                res({[d]: errors})
              } else {
                // 1.检查必须
                if (field.required === 'Y' && !data[d]) { // eslint-disable-line
                  errors.push({validateType: 'Required', message: `${field.elementName}是必输字段`, passed: false})
                  res({[d]: errors})
                } else {
                  res({[d]: errors})
                }
              }
            })
          })
  )
}

const _onTableCellChange = ({uploadStatus, infoFile, record, column}) => {
  if (uploadStatus === 'done') {
    const opfield = column.code
    const downloadField = column.downloadField
    const value = record[downloadField]
    const downloadDataSource = _getDownloadDataSource(infoFile.response, column, value)
    const updateData = {
      [opfield]: uploadStatus,
      [downloadField]: downloadDataSource
    }
    updateValues(column.blockCode, record.itemCode, updateData)
    Message.success('上传成功')
  }
}

const _updateRowsHandler = (value, record, index, column) => {
  const {blockCode} = column
  if (value !== record[column.code]) {
    const newData = state.reportData[blockCode].map((ele) => {
      if (ele[state.majorKey] === record[state.majorKey]) {
        return {...ele, [column.code]: value}
      }
      return ele
    })
    state.reportData = {...state.reportData, [column.blockCode]: newData}
    props.onTableCellChange && props.onTableCellChange({
      blockCode,
      elementCode: column.code,
      itemCode: record.itemCode,
      value,
      name: column.name,
      groupCode: column.groupCode
    })
    groupReportData()
    _updateTableValidateResult(value, index, column) // 开始校验-更新tableValidateResult值，进行重新校验
  }
  ;
}
const _updateTableValidateResult = (value, index, column) => { // 开始校验-更新tableValidateResult值，进行重新校验
  const {blockCode} = column
  _validateClient({[column.code]: value}, column) // eslint-disable-line
      .then((res) => {
        const groupValidator = state.tableValidateResult[blockCode] && state.tableValidateResult[blockCode][column.groupCode]; // eslint-disable-line
        const tempArray = groupValidator ? [...groupValidator] : []
        if (res && res[0] && res[0][column.code].length > 0) {
          if (!tempArray[index]) {
            for (let i = 0; i < index + 1; i++) { // eslint-disable-line
              if (!tempArray[i]) {
                tempArray.push({passed: true, records: {}})
              }
            }
          }
          const tempGropuArray = tempArray.map((validate, dex) => {
            if (dex === index) {
              return {
                ...validate,
                passed: false,
                records: {
                  ...validate.records,
                  [column.code]: res[0][column.code]
                }
              }
            }
            return validate
          })
          state.tableValidateResult = {
            ...state.tableValidateResult,
            [blockCode]: {
              ...state.tableValidateResult[blockCode],
              [column.groupCode]: tempGropuArray
            }
          }
        } else {
          const tempGropuArray = tempArray.map((validate, dex) => {
            if (dex === index) {
              const tempRecords = {...validate.records}
              delete tempRecords[column.code]
              return {
                ...validate,
                passed: true,
                records: tempRecords
              }
            }
            return validate
          })
          state.tableValidateResult = {
            ...state.tableValidateResult,
            [blockCode]: {
              ...state.tableValidateResult[blockCode],
              [column.groupCode]: tempGropuArray
            }
          }
        }
      })
      .catch((error) => {
        console.error(error)
      })
}

const _validateValues = (values, currentElement) => { // 详情异步校验
  return new Promise((validateRes) => {
    const value = values[Object.keys(values)[0]]
    let errors = []
    const val = value.value === 0 ? '0' : value.value
    if (!currentElement) {
      validateRes({[value.name]: errors})
    } else {
      if (currentElement.required === 'Y' && !val) { // eslint-disable-line
        errors = [{
          validateType: 'Required',
          message: `${currentElement.elementName}不能为空`
        }]
        validateRes({[value.name]: errors})
      } else {
        validateRes({[value.name]: errors})
      }
    }
  })
}

const _validateValuesAsync = (values, currentElement) => { // 详情同步校验
  const value = values[Object.keys(values)[0]]
  let errors = []
  const val = value.value === 0 ? '0' : value.value
  if (!currentElement) {
    return {[value.name]: errors}
  } else if (currentElement.required === 'Y' && !val) { // eslint-disable-line
    errors = [{validateType: 'Required', message: `${currentElement.elementName}不能为空`}]
    return {[value.name]: errors}
  }
  return {[value.name]: errors}
}

const _onValuesChange = (props, values, allValues) => {
  const {confReportElementPOList} = props
  const currentElement = confReportElementPOList.filter((elementItem) => {
    const keyCodes = Object.keys(values)[0]
    const keyCodeBlockCode = keyCodes && keyCodes.split(':')[0]
    const keyCodeElementCode = keyCodes && keyCodes.split(':')[1]
    return elementItem.elementCode === keyCodeElementCode && elementItem.blockCode === keyCodeBlockCode; // eslint-disable-line
  })[0]
  const requiredValues = values
  const tempValue = Object.keys(requiredValues).reduce((a, b) => {
    a[b] = {
      name: b,
      value: allValues[b]
    }
    return a
  }, {})
  Promise.all(Object.keys(values)
      .map((v) => {
        return _validateValues({[v]: {name: v, value: allValues[v]}}, currentElement)
      }))
      .then((errors) => {
        const errorResult = errors.reduce((a, b) => {
          const fieldName = Object.keys(b)[0]
          a[fieldName] = [...b[fieldName]]; // eslint-disable-line
          return a
        }, {})
        state.detailValidateResult = {
          ...state.detailValidateResult,
          records: {
            ...state.detailValidateResult.records,
            ...errorResult
          }
        }
      }).catch((err) => {
    console.error(err)
  })
  Object.keys(tempValue).forEach(item => {
    _this.itemChange[item] && _this.itemChange[item](values)
  })
}

const _onFieldsChange = (data, changedFields) => {
  const {blockItem: {blockCode}, groupCode} = data
  let key = ''
  Object.keys(changedFields).forEach(changedFieldsKey => key = changedFieldsKey)
  const {name, value} = changedFields[key] || {}
  props.onInfoCellChange && props.onInfoCellChange({blockCode, elementCode: name && name.split(':')[1], value})
}

const _onDetailUploadChange = (uploadStatus, infoFile, item) => {
  if (uploadStatus === 'done') {
    const opField = item.elementCode
    const {blockCode, downloadField} = item
    const downloadDataSource = _getDownloadDataSource(
        infoFile.response,
        item,
        _getItemValueInfo(blockCode, downloadField)
    )
    const updateData = {[opField]: uploadStatus, [downloadField]: downloadDataSource}
    updateInfoValues(blockCode, updateData)
    Message.success('上传成功')
  }
}

const _onPictureUploadChange = (uploadStatus, infoFile, item) => {
  const opField = item.elementCode
  const opFieldDownloadField = `${opField}._downloadField`
  const {blockCode} = item
  let downloadValue = _getItemValueInfo(blockCode, opFieldDownloadField)
  if (uploadStatus === 'done') {
    const pictureUrlSuffix = _getPictureUrlSuffix(infoFile.response)
    if (downloadValue && (downloadValue instanceof Array) && downloadValue.length !== 0) {
      downloadValue = Array.from(downloadValue)
    } else {
      downloadValue = []
    }
    const infoFileNew = {
      uid: infoFile.id || infoFile.uid,
      name: infoFile.name,
      status: 'done',
      thumbUrl: pictureUrlSuffix// 下载链接
    }
    downloadValue.push(infoFileNew)
    const updateData = {[opField]: uploadStatus, [opFieldDownloadField]: downloadValue}
    updateInfoValues(blockCode, updateData)
    Message.success('上传成功')
  } else if (uploadStatus === 'removed') {
    if (downloadValue && (downloadValue instanceof Array) && downloadValue.length !== 0) {
      downloadValue = Array.from(downloadValue)
    } else {
      downloadValue = []
    }
    downloadValue.remove(infoFile)
    const updateData = {[opField]: uploadStatus, [opFieldDownloadField]: downloadValue}
    updateInfoValues(blockCode, updateData, props.uploadSave)
    Message.success('删除成功')
  }
}

const _getPictureUrlSuffix = (response) => {
  const {uuid, path} = response
  const urlSuffix = `${downloadUrl}/${uuid}`
  return urlSuffix
}

const _deleteTableCellDownloadDataItem = ({action, record, column}) => {
  const {blockCode, code} = column
  const originData = _getOriginDownloadDataSource(
      blockCode,
      column,
      record[code]
  )
  const updateData = {
    [code]: originData.filter((dataItem) => {
      return dataItem.action !== action
    })
  }
  updateValues(blockCode, record.itemCode, updateData, props.uploadSave)
  Message.success('删除成功')
}

const _deleteDeatilDownloadDataItem = ({action, item}) => {
  const {blockCode, elementCode} = item
  const originData = _getOriginDownloadDataSource(
      blockCode,
      elementCode,
      _getItemValueInfo(blockCode, elementCode)
  )
  const updateArray = originData.filter((dataItem) => {
    return dataItem.action !== action
  })
  const updateData = {
    [elementCode]: updateArray
  }
  updateInfoValues(blockCode, updateData, props.uploadSave)
  Message.success('删除成功')
}

const _getDownloadDataSource = (response, item, value) => {
  const {uuid, path} = response
  const action = `${downloadUrl}/${uuid}`
  const {blockCode, downloadField} = item
  const downloadDataSource = _getOriginDownloadDataSource(blockCode, downloadField, value)
  const start = path.indexOf('data\\lease\\document\\')
  const downloadName = path.substring(start + ('data\\lease\\document\\').length, path.length)
  downloadDataSource.push({
    action,
    name: downloadName
  })
  return downloadDataSource
}

const _getOriginDownloadDataSource = (blockCode, downloadField, value) => {
  let downloadDataSource = []
  if (value && (value instanceof Array) && value.length !== 0) {
    if (value.length > 1 ||
        _getConfReportElementPO(blockCode, downloadField).multipleDownload) {
      downloadDataSource = Array.from(value)
    }
  }
  return downloadDataSource
}

const _getConfReportElementPO = (blockCode, elementCode) => {
  const confReportBlockPO = state.confReportBlockPOList.find((tempConfReportBlockPO) => {
    return tempConfReportBlockPO.blockCode === blockCode
  })
  if (confReportBlockPO) {
    const confReportElementPO = confReportBlockPO
        .confReportElementPOList
        .find((tempConfReportElementPO) => {
          return tempConfReportElementPO.elementCode === elementCode
        })
    if (confReportElementPO) {
      const tempAction = _constructorAction(confReportElementPO.fileUrl)
      return {
        ...confReportElementPO,
        action: tempAction.uploadUrl,
        downloadField: tempAction.downloadField,
        multipleDownload: tempAction.multipleDownload
      }
    }
  }
  return {}
}
const _parseStyle = (style) => {
  let tempStyle = {}
  if (typeof style === 'string') {
    try {
      tempStyle = JSON.parse(style)
    } catch (e) {
      Modal.info({
        title: '字段style格式出错，请填写正确的JSON数据,检查以下style样式',
        content: `${style}`
      })
    }
  }
  return tempStyle
}

const _columnGroup = ({confReportElementPOList, columns}) => {
  const isNeedGroup = confReportElementPOList.some(elementItem => elementItem !== null)
  if (isNeedGroup) {
    // 进行分组
    const groupObject = {}
    const groupArrayColumnsCode = []
    const unGroupArrayColumnsCode = []
    const tempGroupArrayColumns = []
    confReportElementPOList.forEach((elementItem) => {
      if (elementItem.columnGroupName) {
        const columnCode = elementItem.columnGroupName.split(':')[0]
        const columnName = elementItem.columnGroupName.split(':')[1]
        if (columnCode in groupObject) {
          groupObject[columnCode].elementCodeArray.push(elementItem.elementCode)
        } else {
          groupObject[columnCode] = {
            columnCode,
            columnName,
            elementCodeArray: [elementItem.elementCode]
          }
        }
        groupArrayColumnsCode.push(elementItem.elementCode)
      } else {
        unGroupArrayColumnsCode.push(elementItem.elementCode)
      }
    })
    /* eslint-disable */
    for (let columnGroupItem in groupObject) { // eslint-disalbe-line
      const elementCodeArray = groupObject[columnGroupItem].elementCodeArray;
      tempGroupArrayColumns.push({
        title: groupObject[columnGroupItem].columnName,
        children: elementCodeArray && columns.filter(item => elementCodeArray.includes(item.dataIndex)), // eslint-disable-line
      });
    }
    /* eslint-disable */
    const unGroupArrayColumns = columns.filter(item => unGroupArrayColumnsCode.includes(item.dataIndex)); // eslint-disable-line
    return unGroupArrayColumns.concat(tempGroupArrayColumns);
  }
  return columns;
};

const _renderTableComponent = (table, context) => {
  const {props: {columns = []} = {}} = context.slots.default()[0] || {};
  const {blockCode, groupCode} = columns[0] || {};
  const {
    groupItemData,
    confReportElementPOList,
    total,
    subTotal,
    isLastGroup,
    totalBlockDataObject,
  } = _this.currentBlock[blockCode][groupCode];
  return (
      <table
          style={table.style}
          class={table.className}
      >
        {context.slots.default()}
        {groupItemData &&
        _tableTotalFooter && _tableTotalFooter({
          table,
          groupItemData,
          confReportElementPOList,
          total,
          subTotal,
          isLastGroup,
          totalBlockDataObject,
        })}
      </table>
  );
};

const _renderTableCell = (cell, context) => {
  const {style} = cell;
  const cellProps = filterProps(cell, ['className', 'style', 'onMouseenter', 'onMouseleave']);
  return (
      <td class={`ant-table-cell ${cell.className}`}
          style={{
            ...style,
            padding: '3px',
            margin: '1px',
            borderRight: 'solid 1px #EDEDED',
            borderBottom: 'solid 1px #EDEDED'
          }}
          {...cellProps}
      >
        {context.slots.default()}
      </td>
  )
}

const _needMergeElementData = (confReportElementPOList, groupItemData = []) => {
  return confReportElementPOList
      .filter(item => item.isMergeData === 'Y')
      .map((elementItem) => {
        // 循环需要合并的列，对于需要的列进行在data中计数，把相同的element增加
        const mergeData = {};
        groupItemData.forEach((groupData) => {
          // 判断：需要合并，并且在reportData中提供了默认值
          const elementValue = groupData[elementItem.elementCode];
          const groupCode = groupData.groupCode;
          if (elementValue) {
            const encodeElementValue = encodeURI(elementValue);
            if (encodeElementValue && mergeData[encodeElementValue]) {
              mergeData[encodeElementValue] = {
                firstCellIsRender: false,
                groupCode,
                elementValue,
                rowSpan: (mergeData[encodeElementValue].rowSpan || 1) + 1
              };
            } else {
              mergeData[encodeElementValue] = {firstCellIsRender: false, groupCode, elementValue, rowSpan: 1};
            }
          } else {
            mergeData['unrow'] = {groupCode, elementValue, rowSpan: 1};
            // console.warn(`检测到element中设置了合并属性，但数据${groupData.itemCode}未设置属性${elementItem.elementCode}默认值`);
          }
        });
        return {
          elementCode: elementItem.elementCode,
          elementName: elementItem.elementName,
          mergeData: mergeData,
        };
      });
};

const _tableTotalFooter = ({
                             groupItemData,
                             confReportElementPOList,
                             total,
                             subTotal,
                             isLastGroup,
                             totalBlockDataObject
                           }) => { // eslint-disable-line
  if (confReportElementPOList && Array.isArray(confReportElementPOList)) {
    // 进行截取第一个，同时筛选出需要计算element
    const elementPOList = confReportElementPOList.sort((a, b) => a.sortCode - b.sortCode).slice(1); // eslint-disable-line
    const tempMetaCalc = elementPOList.filter(item => item.allowTotal === 'Y').map(item => item.elementCode);
    let tempObject = {};
    const totalDataObject = groupItemData.reduce((totalData, current) => {
      tempMetaCalc.forEach((item) => {
        const tempTotalData = totalData[item] ? Number.parseFloat(totalData[item]) : 0;
        const tempCurrentData = current[item] ? Number.parseFloat(current[item]) : 0;
        tempObject[item] = tempTotalData + tempCurrentData;
      }, {});
      return tempObject;
    });
    return (
        <tfoot class={`${_prefix}-report-summary-footer`}>
        {
          subTotal === 'Y' &&
          <tr>
            <td class="header">小计</td>
            {
              elementPOList.map((elementItem) => {
                return (<td key={elementItem.elementCode}>
                  <span
                      class="td">{elementItem.allowTotal === 'Y' ? totalDataObject[elementItem.elementCode] : ' - '}</span>
                </td>);
              })
            }
          </tr>
        }
        {
          isLastGroup && total === 'Y' &&
          <tr>
            <td class="header">合计</td>
            {
              elementPOList.map((elementItem) => {
                return (<td key={elementItem.elementCode}>
                  <span
                      class="td">{elementItem.allowTotal === 'Y' ? totalBlockDataObject[elementItem.elementCode] : ' - '}</span>
                </td>);
              })
            }
          </tr>
        }
        </tfoot>
    );
  }
};

const _totalBlockDataObject = ({blockData, confReportElementPOList}) => {
  // 进行截取第一个，同时筛选出需要计算element
  const elementPOList = confReportElementPOList.sort((a, b) => a.sortCode - b.sortCode).slice(1);
  const tempMetaCalc = elementPOList.filter(item => item.allowTotal === 'Y').map(item => item.elementCode);
  let tempObject = {};
  return blockData.reduce((totalData, current) => {
    tempMetaCalc.forEach((item) => {
      const tempTotalData = totalData[item] ? Number.parseFloat(totalData[item]) : 0;
      const tempCurrentData = current[item] ? Number.parseFloat(current[item]) : 0;
      tempObject[item] = tempTotalData + tempCurrentData;
    });
    return tempObject;
  }, {});
};

const _renderTable = (confReportGroupPOList, confReportElementPOList, blockGroupData, blockCode, blockAllowAdd, total, blockSubTotal, hideListHeader) => {
  // 进行合计数据
  const totalBlockDataObject = state.reportData[blockCode] && _totalBlockDataObject({
    blockData: state.reportData[blockCode], confReportElementPOList
  }) || {};
  if (confReportGroupPOList.length) {
    return confReportGroupPOList
        .sort((a, b) => a.sortCode - b.sortCode)
        .map((groupItem, groupIndex) => {
          const {groupStyle, hideGroupName, groupName = '', allowAdd = 'N', groupCode, subTotal} = groupItem;
          const groupItemData = blockGroupData.get(groupCode);
          // 进行获取行列合并
          const needMergeElementData = groupItemData && _needMergeElementData(confReportElementPOList, groupItemData) || [];
          let columns = _columnsData({
            confReportElementPOList,
            blockCode,
            allowAdd,
            groupCode,
            groupItemData,
            needMergeElementData,
          });
          // 进行设置分组
          columns = _columnGroup({confReportElementPOList, columns});
          const parsedGroupStyle = _parseStyle(groupStyle);
          _this.currentBlock[blockCode] = {
            ..._this.currentBlock[blockCode],
            [groupCode]: {
              groupItemData,
              confReportElementPOList,
              total,
              subTotal,
              isLastGroup: groupIndex + 1 === confReportGroupPOList.length,
              totalBlockDataObject,
              blockCode,
            },
          };
          const header = (
              <ATable
                  locale={{emptyText: ''}}
                  showHeader // 控制表头的显示和隐藏
                  pagination={false} // 隐藏分页器
                  columns={columns}
                  dataSource={[]}
                  rowKey={record => record[state.majorKey || '__key']}
                  class={`${_prefix}-report-table-header`}
              />
          );
          return (
              <div key={groupCode}>
                {hideListHeader !== 'Y' && groupIndex === 0 && header}
                {
                  hideGroupName === 'Y' ? null :
                      <div
                          id={groupCode}
                          style={{
                            marginLeft: '5px',
                            marginRight: '5px',
                            padding: '5px',
                            background: '#ebfcff',
                            ...parsedGroupStyle,
                            display: 'flex',
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                          }}
                      >
                        <span style={{fontWeight: 500, fontSize: '0.7em'}}>{groupName}</span>
                        {
                          state.editMode && allowAdd === 'Y' ?
                              <span style={{color: '#9ec4ff', marginRight: '5px'}}>
                        <a class="pointer" onClick={() => _addRow({blockCode, groupCode})}>新增</a>
                      </span> : ''
                        }
                      </div>
                }
                <ATable
                    class={_getClassName(state.editMode, _prefix)}
                    showHeader={false} // 控制表头的显示和隐藏
                    pagination={false} // 隐藏分页器
                    columns={columns.map(c => ({...c, blockCode, groupCode}))}
                    dataSource={groupItemData}
                    components={{
                      table: _renderTableComponent,
                      body: {
                        cell: _renderTableCell
                      }
                    }}
                    rowKey={record => record[state.majorKey || '__key']}
                />
              </div>
          );
        });
  }
  // 如果没有分组，按照未分组
  const groupItemData = blockGroupData.get(blockCode);
  // 进行获取行列合并
  const needMergeElementData = _needMergeElementData(confReportElementPOList, groupItemData);
  let columns = _columnsData({
    confReportElementPOList,
    blockCode,
    allowAdd: blockAllowAdd,
    groupCode: blockCode,
    groupItemData,
    needMergeElementData,
  });
  columns = _columnGroup({confReportElementPOList, columns});
  _this.currentBlock[blockCode] = {
    ..._this.currentBlock[blockCode],
    [blockCode]: {
      groupItemData,
      confReportElementPOList,
      total,
      subTotal: blockSubTotal,
      isLastGroup: true,
      totalBlockDataObject,
      blockCode,
    },
  };
  const header = (
      <ATable
          locale={{emptyText: ''}}
          showHeader // 控制表头的显示和隐藏
          pagination={false} // 隐藏分页器
          columns={columns}
          dataSource={[]}
          rowKey={record => record[props.majorKey || '__key']}
          class={`${_prefix}-report-table-header`}
      />
  );
  return (
      <div key={blockCode}>
        {hideListHeader !== 'Y' && header}
        <ATable
            class={_getClassName(state.editMode, _prefix)}
            showHeader={false} // 控制表头的显示和隐藏
            pagination={false} // 隐藏分页器
            columns={columns.map(c => ({...c, blockCode, groupCode: blockCode}))}
            dataSource={groupItemData}
            components={{
              table: _renderTableComponent,
              body: {
                cell: _renderTableCell
              }
            }}
            rowKey={record => record[props.majorKey || '__key']}
        />
      </div>
  );
};

const _getClassName = (editMode, prefix) => {
  let common = `${prefix}-report-table-common`;
  let tableName = `${prefix}-data-table`;
  if (editMode) {
    tableName = `${prefix}-edit-report-table`;
  }
  return `${tableName} ${common}`;
};

const _reConstructorElement = (confReportElementPOList = []) => {
  return confReportElementPOList
      .map((elementItem) => {
        const tempAction = _constructorAction(elementItem.fileUrl);
        return {
          ...elementItem,
          action: tempAction.uploadUrl,
          downloadField: tempAction.downloadField,
          multipleDownload: tempAction.multipleDownload,
        };
      });
};

const _renderBody = () => {
  if (state.GroupData) {
    return (
        <div class='ContainerContent'>
          {
            state.confReportBlockPOList
                .sort((a, b) => a.sortCode - b.sortCode)
                .map((blockItem) => {
                  const confReportGroupPOList = blockItem.confReportGroupPOList || [];
                  // 进行对confReportElementPOList统一处理，将一些字符串字段处理为对象
                  const confReportElementPOList = _reConstructorElement(blockItem.confReportElementPOList);
                  const blockGroupData = state.GroupData && state.GroupData.get(blockItem.blockCode) || {};
                  const {blockType = '', blockStyle} = blockItem;
                  const parsedBlockStyle = _parseStyle(blockStyle);
                  let blockElement = '';
                  if (blockType === 'TABLE') {
                    blockElement = _renderTable(confReportGroupPOList, confReportElementPOList,
                        blockGroupData, blockItem.blockCode, blockItem.allowAdd, blockItem.total,
                        blockItem.subTotal, blockItem.hideListHeader);
                  } else if (blockType === 'DETAIL') {
                    blockElement = _renderDetail(
                        confReportGroupPOList, confReportElementPOList, blockGroupData, blockItem,
                    );
                  } else {
                    console.warn('blockType未匹配');
                  }
                  return (
                      <div key={blockItem.blockCode} id={blockItem.blockCode}
                           class={`${_prefix}-report-body-container`}>
                        {
                          blockItem.hideBlockName === 'Y' ?
                              null :
                              <div
                                  style={{
                                    marginLeft: '5px',
                                    marginRight: '5px',
                                    padding: '6px',
                                    background: '#dfedff',
                                    fontWeight: 600,
                                    fontSize: '1.02em',
                                    ...parsedBlockStyle,
                                    display: 'flex',
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                  }}>
                                {blockItem.blockName}
                                {
                                  props.editMode && blockItem.allowAdd === 'Y' ?
                                      <span style={{color: '#8fbdff', marginRight: '5px'}}>
                              <a class="pointer" onClick={() => _addRow({
                                blockCode: blockItem.blockCode,
                                groupCode: blockItem.blockCode
                              })}>新增</a>
                            </span> : ''
                                }
                              </div>
                        }
                        {
                          blockItem.hideBlockName !== 'Y' && blockItem.blockIntro ?
                              <div
                                  style={{
                                    background: '#dfedff',
                                    marginLeft: '5px',
                                    marginRight: '5px',
                                    ...parsedBlockStyle,
                                    fontWeight: 300,
                                    padding: '0 5px 5px 5px',
                                  }}
                              >
                                {blockItem.blockIntro}
                              </div> : null
                        }
                        {blockElement}
                      </div>
                  );
                })
          }
        </div>
    );
  }
  return null;
};

const _renderDetail = (confReportGroupPOList, confReportElementPOList, blockGroupData, blockItem) => {
  const {blockCode} = blockItem;
  !_this.infoBlockCode.includes(blockCode) && _this.infoBlockCode.push(blockCode);
  if (confReportGroupPOList.length) {
    return confReportGroupPOList.map((groupItem) => {
      const {groupStyle, groupName, hideGroupName} = groupItem;
      const parsedGroupStyle = _parseStyle(groupStyle);
      return (
          <div key={groupItem.groupCode}>
            {
              hideGroupName === 'Y' ? null :
                  <div
                      style={{
                        marginLeft: 5,
                        marginRight: 5,
                        padding: 5,
                        background: '#ebfcff',
                        ...parsedGroupStyle,
                        fontWeight: 500,
                        fontSize: '0.7em'
                      }}>
                    {groupName}
                  </div>
            }
            <div style={{position: 'relative'}} ref={instance => _this.infoInstance = instance}>
              <Form
                  ref={(form) => {
                    if (form) {
                      _this.form[blockCode] = form.formRef?.current;
                    }
                  }}
                  {...state}
                  form={_this.form[blockCode]}
                  dataValue={blockGroupData}
                  disabledContainer={props.disabledContainer}
                  prefix={_prefix}
                  onValuesChange={_onValuesChange}
                  onFieldsChange={_onFieldsChange}
                  groupTemplates={state.groupTemplates}
                  labelWidth={props.labelWidth}
                  tableBorder={props.tableBorder}
                  valuenullholder={props.valueNullHolder}
                  labelAlign={props.labelAlign}
                  nodeColor={props.nodeColor}
                  confReportElementPOList={confReportElementPOList}
                  dataForm={confReportElementPOList}
                  blockItem={blockItem}
                  showTooltips={props.showTooltips}
                  editMode={props.editMode}
                  scrollToFirstError
                  onUploadChange={_onDetailUploadChange}
                  onDeleteDownloadDataItem={_deleteDeatilDownloadDataItem}
                  onPictureUploadChange={_onPictureUploadChange}
              />
            </div>
          </div>
      );
    });
  }
  return (
      <div key="nogroup">
        <div style={{position: 'relative'}} ref={instance => _this.infoInstance = instance}>
          <Form
              ref={(form) => {
                if (form) {
                  _this.form[blockCode] = form.formRef?.current;
                }
              }}
              {...state}
              dataValue={blockGroupData}
              validateResult={state.detailValidateResult}
              disabledContainer={props.disabledContainer}
              prefix={_prefix}
              onValuesChange={_onValuesChange}
              onFieldsChange={_onFieldsChange}
              groupTemplates={state.groupTemplates}
              labelWidth={props.labelWidth}
              tableBorder={props.tableBorder}
              valuenullholder={props.valueNullHolder}
              labelAlign={props.labelAlign}
              nodeColor={props.nodeColor}
              confReportElementPOList={confReportElementPOList}
              dataForm={confReportElementPOList}
              blockItem={blockItem}
              showTooltips={props.showTooltips}
              editMode={props.editMode}
              scrollToFirstError
              onUploadChange={_onDetailUploadChange}
              onDeleteDownloadDataItem={_deleteDeatilDownloadDataItem}
              onPictureUploadChange={_onPictureUploadChange}
          />
        </div>
      </div>
  );
};
const _renderFooter = () => {
  if (props.footer) {
    return (
        <div
            style={{
              display: props.footer ? 'flex' : 'none',
              marginLeft: 5,
              marginRight: 5,
              background: '#f8faf7',
              color: '#cecece',
              height: '25px',
              justifyContent: 'center',
              alignItems: 'center', ...props.footerStyle
            }}
        >
          {typeof props.footer === 'string' ? props.footer : (typeof props.footer === 'function' ? props.footer() : (props.footer))}
        </div>
    );
  }
  return (
      <div
          style={{
            display: 'flex',
            marginLeft: '5px',
            marginRight: '5px',
            // background: '#f8faf7',
            height: '25px',
            color: '#cecece',
            justifyContent: 'center',
            alignItems: 'center',
            ...props.footerStyle,
          }}
      >
        {`${_this.modelName}-调查报告®Amarsoft`}
      </div>
  );
};

const _renderHeader = () => {
  if (props.header) {
    return (
        <div
            style={{
              display: props.header ? 'flex' : 'none',
              marginLeft: '5px',
              marginRight: '5px',
              background: '#eee',
              height: '50px',
              fontSize: '18px',
              fontWeight: 700,
              fontFamily: '微软雅黑',
              justifyContent: 'center',
              alignItems: 'center',
              ...props.headerStyle
            }}
        >
          {
            typeof props.header === 'string' ? props.header : (typeof props.header === 'function' ? props.header() : props.header)
          }
        </div>
    );
  }
  return (
      <div
          style={{
            display: 'flex',
            marginLeft: '5px',
            marginRight: '5px',
            background: '#eee',
            height: '50px',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '18px',
            fontWeight: 700,
            fontFamily: '微软雅黑',
            ...props.headerStyle,
          }}
      >
        {_this.modelName}
      </div>
  );
};

const render = () => {
  return (
      <div id={`investigatereport${props.modelId}`}>
        {_renderHeader()}
        {_renderBody()}
        {_renderFooter()}
      </div>
  );
}
</script>

<style lang="less" scoped>
@import url('./style/index.less');
</style>
