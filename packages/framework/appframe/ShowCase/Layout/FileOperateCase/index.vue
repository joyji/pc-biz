<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2023-12-08 10:32:01
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:文件及图片的上传和下载
-->
<template>
  <component :is="_renderFileOperateCase"/>
</template>
<script lang="jsx" setup>
import {Download,Upload} from "@amix/components"


let _this  = getCurrentInstance().proxy
const beforeUpload = (file, fileList, instance) => {
  _this.$Notify.info({
    message: '', description: JSON.stringify(file)
  })
  _this.$Notify.info({
    message: '', description: JSON.stringify(fileList)
  })
  instance.setLoading(true)
  _this.uploadInstance = instance
}
const upload = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Notify.info(langData.base.appframe.showCase.uploadSuccessful)
    tableRefresh()
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Notify.info(langData.base.appframe.showCase.uploadFailed)
  }
  _this.uploadInstance && _this.uploadInstance.setLoading(false)
}

const tableRefresh = () => {
  _this.voList && _this.voList.refresh()
}

const formReady = (formList) => {
  _this.formList = formList
  _this.formList.setColumnTemplate('operator', (text, record, i) => {
    return (
        <div style={{display: 'flex', flexDirection: 'row',}}>
          <Upload
              style={{whiteSpace: 'nowrap', margin: '2px'}}
              action={`/showcase/FileOperateControllerDemo/updatePersonFile/${record.id}/${record.fileId}`}
              onChange={upload}
              beforeUpload={beforeUpload}
              name={langData.base.appframe.showCase.upload}
              classType={'link'}
              multiple={true}
              // status={false}
          />
          <Download
              style={{whiteSpace: 'nowrap', margin: '2px'}}
              action={`/showcase/FileOperateControllerDemo/downloadPersonFile/${record.fileId}`}
              onChange={upload}
              name={langData.base.appframe.showCase.download}
              buttonType={'link'}
          />
        </div>)
  })
}
const _renderFileOperateCase = () => {
  return (
      <div>
        <DataTable
            dataFormId="demo-PersonListFile"
            formReady={formReady}
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
