<!--
 * @Author: xhan4
 * @Date: 2022-04-07 09:41:30
 * @LastEditTime: 2023-12-07 18:33:20
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is="_renderDataList2ExcelCase"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const openPersonInfo = () => {
  const record = _this.dataList.getSelectedRow()
  if (!record) {
    _this.$Message.error(langData.base.appframe.showCase.pleaseSelectRow)
  }
  _this.$flexTabs.open(`${record.name}${langData.base.appframe.showCase.detailOf}`, 'ShowCase/DataTable/BaseSimpleTable/PersonInfo', {personId: record.id})
}

const formReady = (formList) => {
  _this.formList = formList
  formList.addButton([
    {
      name: langData.base.appframe.showCase.exportCurrentExcel,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => exportExcel(false)
    },
    {
      name: langData.base.appframe.showCase.exportAllExcel,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => exportExcel(true)
    }
    // {name: '导出PDF（当前页）', type: 'primary', icon: 'fa-file-pdf-o', onClick: () => this.exportPDF(false)},
    // {name: '导出PDF（所有）', type: 'primary', icon: 'fa-file-pdf-o', onClick: () => this.exportPDF(true)},
  ])
}
/**
 * langData.base.appframe.showCase.afterTheCompletionOfTheFormDataLoading，调用
 * @param dataList
 */
const dataReady = (dataList) => {
  _this.dataList = dataList
}

/**
 * langData.base.appframe.showCase.exportEXCEL
 * @param allData langData.base.appframe.showCase.whetherExportAllData
 */
const exportExcel = (isAll) => {
  _this.dataList.exportExcel(isAll)
}

const exportPDF = (allData) => {

}

const _renderDataList2ExcelCase = () => {
  return (
      <DataTable
          dataFormId="demo-ExportBeanPersonList"
          dataReady={dataReady}
          formReady={formReady}
          editMode={false}
      />
  )
}
</script>
<style lang="less">

</style>
