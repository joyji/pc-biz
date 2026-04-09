<template>
  <component :is='_renderParamItemList'></component>
</template>

<script lang="jsx" setup>
import ParamItemInfo from './ParamItemInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String,
  params: Object
})
const state = reactive({
  paramItemCode: null
})
_this.roParamCode = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openParamItemInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.system.delete,
    onClick: deleteParamItem
  }])
}

const dataReady = (api) => {
  _this.voList = api
  _this.voList.setColumnTemplate('name', (text, record, i) => {
    return (<a onClick={() => editParamItemInfo(record)}>{text}</a>)
  })
}

const selectRow = (key, rows) => {
  state.paramItemCode = rows?.[0]?.code
}

const openParamItemInfo = () => {
  openParamItemInfoModal(null, langData.base.appframe.system.addParameterEntries)
}

const editParamItemInfo = (row) => {
  const paramItemCode = row.code
  openParamItemInfoModal(paramItemCode, langData.base.appframe.system.vieParameterEntry)
}

const openParamItemInfoModal = (paramItemCode, title) => {
  _this.$openModal(<ParamItemInfo/>, {
    title,
    paramItemCode,
    paramCode: _this.roParamCode,
    defaultButton: true,
    refreshList: tableRefresh,
    onOk: (a, b) => {
      b.paramItemInfoSave((err, value) => {
        if (!err) {
          a.close()
        }
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const deleteParamItem = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].name)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const tableRefresh = () => {
  // _this.$flexTabs.refresh(props.param.__id)
  _this.voList.refresh();
}

const _renderParamItemList = () => {
  _this.roParamCode = props.paramCode
  return (
      <div>
        <DataTable
            dataFormId="system-ParamItemList"
            params={{paramCode: _this.roParamCode}}
            formReady={formReady}
            dataReady={dataReady}
            onSelectRow={selectRow}
        />
      </div>
  )
}

</script>
<style lang='less'>

</style>
