<template>
  <component :is="_renderDataListFromExcel"/>
</template>
<script lang="jsx" setup>
import {TabPane, Tabs, Upload} from "@amix/components"


let _this  = getCurrentInstance().proxy
const downTemplateData = () => {
  _this.$rest.download('/showcase/DataListImportControllerDemo/downloadTemplate')
}

const downTestData = () => {
  _this.$rest.download('/showcase/DataListImportControllerDemo/downloadTestDataList')
}

const uploadTestDataCallback1 = (status, ret) => {
  // console.log(status);
  if (status === 'done') {
    const dataList = ret.response
    console.log(dataList)
    _this.formList1.setData(dataList)
    _this.$Message.success(langData.base.appframe.showCase.uploadParsingSuccess)
  }
}

/**
 * langData.base.appframe.showCase.afterTheCompletionOfTheFormDataLoading，调用
 * @param formList1
 */
const formReady1 = (formList1) => {
  _this.formList1 = formList1
  _this.formList1.addButton([
    {
      name: langData.base.appframe.showCase.downloadTheCaseData,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => downTestData()
    },
    {
      name: langData.base.appframe.showCase.downloadMappingTemplate,
      type: 'primary',
      icon: '',
      onClick: () => downTemplateData()
    }
  ])
  _this.formList1.addTemplate([
    <Upload
        name={langData.base.appframe.showCase.import}
        action={'/showcase/DataListImportControllerDemo/uploadParseDataList/DemoId001'}
        onChange={uploadTestDataCallback1}
    />
  ])
}

const dataReady1 = (dataList1) => {
  _this.dataList1 = dataList1
}

const formReady2 = (formList2) => {
  _this.formList2 = formList2
  _this.formList2.addButton([
    {
      name: langData.base.appframe.showCase.deleteAllData,
      danger: true,
      icon: 'fa-delete',
      onClick: () => removeAllData()
    },
    {
      name: langData.base.appframe.showCase.downloadTheCaseData,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => downTestData()
    },
    {
      name: langData.base.appframe.showCase.downloadMappingTemplate,
      type: 'primary',
      icon: '',
      onClick: () => downTemplateData()
    }
  ])
  _this.formList2.addTemplate([
    <Upload
        name={langData.base.appframe.showCase.import}
        action={'/showcase/DataListImportControllerDemo/uploadParseDataListToDB/DemoId001'}
        onChange={uploadTestDataCallback2}
    />
  ])
}

const dataReady2 = (dataList2) => {
  _this.dataList2 = dataList2
}

const removeAllData = () => {
  _this.dataList2.invoke('deleteAllData', {})
      .then((ret) => {
        _this.$Message.success(`${langData.base.appframe.showCase.deleteRecordSuccessful}[${ret}]${langData.base.appframe.showCase.item}`)
        _this.dataList2.refresh()
      })
}

const uploadTestDataCallback2 = (status, ret) => {
  console.log(status)
  if (status === 'done') {
    const count = ret.response
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}[${count}]${langData.base.appframe.showCase.item}`)
    _this.dataList2.refresh()
  }
}

const _renderDataListFromExcel = () => {
  return (
      <Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab={langData.base.appframe.showCase.frontEndImport} key="1">
          <DataTable
              dataFormId="demo-ExportBeanPerson4Import"
              formReady={formReady1}
              dataReady={dataReady1}
              editMode={true}
              requestData={false}
              pageSize={0}
          />
        </TabPane>
        <TabPane tab={langData.base.appframe.showCase.backEndImport} key="2">
          <DataTable
              dataFormId="demo-ExportBeanPerson4Import"
              formReady={formReady2}
              dataReady={dataReady2}
              pageSize={0}
          />
        </TabPane>
      </Tabs>
  )
}
</script>
<style lang="less">

</style>
