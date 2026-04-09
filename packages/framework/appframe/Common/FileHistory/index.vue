<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-11-30 17:24:49
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-08 11:17:41
 * @FilePath: /roface_vue/appframe/Common/FileHistory/index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is="_renderFileHistory"/>
</template>

<script lang="jsx" setup>
import {Download} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  fileId: String,
  param: Object
})
_this.roFileId = props.fileId || (props.param && props.param.fileId)

const formReady = (voList) => {
  _this.voList = voList
  const column = {
    title: langData.base.appframe.common.operation,
    key: 'buttonComponent',
    sortCode: '2000',
    width: 80,
    render: (text, record) => {
      return (<div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around'
      }}>
        <Download
            action={`/common/FileOperateController/downloadFileHist/${record.fileHistId}`}
            buttonType={'button'}
            name={langData.base.appframe.common.download}
        />
      </div>)
    }
  }
  _this.voList.addColumn(column)
  _this.voList.setColumnTemplate('name', (text, record) => {
    return (<a onClick={() => showFile(record)}>{text}</a>)
  })
}

const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})

  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
}

const _renderFileHistory = () => {
  return (
      <div>
        <DataTable
            dataFormId="common-FileHistoryList"
            params={{fileId: _this.roFileId}}
            formReady={formReady}
            showPagination={false}
            pageSize={999}/>
      </div>
  )
}

</script>
<style lang="less">

</style>
