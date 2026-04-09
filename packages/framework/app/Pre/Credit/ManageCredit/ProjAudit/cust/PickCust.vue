<template>
  <component :is='_renderPickCust'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      selectBind: true,
      
      name: langData.base.appframe.system.delete,
      onClick: deletePickCust
    }]
  )
}

const dataReady = (voList) => {
};


const deletePickCust = () => {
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

const _renderPickCust = () => {
  return (
      <DataTable
         dataFormId="credit-pickCust"
         formReady={formReady}
         dataReady={dataReady}
         params={{}}
         contextPath={'pre'}
      />
  )
}
</script>
<style lang='less'>
</style>

