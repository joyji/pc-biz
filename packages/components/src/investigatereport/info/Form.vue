<template>
    <component :is="_renderForm"/>
</template>

<script setup lang="jsx">
import { onUnmounted } from 'vue'
import * as component from '../../index'
import FormItemCom from './FormItemCom'
import { listener } from "@amix/tools"

const { labelAlign, _prefix } = inject('GLOBAL_CONFIG', {})
const { addOnResize } = listener
const { Form } = component

const props = defineProps({
  dataValue: Object,
  labelAlign: String,
  params: Object,
  form: Object,
  valuenullholder: String,
  validateResult: Object,
  showTooltips: Boolean,
  editMode: Boolean,
  prefix: String,
  tableBorder: String,
  dataForm: Object,
  onValuesChange: Function,
  onFieldsChange: Function
})
const attrs = useAttrs()
const { proxy } = getCurrentInstance()
const _this = proxy
_this.formRef = null
_this.flag = true
_this.widthFlag = true

const state = reactive({
  width: ''
})
let removeOnResize
provide('FormProvide', { infoParent: true })
onMounted(
  () => {
    // 将当前的详情以及分组信息传递到最上层组件的tab组件，由tab去渲染详情的分组界面）
    _checkWidth()
    removeOnResize = addOnResize(_checkWidth)
  }
)

watch(
  () => props,
  (newProps, oldProps) => {
    if (newProps !== oldProps) {
      _checkWidth()
    }
  },
  {
    deep: true
  }
)

onUnmounted(() => {
  _this.flag = false
  removeOnResize()
})

const _getWidthCheck = (colNumber) => {
  const baseWidth = 420
  const tempColNumber = parseInt(colNumber, 10)
  const tempArray = []
    for (let i = 0; i < tempColNumber; i++){ // eslint-disable-line
    tempArray.push(baseWidth * (i + 1))
  }
  return tempArray
}

const _getWidthByCol = (colNumber, col) => {
  const tempColNumber = parseInt(colNumber, 10)
  const width = 100 / tempColNumber
  return `${width * col}%`
}

const _checkWidth = () => {
  if (_this.widthFlag) {
    const timeout = setTimeout(() => {
      if (_this.flag) {
        const { formUIHint = {} } = props.dataForm
        const instanceWidth = _this.instance && _this.instance.offsetWidth
        if (instanceWidth) {
          const widths = _getWidthCheck(formUIHint.columnNumber || 1)
          let allWidth = ''
          widths.forEach((w, index) => {
            if (index === 0 && instanceWidth < w) {
              allWidth = '100%'
            } else if (index !== 0 && instanceWidth > widths[index - 1] && instanceWidth < w) {
              allWidth = `${100 * (1 / index)}%`
            }
          })
          state.width = allWidth
          _this.widthFlag = true
        } else {
          _this.widthFlag = true
        }
      }
    }, 150)
    clearTimeout(timeout)
  }
  _this.widthFlag = false
}

const _setLabelAlign = (align, prefix) => {
  switch (align) {
    case 'left':
      return `${prefix}-align`
    case 'right':
      return `${prefix}-right`
    case 'spaceBetween':
      return `${prefix}-between`
    default:
      return ''
  }
}

const _infoGroupData = (elementData) => {
  const infoGroupData = {}
  const infoNoGroupData = []
  const infoGroupRowData = [] // 需要分组的所有element
  elementData
    .sort((a, b) => a.sortCode - b.sortCode)
    .forEach((element) => {
      if (element.infoGroup) {
        const groups = element.infoGroup.split(':')
        const infoGroupCode = groups[0]
        const infoGroupName = groups[1]
        if (infoGroupData[infoGroupCode]) {
          infoGroupData[infoGroupCode].elementsArray.push(element)
        } else {
          infoGroupData[infoGroupCode] = {
            infoGroupCode,
            infoGroupName,
            elementsArray: [element]
          }
        }
        infoGroupRowData.push(element)
      } else {
        infoNoGroupData.push(element)
      }
    })
  return { infoGroupData, infoNoGroupData, infoGroupRowData }
}

const _structureFormData = (infoGroupRowData, infoGroupData) => {
  const blockColumnNum = 1
  const formatData = []
  const maxColumnNum = Math.max(...infoGroupRowData.map((item) => item.columnNum))
  Object.keys(infoGroupData).forEach((key) => {
    let tdData = []
      infoGroupData[key].elementsArray.map((elementsItem, elementIndex) => {// eslint-disable-line
      const elementLength = infoGroupData[key].elementsArray.length
      if (elementsItem.columnNum === blockColumnNum) {
        formatData.push({
          infoGroupCode: infoGroupData[key].infoGroupCode,
          infoGroupName: infoGroupData[key].infoGroupName,
          td: [elementsItem],
          colSpan: maxColumnNum
        })
      } else {
          if (tdData.length < elementsItem.columnNum) { // eslint-disable-line
          tdData.push(elementsItem)
        } else {
          formatData.push({
            infoGroupCode: infoGroupData[key].infoGroupCode,
            infoGroupName: infoGroupData[key].infoGroupName,
            td: tdData
          })
          tdData = []
          tdData.push(elementsItem)
        }
        if (elementIndex + 1 === elementLength) { // 将未分组的数据全部存储到td中
          formatData.push({
            infoGroupCode: infoGroupData[key].infoGroupCode,
            infoGroupName: infoGroupData[key].infoGroupName,
            td: tdData
          })
          tdData = []
        }
      }
    })
  })
  const resultData = formatData.filter((item) => item.td.length) // 返回数组，该数组中以行为单位，对每一行要展示的数据进行详细划分
  const rowSpanGroup = {}
  resultData.forEach((dataItem) => { // 获取分组合并数
    if (rowSpanGroup[dataItem.infoGroupCode]) {
      rowSpanGroup[dataItem.infoGroupCode] += 1
    } else {
      rowSpanGroup[dataItem.infoGroupCode] = 1
    }
  })
  return { resultData, rowSpanGroup }
}

const _sortElement = (infoNoGroupData, infoGroupRowData, infoNoGroupDataElement, infoGroupDataElement) => { // eslint-disable-line
  const maxNoGroupSortCode = Math.max(...infoNoGroupData.map((item) => item.sortCode))
  const minNoGroupSortCode = Math.min(...infoNoGroupData.map((item) => item.sortCode))
  const maxGroupSortCode = Math.max(...infoGroupRowData.map((item) => item.sortCode))
  const minGroupSortCode = Math.min(...infoGroupRowData.map((item) => item.sortCode))
  const sortedElements = [infoGroupDataElement]
  if (maxNoGroupSortCode < minGroupSortCode) { // 未分组的所有数据都小于分组数据
    sortedElements.unshift(infoNoGroupDataElement)
  } else if (maxGroupSortCode < minNoGroupSortCode) { // 未分组的所有数据都大于分组数据
    sortedElements.push(infoNoGroupDataElement)
  }
  return sortedElements
}

const _infoNoGroupDataElement = (infoNoGroupData, prefix) => {
  const labelPre = _setLabelAlign(props.labelAlign || labelAlign, prefix)
  return infoNoGroupData
    .sort((a, b) => a.sortCode - b.sortCode)
    .map((item) => {
      const key = item.elementCode
        item = { // eslint-disable-line
        ...item,
        tips: props.showTooltips ? item.elementName : undefined,
        reading: props.editMode ? item.isReadonly === 'Y' : true
      }
      return (
          <div
            key={key}
            class={`${prefix}-item-container`}
            style={{width: state.width || _getWidthByCol(item.columnNum || 1, 1) }} // eslint-disable-line
          >
            <FormItemCom
              {...props}
              {...attrs}
              reading={item.reading}
              params={props.params}
              valuenullholder={props.valuenullholder}
              validateResult={props.validateResult}
              item={item}
              dataValue={props.dataValue}
              labelPre={labelPre}
              form={_this.formRef}
            />
          </div>
      )
    })
}

const _renderFormItem = (elementsItem, prefix) => {
  const labelPre = _setLabelAlign(props.labelAlign || labelAlign, prefix)
  const needGroupElements = elementsItem.filter((elementItem) => elementItem.infoGroup) || []
  if (needGroupElements && needGroupElements.length) {
      const { infoGroupData, infoNoGroupData = [], infoGroupRowData } = _infoGroupData(elementsItem); // eslint-disable-line
    const { resultData, rowSpanGroup } = _structureFormData(infoGroupRowData, infoGroupData)
    const infoNoGroupDataElement = _infoNoGroupDataElement(infoNoGroupData, prefix)
    let preInfoGroupCode = ''
    const infoGroupDataElement = (
        <table key="infoGroupDataElement" border="1" class={`${prefix}-group-table`}>
          <tbody>
            {
              resultData
                .map((infoElementItem, index) => {
                  let rowSpan = 0
                  if (infoElementItem.infoGroupCode !== preInfoGroupCode) {
                    rowSpan = rowSpanGroup[infoElementItem.infoGroupCode]
                  }
                  preInfoGroupCode = infoElementItem.infoGroupCode
                  return (
                    <tr key={index}>
                      {
                        !!rowSpan &&
                        <td
                          rowSpan={rowSpan}
                          class={`${prefix}-group-table-title`}
                        >
                          {infoElementItem.infoGroupName}
                        </td>
                      }
                      {
                        infoElementItem.td
                          .sort((a, b) => a.sortCode - b.sortCode)
                          .map((tdItem) => {
                            return (
                              <td
                                key={tdItem.sortCode}
                                colSpan={infoElementItem.colSpan}
                                class={`${prefix}-group-table-td`}
                              >
                                <FormItemCom
                                  {...props}
                                  {...attrs}
                                  reading={props.editMode ? tdItem.isReadonly === 'Y' : true}
                                  params={props.params}
                                  valuenullholder={props.valuenullholder}
                                  validateResult={props.validateResult}
                                  item={tdItem}
                                  dataValue={props.dataValue}
                                  labelPre={labelPre}
                                  form={_this.formRef}
                                />
                              </td>
                            )
                          })
                      }
                    </tr>
                  )
                })
            }
          </tbody>
        </table>)

      const elementInfoSorted = _sortElement(infoNoGroupData, infoGroupRowData, infoNoGroupDataElement, infoGroupDataElement); // eslint-disable-line
    return (
        <>
          {elementInfoSorted.map((elementItem) => elementItem)}
        </>
    )
  }
  return (elementsItem
    .sort((a, b) => a.sortCode - b.sortCode)
    .map((item) => {
      const key = item.elementCode
        item = { // eslint-disable-line
        ...item,
        tips: props.showTooltips ? item.elementName : undefined,
        reading: props.editMode ? item.isReadonly === 'Y' : true
      }
      return (
          <div
            key={key}
            class={`${prefix}-item-container`}
            style={{
              width: state.width || _getWidthByCol(item.columnNum || 1, 1) // eslint-disable-line
            }}
          >
            <FormItemCom
              {...props}
              {...attrs}
              reading={item.reading}
              params={props.params}
              valuenullholder={props.valuenullholder}
              validateResult={props.validateResult}
              item={item}
              dataValue={props.dataValue}
              labelPre={labelPre}
              form={_this.formRef}
            />
          </div>
      )
    }))
}
const handleVChanges = (values, allValues) => {
  props.onValuesChange && props.onValuesChange(props, values, allValues)
}
const handleFChanges = (changedFields, allFields) => {
  props.onFieldsChange && props.onFieldsChange(props, changedFields, allFields)
}
const _renderForm = () => {
  const table = props.tableBorder ? 'table' : ''
  return (
      <div class={`${_prefix}-info`} ref={(instance) => _this.instance = instance}>
        <Form
        //   onValuesChange={handleVChanges}
        //   onFieldsChange={handleFChanges}
          ref={inst => _this.formRef = inst}
        >
          <div class={`${_prefix}-info-container ${_prefix}-info-cta${table}`}>
            {_renderFormItem(props.dataForm, `${_prefix}-info`)}
          </div>
        </Form>
      </div>
  )
}
</script>

<style lang="less" scoped>
 @import url('./style/index.less');
</style>
