<!--
 * @Author: xhan4
 * @Date: 2022-04-07 10:14:16
 * @LastEditTime: 2022-04-07 10:19:50
 * @LastEditors: xhan4
 * @Description:info页面导入
-->
<template>
  <component :is="_renderDetailInfoFromExcel"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const formReady = (formInfo) => {
  _this.formInfo = formInfo
}
const dataReady = (dataInfo) => {
  _this.dataInfo = dataInfo
}

const downTemplateData = () => {
  _this.$rest.download('/showcase/DataListImportControllerDemo/downloadTemplate')
}

const downloadTestDataInfo = () => {
  _this.$rest.download('/showcase/DataListImportControllerDemo/downloadTestDataInfo')
}

const uploadTestDataCallback = (status, ret) => {
  // console.log(status);
  if (status === 'done') {
    const dataOne = ret.response
    _this.dataInfo.setData(dataOne)
    _this.$Message.success(langData.base.appframe.showCase.uploadParsingSuccess)
  }
}

const _renderDetailInfoFromExcel = () => {
  return (
      <div>
        <Button class={'marginBtn'}
                onClick={downTemplateData}>{langData.base.appframe.showCase.downloadMappingTemplate}</Button>
        <Button class={'marginBtn'}
                onClick={downloadTestDataInfo}>{langData.base.appframe.showCase.downloadTheCaseData}</Button>
        <Upload
            class={'marginBtn'}
            name={langData.base.appframe.showCase.import}
            action={'/showcase/DataListImportControllerDemo/uploadParseDataInfo/DemoId001'}
            onChange={uploadTestDataCallback}
        />
        <DetailInfo
            params={{id: 0}}
            buttonFixed={true}
            dataFormId="demo-PersonSimpleInfo4Import"
            formReady={formReady}
            dataReady={dataReady}/>
      </div>
  )
}

</script>
<style lang="less">

</style>
