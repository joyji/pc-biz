<template>
    <component :is="_renderModalInput" />
</template>
<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import { DataTable, Button, Icon, Modal } from '../index'
import { objectFuncs } from "@amix/tools"
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoModalInput'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutLevel, layoutLevelDefault, valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const inputHeight = layoutLevel[layoutLevelDefault].inputHeightBase
const { filterProps } = objectFuncs
const props = defineProps({
  defaultCodes: {
    type: Array,
    default: () => []
  },
  readOnly: {
    type: Boolean,
    default: true
  },
  blockEdit: {
    type: Boolean,
    default: true
  },
  compPrefix: String,
  suffix: String,
  value: String,
  reading: Boolean,
  style: Object,
  item: Object,
  isTable: Boolean,
  valuenullholder: String,
  dataTable: Object,
  selectValue: String,
  onChange: Function,
  resetSomeValue: Function,
  modal: Object,
  doubleClick: Function
})
const state = reactive({
  value: props.value,
  visible: false,
  selectedRows: [],
  ortherIds: props.defaultCodes
})
const { proxy } = getCurrentInstance()
const _this = proxy
_this.InputRef = null
watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      state.value = newValue
    }
  }
)
const getInputRef = (instance) => {
  _this.InputRef = instance
}

const getInputCta = (value, limitedLength, style, prefix, readOnly, blockEdit) => {
  if (blockEdit) {
    return (
             <Input
                 ref={getInputRef}
                 style={{
                   borderBottomRightRadius: 0,
                   borderTopRightRadius: 0,
                   ...style
                 }}
                 class={readOnly ? `${prefix}-modal-Input-container-readonly-input` : null}
                 value={state.value}
                 addonBefore={props.compPrefix}
                 addonAfter={props.suffix}
                 onChange={handleChange}
                 maxLength={limitedLength}
             />
    )
  }
  return (
         <div style={{ ...style, height: inputHeight }} class={`${prefix}-modalinput`}>
            <div class={`${prefix}-modalinput-input`}>
               <div class={`${prefix}-modalinput-input-outer`}>
                   <ul class={`${prefix}-modalinput-input-outer-cta`}>
                      {state.selectedRows.length > 0
                        ? state.selectedRows.map((item, index) =>
                         <li key={item[props.dataTable.majorKey]}>
                            {item[props.selectValue]}
                           <Icon onClick={() => deleteInputItem(item[props.dataTable.majorKey], true)} type='close'/>
                         </li>)
                        : value && value.split(',').map((item, index) =>
                              <li key={index}>
                                  {item}<Icon onClick={() => deleteInputItem(item, false)} type='close'/>
                              </li>
                        )
                      }
                   </ul>
               </div>
            </div>
         </div>
  )
}
const deleteInputItem = (value, flag) => {
  if (flag) {
    let position = null
    state.selectedRows = state.selectedRows.filter((fit, index) => {
      if (fit[props.dataTable.majorKey] !== value) {
        return fit
      } else {
        position = index
      }
    })
    state.ortherIds = state.ortherIds.split(',').filter((fit, index) => index !== position).join(',')
    props.onChange && props.onChange(state.selectedRows.map(item => item[props.selectValue]).join(','))
    props.resetSomeValue && props.resetSomeValue(state.ortherIds)
  } else {
    let num = null
    state.value = state.value.split(',').filter((fit, index) => {
      if (fit !== value) {
        return fit
      } else {
        num = index
      }
    }).join(',')
    state.ortherIds = state.ortherIds.split(',').filter((fit, index) => index !== num).join(',')
    props.resetSomeValue && props.resetSomeValue(state.ortherIds)
    props.onChange && props.onChange(state.value)
  }
}
const dataTableOnSelectRow = (keys, rows) => {
  state.selectedRows = rows
  props.dataTable && props.dataTable.onSelectRow && props.dataTable.onSelectRow(keys, rows)
  if (!props.blockEdit) {
    state.value = rows.map(item => item[props.selectValue]).join(',')
    state.ortherIds = rows.map(fit => fit[props.dataTable.majorKey]).join(',')
    props.onChange && props.onChange(rows.map(item => item[props.selectValue]).join(','))
  }
}
const handleChange = (e) => {
  const value = e.target.value || ''
  state.value = value
  props.onChange && props.onChange(value)
}
const handleOk = (e, value) => {
  state.visible = false
  if (props.blockEdit) {
    props.modal && props.modal.onOk && props.modal.onOk(e, value ? [].concat(value) : state.selectedRows)
  } else {
    props.modal && props.modal.onOk && props.modal.onOk(e, state.selectedRows)
  }
}
const handleCancel = (e) => {
  state.visible = false
  if (props.blockEdit) {
    props.modal && props.modal.onCancel && props.modal.onCancel(e, state.selectedRows)
  } else {
    props.modal && props.modal.onCancel && props.modal.onCancel(e, state.selectedRows)
  }
}

const showModal = () => {
  state.visible = true
  _this.InputRef && _this.InputRef.blur()
}
const _handleDoubleClick = (e, value) => {
  handleOk(e, value)
}
const renderChildContext = () => {
  if (!props.dataTable.dataFormId) {
    Modal.error({
      title: getComponentLangData().error,
      content: getComponentLangData().pleaseConfirmTheIncomingTemplateParameters
    })
    return null
  }
  return (
    props.doubleClick
      ? <DataTable
            {...props.dataTable}
            handleDoubleClick={_handleDoubleClick}
            onSelectRow={dataTableOnSelectRow}
          />
      : <DataTable
            {...props.dataTable}
            onSelectRow={dataTableOnSelectRow}
          />
  )
}
const _renderModalInput = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  const limitedLength = props.item && props.item.limitedLength > 0 ? props.item.limitedLength : ''
  if (props.reading) {
    return (
      !props.isTable && !state.value
        ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{ color: 'rgba(150,150,150,0.4)' }}>{valueHolder}</div>
        : <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{state.value}</div>
    )
  }
  return (
      <div>
        <div class={`${_prefix}-modal-Input-container`}>
          {getInputCta(state.value, limitedLength, props.style, _prefix, props.readOnly, props.blockEdit)}
          <Button
            icon="ellipsis"
            onClick={showModal}
            style={{ borderBottomLeftRadius: 0, borderTopLeftRadius: 0 }}
          />
        </div>
        <Modal
          title={getComponentLangData().dialogueCheckbox}
          okText={getComponentLangData().confirmInter}
          cancelText={getComponentLangData().cancel}
          {...filterProps(props.modal, ['onOk'])}
          open={state.visible}
          closable={true}
          onOk={handleOk}
          onCancel={handleCancel}
          width='61.8%'
        >
          {renderChildContext()}
        </Modal>
      </div>
  )
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
