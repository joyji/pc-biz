<template>
  <component :is="_renderLatitudeList"/>
</template>

<script lang="jsx" setup>
import LatitudeSummary from './LatitudeSummary'


let _this  = getCurrentInstance().proxy
_this.LinkedTemplate = {
  code: 'latitudeName',
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickName(record)}>{text}</a>
    )
  }
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.common.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openLatitudeSummary
  }, {
    name: langData.base.app.common.configDetail,
    type: 'primary',
    selectBind: true,
    onClick: configScope
  }, {
    name: langData.base.appframe.common.delete,
    danger: true,
    icon: 'Icon-Btn-Delete1',
    selectBind: true,
    onClick: deleteLatitude
  }])
}

const configScope = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$flexTabs.open(langData.base.app.common.customReportScope.replace('{name}', selectedRows[0].latitudeName),
      'Common/Query/Scope', {
        latitudeId: selectedRows[0].latitudeId
      })
}

const dataReady = () => {
  _this.voList.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb)
}

const clickName = (record) => {
  _this.$flexTabs.open(langData.base.app.common.customReportScope.replace('{name}', record.latitudeName),
      'Common/Query/Latitude/LatitudeInfo', {
        latitudeId: record.latitudeId
      })
}

const deleteLatitude = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', selectedRows[0].latitudeName),
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const openLatitudeSummary = () => {
  _this.$openModal(<LatitudeSummary/>, {
    defaultButton: true,
    width: '35%',
    minWidth: '650px',
    title: langData.base.app.common.addCustomReportDimension,
    onOk: (modal, component, btn) => {
      component.saveSummary((err, value) => {
        if (!err) {
          tableRefresh()
          modal.close()
          _this.$flexTabs.open(langData.base.app.common.customReportDimensionDetails.replace('{name}', value.latitudeName),
              'Common/Query/Latitude/LatitudeInfo', {
                latitudeId: value.latitudeId
              })
        } else {
          btn.setLoading(false)// 取消按钮加载状态
        }
      })
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderLatitudeList = () => {
  return (
      <DataTable
          dataFormId="configuration-ConfLatitudeList"
          formReady={formReady}
          dataReady={dataReady}
          operationFunction={_this.LinkedTemplate}
      />
  )
}
</script>
<style lang="less">

</style>
