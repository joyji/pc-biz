<!--
 * @Author: xhan4
 * @Date: 2022-04-07 17:18:50
 * @LastEditTime: 2023-12-07 18:33:48
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: SZFileUpload
-->
<template>
  <component :is="_renderSZFileUpload"/>
</template>
<script lang="jsx" setup>
import {Download, Input, Upload} from "@amix/components"

const {proxy} = getCurrentInstance()
const _this = proxy
const state = reactive({
  value: '',
  // filePath : 'C:/Users/yellowTea/Desktop/测试文件上传',
  filePath: ''
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return (
        <div>
          <Download
              action={`/showcase/projectFileUploadController/fileDownload/${record.filePath.replaceAll('/', '*')}`}
              disabled={true}
              beforeDownload={() => beforeDownloadFile(record)}
              buttonType={'button'}
          />
        </div>
    )
  })
}

const dataReady = (voList) => {
  _this.voList = voList
}

const beforeDownloadFile = (row) => {
  console.log('row', row.filePath.replaceAll('/', '*'))
  return 1
}

const handleChange = (e) => {
  state.value = e.target.value.trim()
}

const find = () => {
  state.filePath = state.value
  _this.voList.refresh()
}

const uploadAndReplace = () => {
  state.filePath
}

const _renderSZFileUpload = () => {
  return (
      <div>
        <Input value={state.value} onChange={handleChange} style={{width: '200%'}}/>
        <Button onClick={find}>查询文件</Button>
        <Upload
            onClick={uploadAndReplace}
            name='上传'
            action={`/showcase/projectFileUploadController/uploadAndReplaceFile/${state.filePath ? state.filePath.replaceAll('/', '*') : null}`}/>
        <DataTable
            dataFormId="document-SZFileUpload"
            params={{filePath: state.filePath ? state.filePath.replaceAll('/', '*') : null}}
            formReady={formReady}
            dataReady={dataReady}
        />
      </div>
  )
}
</script>
<style lang="">

</style>
