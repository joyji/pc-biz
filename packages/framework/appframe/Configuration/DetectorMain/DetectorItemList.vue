<template>
  <component :is="_renderDetectorItemList"/>
</template>

<script lang="jsx" setup>
import DetectorItemDetail from './DetectorItemDetail'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  detectorCode: String

})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    onClick: openDetectorItemInfo
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.edit,
    onClick: editDetectorListInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteDetectorItem
  }])
}

const openDetectorItemInfo = () => {
  openInfoModal(langData.base.appframe.configuration.addRiskDetectionModel, 'add')
}

const editDetectorListInfo = () => {
  openInfoModal(langData.base.appframe.configuration.editRiskDetectionModel, 'edit')
}
const openInfoModal = (title, operation) => {
  const selectedRows = _this.voList.getSelectedRows()
  const itemCode = selectedRows[0] && selectedRows[0].itemCode
  _this.$openModal(<DetectorItemDetail/>, {
    title,
    defaultButton: true,
    operation,
    detectorCode: props.detectorCode,
    itemCode: operation === 'edit' ? itemCode : null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      but.setLoading(false)
      component.detectorItemInfoSave((err, value) => {
        if (!err) {
          modal.close();
            tableRefresh();
        } else {
          but.setDisabled(false)
        }
      }, {detectorCode: props.detectorCode})
    },
    onCancel: (a, b) => {
    }
  })
}

const deleteDetectorItem = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const detectorItemName = selectedRows[0].itemName

  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', detectorItemName)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderDetectorItemList = () => {
  return (
      <div style={{display: props.detectorCode ? '' : 'none'}}>
        <DataTable
            dataFormId="configuration-DetectorModelList"
            formReady={formReady}
            params={{detectorCode: props.detectorCode}}
        />
      </div>)
}
</script>
<style lang="less">

</style>
