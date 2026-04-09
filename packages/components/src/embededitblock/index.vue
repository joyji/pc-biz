<template>
    <component :is="_renderEmbedEditBlock"/>
</template>
<script setup lang="jsx">
import Sortable from 'sortablejs'
import { Icon, DataTable, Modal } from '../index'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoEmbedEditBlock'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutLevel, layoutLevelDefault, _prefix } = inject('GLOBAL_CONFIG', {})

const inputHeight = layoutLevel[layoutLevelDefault].inputHeightBase

const props = defineProps({
  //弹窗中需要展示的模板参数
  dataTable:{
    type:Object
  } ,
  //组件样式
  style:{
    type:Object
  } ,
  //选中行的键名
  name:{
    type:String
  } ,
  //主键
  majorKey:{
    type:String
  } ,
  //模态框
  modal:{
    type:Object
  } 
})

const state = reactive({
  height: inputHeight,
  visible: false,
  selectedData: { keys: [], rows: [] }
})

const { proxy } = getCurrentInstance()
const _this = proxy
let embededitblockThis = {}
const handleOk = () => {
  const selectedRows = embededitblockThis.dataList?.getAllSelectedRows() || []
  const selectedKeys = selectedRows.map(mapK => mapK[props.majorKey])
  state.selectedData = {
    keys: selectedKeys,
    rows: selectedRows
  }
  state.visible = false
}

const handleCancel = () => {
  state.visible = false
}

const handleShowModal = () => {
  state.visible = true
}

const dataReady = (dataList) => {
  embededitblockThis.dataList = dataList
}

const handleDeleteItem = (key) => {
  const delKeys = state.selectedData.keys.filter(fitK => fitK !== key)
  const delRows = state.selectedData.rows.filter(fitR => fitR[props.majorKey] !== key)
  state.keys = delKeys
  state.rows = delRows
}

const sortItem = (instance) => {
  if (instance) {
    const options = {
      animation: 150,
      ghostClass: 'rc-draggable-attribute-ghost',
      chosenClass: 'rc-draggable-attribute-chosen',
      dragClass: 'rc-draggable-attribute-drag'

    }
    Sortable.create(instance, options)
  }
}

const renderChildContent = () => {
  if (!props.dataTable?.dataFormId) {
    Modal.error({
      title: getComponentLangData().error,
      content: getComponentLangData().pleaseConfirmTheIncomingTemplateParameters
    })
    return null
  }
  return (
            <DataTable
                {...props.dataTable}
                dataReady={dataReady}
            />
  )
}

const _renderEmbedEditBlock = () => {
  return (
            <div style={{ ...props.style, minHeight: state.height + 7 }} class={`${_prefix}-embededitblock`}>
                <div ref={sortItem} style={{ minHeight: state.height }} class={`${_prefix}-embededitblock-input`}>
                    {
                        state.selectedData.rows.map(item => {
                          return (
                                <span key={item[props.majorKey]} class={`${_prefix}-embededitblock-input-item`}>
                                    {item[props.name]}<Icon type="Icon-Form-Add-Delete-Nomal" onClick={() => handleDeleteItem(item[props.majorKey])}/>
                                </span>
                          )
                        })
                    }
                </div>
                <span style={{ height: inputHeight }} class={`${_prefix}-embededitblock-ellipsis`}>
                    <Icon type="Icon-Form-SelectPopup-Nomal" onClick={handleShowModal} />
                </span>
                <Modal
                    title={props.modal.title || getComponentLangData().dialogueCheckbox}
                    okText={getComponentLangData().confirmInter}
                    cancelText={getComponentLangData().cancel}
                    open={state.visible}
                    onOk={handleOk}
                    onCancel={handleCancel}
                    width='61.8%'
                >
                    {renderChildContent()}
                </Modal>
            </div>
  )
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
