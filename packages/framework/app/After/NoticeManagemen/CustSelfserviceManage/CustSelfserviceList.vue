<template>
  <component :is='_renderCustSelfserviceList'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [
      {
        name: '导出',
        type: 'secondary',
        icon: 'Icon-Btn-Download-4',
        permissionCode: 'B506',
        onClick: () => exportExcel(true)
      }
    ]
  )
}

const exportExcel = (isAll) => {
  const selectRows = _this.voList.getSelectedRows();
  if (selectRows.length > 0) {
    _this.voList.exportExcel(isAll, '客户自助报表' + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx', selectRows)

  } else {
    _this.voList.exportExcel(isAll, '客户自助报表' + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx')

  }
}
const dataReady = (voList) => {
};


const deleteCustSelfserviceList = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}
// todo  截止时间 默认today
const _renderCustSelfserviceList = () => {
  return (
    <DataTable
      dataFormId="cust-self_service_list"
      formReady={formReady}
      dataReady={dataReady}
      selectionType="multiple"
      params={{}}
      autoScroll={true}
      pageSize={20}
      contextPath={'cust'}
    />
  )
}
</script>
