<!--
 * @Author: xhan4
 * @Date: 2022-04-07 16:30:39
 * @LastEditTime: 2022-04-07 16:57:55
 * @LastEditors: xhan4
 * @Description: FileHistory
-->
<template>
  <component :is="_renderFileHistory"/>
</template>
<script lang="jsx" setup>
import {Download, Icon, Upload} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  fileId: String,
  param: Object,
  record: Object,
  onCancel: Function,
  isAutoDecompress: Boolean
})
_this.fileId = fileId || (param && param.fileId)
_this.uuid = Math.uuid()
const state = reactive({
  documentPitId: props.record.documentPitId,
  userId: props.record.userId,
  pitName: props.record.name
})

const formReady = (voList) => {
  _this.voList = voList
  const column = {
    title: langData.base.appframe.common.operation,
    key: 'buttonComponent',
    sortCode: '2000',
    width: 80,
    render: (text, record, index) => {
      return (<div style={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around'
      }}>
        <Download
            action={`/showcase/FilePitController/downloadFile/${record.fileId}`}
            name={''}
            buttonType={'a'}
        />
        <span>
                        <Icon type="Icon-Btn-Delete1"
                              onClick={() => deleteItem(record)}/>
                    </span>
      </div>)
    }
  }
  _this.voList.addColumn(column)
  _this.voList.setColumnTemplate('name', (text, record, index) => {
    return (<a onClick={() => showFile(record)}>{text}</a>)
  })
}

const deleteItem = (row) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', row.name)}`,
    onOk: () => {
      _this.voList.deleteRows([row]).then((ret) => {
        console.log(ret)
      })
    },
    onCancel: () => {

    }
  })
}

const showFile = (record) => {
  props.onCancel()
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})

  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
  // _this.$flexTabs.open(langData.base.appframe.common.online + `-${record.name}`,
  //     'ShowCase/Office/PDFViewerCase', {url: fileUrl})
}

const beforeUploadFiles = (file, fileList, upload) => {
  _this.uploadFilesParam = {
    uuid: _this.uuid,
    isAutoDecompress: props.isAutoDecompress,
    fileCount: fileList.length,
    docListItemIds: _this.voList.getSelectedRows()
        .filter(r => !r.__temp)
        .map(r => r.itemId)
  }
}

const upload = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info(langData.base.appframe.common.uploadSuccessful)
    _this.voList.refresh()
  }
}
const uploadData = () => {
  return _this.uploadFilesParam
}

const _renderFileHistory = () => {
  return (
      <div class="filehistory">
        <DataTable
            dataFormId="common-FilePitHistory"
            params={{userId: state.userId, documentPitId: state.documentPitId}}
            formReady={formReady}
            showPagination={false}
            pageSize={999}/>
        <div class="filehistory-upload-btn">
          <Upload
              name={langData.base.appframe.common.add}
              type="plus"
              data={_this.uploadData}
              beforeUpload={beforeUploadFiles}
              onChange={upload}
              action={`/showcase/FilePitController/uploadFile/${state.userId}/${state.pitName}/${state.documentPitId}`}
          />
        </div>
      </div>
  )
}
</script>
<style lang="less">

</style>
