<template>
  <component :is="render"></component>
</template>
<script setup lang="jsx">
import {Button, DataTable, Input, Modal} from '..'
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoEmbedModal'
defineOptions({
  name: COMPONENT_NAME,
})

const {valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
let equipmentimgsThis = {}
const props = defineProps({
  //输入框内容
  value:{
    type:String
  } ,
  //弹窗中需要展示的模板参数
  dataTable: {
    type:Object
  },
  //是否允许双击选中
  doubleClick: {
    type:Object
  },
  //是否只读文本
  reading: {
    type:Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean,
    default: false
  },
  //组件样式
  style: {
    type:Object
  },
  //控件的模板数据
  item: {
    type:Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type:String
  },
  //选中行的键名
  name: {
    type:String
  },
  //弹出框列表
  modal: {
    type:Object
  },
  //选中行id
  rowId: {
    type:String
  },
  //	输入框的值改变时触发
  onChange: {
    type:Function
  }
})
const state = reactive({
  value: props.value,
  visible: false,
  selectedRows: []
})

watch(() => props.value, (newValue, oldValue) => {
  if (oldValue !== newValue) {
    state.value = newValue
  }
})
const getInputRef = (instance) => {
  equipmentimgsThis.InputRef = instance
}
const showModal = () => {
  state.visible = true
  equipmentimgsThis.InputRef && equipmentimgsThis.InputRef.blur()
}
const handleOk = (e, value) => {
  if (state.selectedRows.length > 0) {
    state.visible = false
  }

  props?.modal?.onOk(e, concat(value) || state.selectedRows, props.rowId)
}
const handleCancel = (e) => {
  state.visible = false
  props?.modal?.onCancel(e, state.selectedRows)
}
const handleChange = (e) => {
  const value = e.target.value || ''
  state.value = value
  props.onChange && props.onChange(value)
}
const dataTableOnSelectRow = (keys, rows) => {
  // const { dataTable } = this.props;
  state.selectedRows = rows
// dataTable && dataTable.onSelectRow && dataTable.onSelectRow(keys, rows);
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
const render = () => {
  /* eslint-disable */
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
  const limitedLength = props.item && props.item.limitedLength > 0 ? props.item.limitedLength : '';

  if (props.reading) {
    const retStyle = !props.isTable ? {
      paddingBottom: '10px',
      height: 'auto',
      lineHeight: '22px',
      paddingTop: '10px',
      whiteSpace: 'pre-wrap',
      wordWrap: 'break-word'
    } : {};
    return (
        !props.isTable && !state.value ?
            <div class={`${_prefix}-under-line-${readingInfoUnderLine}`}
                 style={{color: 'rgba(150,150,150,0.4)'}}>{valueHolder}</div>
            :
            <div
                class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}
                style={retStyle}
            >{state.value}</div>
    );
  }
  return (
      <div class={`${_prefix}-emebedModal-container`}>
        <div class={`${_prefix}-emebedModal-container-input`}>
          <Input
              ref={getInputRef}
              style={{
                borderBottomRightRadius: 0,
                borderTopRightRadius: 0,
                ...props.style,
              }}
              class={props.readOnly ? `${_prefix}-emebedModal-container-input-readonly-input` : null}
              value={state.value}
              addonBefore={props.compPrefix}
              addonAfter={props.suffix}
              onChange={handleChange}
              maxLength={parseInt(limitedLength || -1)}
          />
          <Button
              onClick={showModal}
              style={{borderBottomLeftRadius: 0, borderTopLeftRadius: 0}}
          >
            {props.name || getComponentLangData().builtInButton}
          </Button>
        </div>
        <Modal
            title={getComponentLangData().dialogueCheckbox}
            okText={getComponentLangData().confirmInter}
            cancelText={getComponentLangData().cancel}
            {...props.modal}
            open={state.visible}
            onOk={handleOk}
            onCancel={handleCancel}
            width='61.8%'
        >
          {renderChildContext()}
        </Modal>
      </div>
  );
}

</script>
<style lang="">

</style>
