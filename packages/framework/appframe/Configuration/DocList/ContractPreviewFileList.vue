<template>
  <component :is="_renderContractPreviewFileList"/>
</template>

<script lang="jsx" setup>
import {Download} from "@amix/components"
// import ContractPreviewFileSummary from './ContractPreviewFileSummary';
// static ContractPreviewFileSummary = ContractPreviewFileSummary;


let _this  = getCurrentInstance().proxy
const props = defineProps({
  readonly: Boolean,
  projectId: String,
  projApplyId: String,
  productNode: String
})
_this.fieldId = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '新增合同',
    type: 'primary',
    onClick: openPreviewFile
  }, {
    name: '批量下载',
    type: 'primary',
    onClick: null
  }])

  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return (/* <EmebedButtonGroup style={{margin:0}}>
                <EmebedButton onClick={() => openPreviewFile(record, true)}><Icon
                    type="Icon-Btn-Details"/></EmebedButton>
                <EmebedButton style = {{display: record.isSystem === '001'? '':'none'}}
                              onClick={() => openPreviewFile(record, true)}><Icon
                    type="Icon-Btn-Upload-4"/></EmebedButton>
                <EmebedButton onClick={() => openPreviewFile(record, true)}><Icon
                    type="Icon-Btn-Download-4"/></EmebedButton>
                <EmebedButton onClick={() => openPreviewFile(record, true)}><Icon
                    type="Icon-Btn-Edit"/></EmebedButton>
                <EmebedButton onClick={() => openPreviewFile(record, true)}><Icon
                    type="Icon-Btn-Delete1"/></EmebedButton>
            </EmebedButtonGroup> */
        <div>
          <Icon type="Icon-Btn-Details" disable={!record.fileId}
                onClick={() => eyePreviewFile(record)}/>
          <Icon type="Icon-Btn-Edit" disable={!record.fileId}
                onClick={() => editPreviewFile(record)}/>
          <Download
              action={`/common/FileOperateController/downloadFile/${record.fileId}`}
              disabled={!record.fileId}
              beforeDownload={() => beforeDownloadFile(record)}
              buttonType={'a'}
          />
          <Icon type="Icon-Btn-Delete1" disable={!record.fileId}
                onClick={() => deletePreviewFile(record)}/>
          <Upload
              action={'/common/FileOperateController/uploadFile/simple'}
              onChange={uploadFile}
              style={{display: record.isSystem === 'N' ? '' : 'none', marginLeft: '5px'}}
              buttonType={'a'}
          />
        </div>
    )
  })
}

const openPreviewFile = (row) => {
  openPreviewFileSummaryModal(null, '新增合同信息')
}

const openPreviewFileSummaryModal = (contractId, title) => {
  // _this.$openModal(<ContractPreviewFileSummary readonly={props.readonly}/>, {
  //     title: title,
  //     width:'25%',
  //     contractId: contractId,
  //     projectId: props.projectId,
  //     projApplyId: props.projApplyId,
  //     productNode: props.productNode,
  //     defaultButton: true,
  //     refresh: tableRefresh,
  //     onOk: (modal, component, btn) => {
  //         component.contractPreviewFileSave((err, value) => {
  //             if (!err) {
  //                 modal.close();
  //                 tableRefresh && tableRefresh();
  //             } else {
  //                 btn.setLoading(false);
  //             }
  //         });
  //     },
  //     onCancel: () => {},
  // });
}

const eyePreviewFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})

  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
  // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
}

const beforeDownloadFile = (row) => {

}

const uploadFile = (fileStatus, res) => {
  if (fileStatus === 'done') {
    const fiId = _this.fieldId
    _this.$rest.post(`/project/setFieldInContract/${row.contractId}/${fiId}`)
        .then((value) => {
          _this.$Message.info('上传成功！')
          tableRefresh()
        })
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Message.info('上传失败！')
  }
}

const editPreviewFile = (row) => {

}

const deletePreviewFile = (row) => {
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.voList.invoke('deleteContract', row)
          .then((data) => {
            _this.$Notify.info(data && '删除合同成功')
            tableRefresh && tableRefresh()
          })
          .catch((error) => {
            _this.$Modal.info({
              content: error.message
            })
          })
    },
    onCancel: () => {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderContractPreviewFileList = () => {
  return (
      <div>
        <DataTable
            dataFormId="project-ContractPreviewFileList"
            params={{projApplyId: props.projApplyId}}
            formReady={formReady}
            selectionType="multiple"
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
