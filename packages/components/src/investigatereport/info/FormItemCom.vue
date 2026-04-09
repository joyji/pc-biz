<template>
    <component :is="_renderFormItemCom"/>
</template>

<script setup lang="jsx">
import {Form} from 'ant-design-vue'
import * as component from '../../index'
import MultipleDownload from './MultipleDownload'

const { labelWidth, _prefix } = inject('GLOBAL_CONFIG', {})
const { rest } = component
const { Item } = Form

const props = defineProps({
  prefix: {
    type: String,
    defualt: 'ro'
  },
  labelContentWidth: {
    type: Boolean,
    default: false
  },
  validateResult: {
    type: Object,
    default: () => {}
  },
  labelWidth: {
    type: [Number, String]
  },
  dict: Object,
  reading: Boolean,
  params: Object,
  dataFormId: String,
  item: Object,
  dataValue: Object,
  labelPre: String,
  form: Object,
  disabledContainer: {
    type: [Boolean, String]
  },
  nodeColor: String,
  valuenullholder: String,
  onUploadChange: Function,
  onPictureUploadChange: Function
})

const _filterDict = (item) => {
  let tempDict = props.dict?.[item.elementCode] ?? []
  if (item.dict && typeof item.dict === 'function') {
    tempDict = item.dict(tempDict)
  }
  return tempDict
}

const _getDefaultStyle = (item) => {
  if (item.dataType !== 'String') {
    switch (item.dataType) {
      case 'Date':
        return {
          width: '200px'
        }
      case 'Integer':
        return {
          width: '100px'
        }
      case 'Double':
        return {
          width: '200px'
        }
      default:
        return {}
    }
  }
  return {}
}

const _getElementUIHint = (item) => {
  let htmlStyle = {}
  try {
    htmlStyle = item.htmlStyle
      ? JSON.parse(item.htmlStyle)
      : _getDefaultStyle(item)
    // htmlStyle = _getDefaultStyle(item)
  } catch (e) {
    component.Modal.error({
      title: '字段htmlStyle格式出错，请填写正确的JSON数据，检查是否有中文字符',
      content: `${item.name}[${item.elementCode}]${item.htmlStyle}`
    })
  }
  let tempProps = {}
  if (item.elementType === 'Upload') {
    tempProps = {
      ...tempProps,
      disabled: item.reading,
      onChange: (uploadStatus, response) => props.onUploadChange &&
            props.onUploadChange(uploadStatus, response, item)
    }
  }
  if (item.elementType === 'Download') {
    Object.assign(tempProps, _getDownloadProps(item))
  }
  if (item.elementType === 'PictureUpload') {
    tempProps = {
      ...tempProps,
      listType: 'picture-card',
      showUploadList: {
        showRemoveIcon: !item.reading,
        showPreviewIcon: true,
        showDownloadIcon: !item.reading
      },
      disabled: item.reading,
      customDocumentSuffix: ['.png', '.jpg', '.gif', '.jpeg'],
      onChange: (uploadStatus, response) => props.onPictureUploadChange &&
                props.onPictureUploadChange(uploadStatus, response, item)
    }
  }
  return {
    placeholder: item.placeholder,
    reading: item.reading || props.reading,
    readOnly: item.readonly,
    compPrefix: item.prefix,
    suffix: typeof item.suffix === 'function'
      ? item.suffix({ ...item, ...props })
      : item.suffix,
    options: _filterDict(item),
    style: htmlStyle,
    dictCodeTreeLeafOnly: item.dictCodeTreeLeafOnly,
    item: {
      ...item,
      code: item.elementCode
    },
    param: {
      params: props.params,
      dataFormId: props.dataFormId
    },
    valuenullholder: props.valuenullholder,
    action: item.action,
    ...tempProps
  }
}

const _getComponent = (elementType, value, item) => {
  let com = component.Text
  if (elementType === 'Download') {
    com = MultipleDownload
  } else if (typeof elementType === 'string') {
    if (elementType === 'PictureUpload') {
      elementType = 'Upload'
    }
    com = component[elementType] || component.Text
  } else if (typeof elementType === 'function') {
    com = elementType(value, item)
  } else {
    com = elementType
  }
  return com
}

const _getValidateStatus = (fieldName) => {
  const { records = {} } = props.validateResult
  let errors = []
  errors = errors.concat((records[fieldName] || []).map(field => field.message))
  return {
    validateStatus: errors.length > 0 ? 'error' : 'success',
    help: ([...new Set(errors)].map(item => <div key={item}>{item}</div>))
  }
}

const _calcNodeMargin = (value) => {
  let nodeMar = ''
  const htmlStyle = value && value.htmlStyle && JSON.parse(value.htmlStyle).width
  if (htmlStyle) {
    const percentage = htmlStyle.search('%')
    const pixel = htmlStyle.search('px')
    const ret = Object.prototype.toString.call(htmlStyle.width).slice(8, -1)
    const numValue = ret === Number ? htmlStyle : parseInt(htmlStyle.replace(/[^0-9]/ig, ''), 10)
    switch (value.elementType) {
      case 'Text':
        if (pixel > -1) {
          nodeMar = value.suffix ? numValue - 170 + 60 : numValue - 170
        }
        if (percentage > -1) {
          nodeMar = value.suffix ? (numValue - 100) * 1.7 + 60 : (numValue - 100) * 1.7
        }
        break
      case 'Select':
        if (pixel > -1) {
          nodeMar = numValue - 110
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 1.1
        }
        break
      case 'DatePicker':
        if (pixel > -1) {
          nodeMar = numValue - 200
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 2
        }
        break
      case 'TreeSelect':
        if (pixel > -1) {
          nodeMar = numValue - 165
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 1.65
        }
        break
      case 'YearMonthPicker':
        if (pixel > -1) {
          nodeMar = numValue - 200
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 2
        }
        break
      case 'CheckBox':
        break
      default:
        break
    }
    return `${nodeMar}px`
  }
  return nodeMar
}

const _getDefaultValue = (item, dataValue) => {
  if (dataValue[item.elementCode] === 0) {
    return 0
    } else if (dataValue[item.elementCode]) { // eslint-disable-line
    return dataValue[item.elementCode]
  }
  return item.defaultValue
}

const _getDownloadProps = (item) => {
  const { elementCode } = item
  const value = props.dataValue[elementCode]
  let dataSource = []
  if (value && value instanceof Array) {
    dataSource = value
  }
  return {
    buttonType: 'link',
    dataSource,
    readOnly: item.reading,
    onDeleteDownloadDataItem: (action) => {
      props.onDeleteDownloadDataItem && props.onDeleteDownloadDataItem({action, item})
    }
  }
}
const _dataType = (type) => {
  let dataType = 'string'
  switch (type) {
    case 'String':
    case 'StringArray': dataType = 'string'; break
    case 'Integer': dataType = 'integer'; break
    case 'Double': dataType = 'number'; break
    case 'Boolean': dataType = 'boolean'; break
    case 'Currency':
    case 'Date':
    case 'DateTime':
    case 'Time': dataType = 'string'; break
    default: dataType = 'string'
  }
  return dataType
}

const _getLabelWidth = (item, itemElementName) => {
  const { isDisabledLabel } = item
  let width = labelWidth
  if (isDisabledLabel === 'Y') {
    width = '0px'
  } else if (props.labelContentWidth) {
      width = (itemElementName.length + 1) + 'em'; // eslint-disable-line
  } else {
    width = props.labelWidth || labelWidth
  }
  return typeof width === 'number' ? width + 'px' : width
}

const _renderFormItem = () => {
  const textArea = props.item.elementType === 'TextArea' ? 'Area' : ''
  const nodeMarLeft = _calcNodeMargin(props.item.elementUIHint)
  const Com = _getComponent(props.item.elementType,
    props.form?.current?.getFieldValue(props.item.elementCode) ||
      props.dataValue[props.item.elementCode] || props.item.defaultValue, props.item)
  const comProps = {
    ...(_getElementUIHint(props.item)),
    decimalDigits: props.item.decimalDigits,
    multiplier: props.item.multiplier,
    disabledcontainer: props.disabledContainer && props.disabledContainer.toString(),
    deleteimgtip: 'true'
  }
  if (props.item.elementType === 'PictureUpload') {
    const newFileList = props.dataValue[`${props.item.elementCode}._downloadField`]
    if (newFileList !== undefined) {
      for (let i = 0; i < newFileList.length; i += 1) {
        newFileList[i].thumbUrl = rest.getRequestURL(rest.parseURL(newFileList[i].thumbUrl).url)
      }
      comProps.fileList = newFileList
    }
  }
  const key = `${props.item.blockCode}:${props.item.elementCode}`
  const { isDisabledLabel = 'N' } = props.item
  const validate = _getValidateStatus(key)
  const nodeStyle = props.nodeColor || 'rgba(150,150,150,0.8)'
  const labelWidth = _getLabelWidth(props.item, props.item.elementName)
  return (
      <div key={key}>
        <Item
          style={{ marginBottom: '0px', width: '100%', display: 'flex' }}
          class={`${_prefix}-item ${props.labelPre} ${_prefix}-itemTd ${_prefix}-item${textArea}`}
          labelCol = {{ style: { width: labelWidth, minWidth: labelWidth } }}
          label={
            <span>{`${isDisabledLabel === 'Y' ? '' : props.item.elementName}:`}</span> // eslint-disable-line
          }
          colon={false}
          {
            ...validate
          }
          name={`${props.item.blockCode}:${props.item.elementCode}`}
          initialValue={_getDefaultValue(props.item, props.dataValue)}
          rules={[{
            required: props.item.required === 'Y',
            type: _dataType(props.item.dataType),
            message: `${props.item.elementName}内容不能为空`
          }]}
        >
          {/* <Tooltip title={item.tips}>
            <div> */}
              {(typeof Com === 'object'
                ? h(Com, typeof Com.type === 'string' ? {} : comProps)
                : <Com {...(typeof Com.type === 'string' ? {} : comProps)} />)}
            {/* </div>
          </Tooltip> */}
        </Item>
        {
          props.item.elementUIHint && props.item.note
            ? (
              <div
                style={{ marginLeft: nodeMarLeft, color: nodeStyle }}
                class={`${validate.validateStatus === 'error'
                  ? `${_prefix}-info-item-container-err-note`
                    : `${_prefix}-info-item-container-note`}`}
              >
                {props.item.note}
              </div>)
            : null
        }
      </div>
  )
}

const _renderFormItemCom = () => {
  return _renderFormItem()
}
</script>

<style lang="less">

</style>
