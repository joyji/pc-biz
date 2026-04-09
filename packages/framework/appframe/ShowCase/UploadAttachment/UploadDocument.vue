<!--
 * @Author: xhan4
 * @Date: 2022-04-07 15:45:28
 * @LastEditTime: 2022-04-07 17:04:10
 * @LastEditors: xhan4
 * @Description: uploaddocument
-->
<template>
  <component :is="_renderUploadDocument"/>
</template>
<script lang="jsx" setup>
import {Download, Icon, Upload} from "@amix/components"
import {cache} from '@amix/tools'
import FileHistory from './FileHistory'


let _this  = getCurrentInstance().proxy
_this.uploadCount = 0
_this.maxUploadCount = 0
_this.uploadErrorCount = 0
_this.mapperMap = {}
_this.userId = cache.getUser().id

const props = defineProps({
  isAutoDecompress: Boolean
})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addTemplate([
    <Upload
        action={`/showcase/FilePitController/batchUpload/${_this.userId}`}
        data={_this.uploadData}
        beforeUpload={beforeUploadFiles}
        onChange={uploadFile}
        name={langData.base.appframe.common.upload}
        class="upload-document-lastbtn"
        multiple
    />
  ])
  _this.voList.addButton([{ // 添加按钮
    name: langData.base.appframe.common.download,
    onClick: downloadFiles
  }, {
    name: langData.base.appframe.common.save,
    onClick: saveData
  }, {
    name: langData.base.appframe.common.delete,
    onClick: deleteRows
  }])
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
            action={`/showcase/FilePitController/downloadFile/${record.pitFileId}`}
            buttonType={'a'}
        />
        <span>
                        <Icon type="Icon-Btn-Delete1"
                              onClick={() => deleteRow(record)}/>
                    </span>
      </div>)
    }
  }
  _this.voList.addColumn(column)
  _this.voList.setColumnsEditMode(['remark'])
  _this.voList.setColumnTemplate('versionId', (text, record, i) => {
    return (<a onClick={() => viewHistory(record)}>{text}</a>)
  })
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return (<a onClick={() => eyePaymentOneFile(text, record, i)}>{text}</a>)
  })
}
const eyePaymentOneFile = (text, record, i) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
  
  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
  // const fileType = text.substring(text.lastIndexOf('.') + 1)
  // if (fileType === 'doc' || fileType === 'txt' || fileType === 'docx' || fileType === 'pdf') {
  //   _this.$flexTabs.open(langData.base.appframe.common.online + `-${record.fileName}`,
  //       'ShowCase/Office/PDFViewerCase', {url: fileUrl})
  // } else {
  //   _this.$Message.info('此文件类型不支持预览，请下载查看!')
  // }
}

const uploadData = () => {
  return _this.uploadFilesParam
}
const beforeUploadFiles = (file, fileList, upload) => {
  if (_this.maxUploadCount === 0) {
    _this.maxUploadCount = fileList.length
  }
  if (_this.uploadCount === 0) {
    _this.uploadErrorCount = 0
    _this.uploadFilesParam = {
      uuid: Math.uuid(),
      isAutoDecompress: props.isAutoDecompress,
      fileCount: fileList.length,
      docListItemIds: _this.voList.getSelectedRows().map(row => row.name)
    }
  } else {
    tableRefresh()
    _this.$Message.info(langData.base.app.common.uploadSuccessfully)
  }
}
const downloadFiles = () => {
  _this.$rest.download('/common/bizFileOperateController/batchDownload', 'post', {
    docListFileIds: _this.voList.getSelectedRows()
        .filter(r => r.pitFileId !== null)
        .map(r => r.pitFileId)
  })
}
const deleteRow = (row) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName}`,
    onOk: () => {
      _this.voList.deleteRows([row]).then((ret) => {
        console.log(ret)
      })
    },
    onCancel: () => {

    }
  })
}
const deleteRows = () => {
  const records = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName}`,
    onOk: () => {
      _this.voList.deleteRows(records).then((ret) => {
        console.log(ret)
      })
    },
    onCancel: () => {

    }
  })
}
const saveData = () => {
  const record = _this.voList.getData()
  _this.voList.saveData(record).then((result) => {
    _this.voList.refresh()
  })
}
const uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info(langData.base.appframe.common.uploadSuccessful)
    _this.voList.refresh()
  }
}
const viewHistory = (record) => {
  if (!record.fileId) {
    _this.$Message.info('pleaseUploadFiles')
    return false
  }
  _this.$openModal(<FileHistory/>, {
    title: langData.base.appframe.common.checkAttachmentVersionHistory,
    defaultButton: false,
    record,
    flexTabs: _this.$flexTabs,
    onCancel: () => {
      _this.voList.refresh()
    }
  })
}
const formatGroupName = (voList, dataList, subList) => {
  if (subList[0].groupName) {
    return `${subList[0].groupName}(${subList.length})`
  } else {
    return `${'noGroup'}(${subList.length})`
  }
}
const _renderUploadDocument = () => {
  _this.doclistId = '1590'
  return (
      <div>
        <Editable
            dataFormId="common-DocumentPitList"
            formReady={formReady}
            // dataReady={dataReady}
            selectionType='multiple'
            showPagination={true}
            pageSize={999}
        />
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
