<template>
    <component :is="renderEditableCell"/>
</template>

<script setup lang="jsx">
import * as components from '../../index'
import MultipleDownload from '../info/MultipleDownload'
import classnames from 'classnames'

const EditableComp = ({ editable, value, comp, onChange, options, elementUIHint, column, record, help, item, param, onDeleteDownloadDataItem }) => {
  let tempCompProps = {}
  if (comp === 'Upload') {
    tempCompProps = {
      ...tempCompProps,
      disabled: elementUIHint.reading,
      onChange: (uploadStatus, infoFile, callbackObj) => onChange(uploadStatus, infoFile, callbackObj)
    }
  } else if (comp === 'Download') {
    let dataSource = []
    if (value && value instanceof Array) {
      dataSource = value
    }
    const { Text } = components
    tempCompProps = {
      dataSource,
      buttonType: 'link',
      readOnly: !editable || elementUIHint.reading,
      comp: dataSource.length > 0 ? MultipleDownload : Text,
      value: dataSource.length > 0 ? null : '',
      onDeleteDownloadDataItem
    }
  }
  const Comp = tempCompProps.comp || components[comp]
  const elementUIHintTmp = {
    placeholder: elementUIHint && elementUIHint.placeholder,
    reading: elementUIHint.reading,
    readOnly: elementUIHint.readonly,
    required: elementUIHint.required,
    compPrefix: elementUIHint.prefix,
    suffix: elementUIHint.suffix,
    style: elementUIHint.htmlStyle && JSON.parse(elementUIHint.htmlStyle) || {},
    dictCodeTreeLeafOnly: elementUIHint.dictCodeTreeLeafOnly,
    decimalDigits: elementUIHint.decimalDigits,
    multiplier: elementUIHint.multiplier,
    action: elementUIHint.action,
    disabled: elementUIHint.reading
  }
  const compProps = {
    ...elementUIHintTmp,
    reading: record.__type === 'newAdd' ? false : (!editable),
    record,
    column,
    value,
    onChange: e => onChange(e),
    options,
    item,
    param,
    isTable: true,
    ...tempCompProps
  }
  const classes = classnames({
    'ro-report-table-td-required': record.__type === 'newAdd' ? (elementUIHint.required === 'Y') : (elementUIHint.required === 'Y' && editable), // eslint-disable-line
    'ro-report-table-td-com': editable
  })
  return (
    <div>
      <div class={classes}>
        <Comp
          {...compProps}
        />
      </div>
      <div class="ro-report-table-td-help">
        {
          [...new Set((help || []).map(h => h.message))].map((mes) => {
            return (<span class="has-error" key={mes}>{mes}</span>)
          })
        }
      </div>
    </div>
  )
}
const { proxy } = getCurrentInstance()
const _this = proxy
_this.flag = true
const props = defineProps({
  editable: Boolean
})
const attrs = useAttrs()
const renderEditableCell = () => {
  return (
      <div
        class="full-width" // 解决最后一列不能占满空间的问题
        onClick={(e) => {
          if (props.editable) {
            e.stopPropagation()
            // !this.flag && e.stopPropagation();
            // 如果0.5s内连续执行了点击，那么阻止第二次点击事件
            if (_this.flag) {
              _this.flag = false
              const id = setTimeout(() => {
                _this.flag = true
                clearTimeout(id)
              }, 500)
            }
          }
        }}
      >
        <EditableComp {...props} {...attrs} />
      </div>
  )
}
</script>

<style lang="less">

</style>
