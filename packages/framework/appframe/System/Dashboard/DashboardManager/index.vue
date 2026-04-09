<!--
 * @Author: xhan4
 * @Date: 2022-05-20 14:28:22
 * @LastEditTime: 2023-12-07 18:35:21
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DashboardManager
-->
<template>
  <component :is='_renderDashboardManager'></component>
</template>

<script lang='jsx' setup>
import DashboardInfo from './DashboardInfo'


let _this  = getCurrentInstance().proxy

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openDashboardSummary
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.system.delete,
    onClick: deleteDashboard
  }, {
    selectBind: true,
    type: 'primary',
    name: langData.base.appframe.system.detail,
    onClick: openDashboardInfo
  }])
}

const openDashboardInfoModal = (id, title) => {
  _this.$openModal(<DashboardInfo refresh={tableRefresh}/>, {
    title,
    id,
    width: '35%',
    defaultButton: true,
    onOk: (a, b, but) => {
      b.infoSave((err, value) => {
        if (!err) {
          a.close()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const openDashboardSummary = () => {
  openDashboardInfoModal(null, langData.base.appframe.system.addDashboard)
}

const openDashboardInfo = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const id = selectedRows[0].id
  openDashboardInfoModal(id, langData.base.appframe.system.viewDashboard)
}

const deleteDashboard = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].code)}`,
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

const _renderDashboardManager = () => {
  return (
      <div>
        <DataTable
            dataFormId='system-DashboardList'
            formReady={formReady}
        />
      </div>
  )
}

</script>
<style lang='less'>

</style>
