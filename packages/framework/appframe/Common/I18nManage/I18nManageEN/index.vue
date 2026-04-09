<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const formReady = (dataTable) => {
  _this.voList = dataTable

  console.log('langData =>', langData)
  _this.voList.addButton([
    {
      name: langData.base.appframe.showCase.saveSelected,
      type: 'success',
      icon: 'Icon-Btn-Save-3',
      onClick: () => saveSelectedRows(),
      selectBind: true
    },
  ])

}

const dataReady = (dlist) => {
  dlist.setColumnsReadOnly(['language'])
}

const openWorkflowEditor = (record) => {
  _this.voList.setCellEdit(record.__key, 'mappingValue')
  _this.voList.setCellEdit(record.__key, 'enabled')
}

const saveSelectedRows = () => {
  const dataList = _this.voList.getAllSelectedRows()
  _this.voList.saveData(dataList)
      .then(() => {
        _this.$Message.success(langData.base.appframe.showCase.saveSuccess)
        window.location.reload()
      }).error(err => {
    _this.$Notify.error('保存出错', err)
  })
}

const render = () => {
  return (
      <EditTable
          dataFormId="system-i18nMappingCodeListEN"
          formReady={formReady}
          dataReady={dataReady}
          selectionType={'multiple'}
          majorKey='serialId'
          editMode={true}
      />
  )
}
</script>

<style lang="less">
</style>
