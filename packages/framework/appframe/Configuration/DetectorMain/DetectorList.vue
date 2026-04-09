<!--
 * @Author: xhan4
 * @Date: 2022-05-13 16:57:38
 * @LastEditTime: 2023-12-07 18:29:46
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DetectorList
-->
<template>
  <component :is="_renderDetectorList"/>
</template>

<script lang="jsx" setup>
import DetectorInfo from './DetectorInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  getSelected: Function
})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    onClick: openDetectorDetail
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.edit,
    onClick: editDetectorListInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteDetector
  }])
}

const openDetectorDetail = () => {
  openInfoModal(langData.base.appframe.configuration.add, 'add')
}

const editDetectorListInfo = () => {
  openInfoModal(langData.base.appframe.configuration.editRiskDetectionRules, 'edit')
}

const deleteDetector = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const detectorName = selectedRows[0].name
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', detectorName)}`,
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

const openInfoModal = (title, operation) => {
  const selectedRows = _this.voList.getSelectedRows()
  const detectorCode = selectedRows[0] && selectedRows[0].code
  _this.$openModal(<DetectorInfo/>, {
    title,
    defaultButton: true,
    width: '35%',
    operation,
    code: operation === 'edit' ? detectorCode : null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      but.setLoading(false)
      component.detectorListInfoSave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          // but.setDisabled(false);
        }
      })
    },
    onCancel: (modal, component) => {
    }
  })
}

const _renderDetectorList = () => {
  return (
      <div>
        <DataTable
            dataFormId="configuration-DetectorList"
            formReady={formReady}
            onSelectRow={props.getSelected}
        />
      </div>)
}
</script>
<style lang="less">

</style>
