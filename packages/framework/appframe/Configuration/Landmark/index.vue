<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {DetailInfo} from "@amix/components"
import LandmarkItem from './LandmarkItem'


let _this  = getCurrentInstance().proxy
const selectedDefKey = ref(null)
let dataTable = null
let infoObj = null

const formReady = (vm) => {
  dataTable = vm
  dataTable.addButton([
    {
      name: langData.base.appframe.configuration.add,
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: landmarkSummary
    },
    {
      name: langData.base.appframe.configuration.detail,
      selectBind: true,
      onClick: editLandmarkInfo
    },
    {
      selectBind: true,
      danger: true,
      name: langData.base.appframe.configuration.delete,
      onClick: deleteLandmark
    }
  ])
}

const infoFormReady = (vm) => {
  infoObj = vm
}

const landmarkSummary = () => {
  _this.$openModal(
      <div>
        <DetailInfo dataFormId='configuration-LandmarkInfo' formReady={infoFormReady}/>
      </div>,
      {
        title: langData.base.appframe.configuration.addMilestone,
        width: '50%',
        defaultButton: true,
        onOk: (modal, component, but) => {
          infoObj.saveData().then((res) => {
            modal.close()
            dataTable.refresh()
          })
        },
        onCancel(a, b) {
        }
      }
  )
}

const editLandmarkInfo = () => {
  const row = dataTable.getSelectedRow()
  if (!row) return

  _this.$openModal(
      <div>
        <DetailInfo dataFormId='configuration-LandmarkInfo' formReady={infoFormReady} params={{defKey: row.defKey}}/>
      </div>,
      {
        title: langData.base.appframe.configuration.addMilestone,
        width: '50%',
        defaultButton: true,
        onOk: (modal, component, but) => {
          infoObj.saveData().then((res) => {
            modal.close()
            dataTable.refresh()
          })
        },
        onCancel(a, b) {
        }
      }
  )
}

const deleteLandmark = () => {
  const selectedRows = dataTable.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      dataTable.deleteRows(selectedRows)
    },
    onCancel: () => {
    }
  })
}

const saveLandmarkList = () => {
  dataTable.saveData().then((res) => {
    dataTable.refresh()
  })
}

const rowSelected = (k, row) => {
  selectedDefKey.value = row[0] ? row[0].defKey : null
}

const render = () => {
  return (
      <div>
        <Row gutter={12}>
          <Col span={8}>
            <DataTable
                dataFormId='configuration-LandmarkList'
                formReady={formReady}
                onSelectRow={rowSelected}
            />
          </Col>
          <Col span={16}>
            <LandmarkItem defKey={selectedDefKey.value}/>
          </Col>
        </Row>
      </div>
  )
}
</script>

<style lang='less'>
@import "./style.css";
</style>
