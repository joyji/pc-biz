<template>
  <component :is='_renderQualsMaterialsHisInfo'></component>
</template>

<script lang="jsx" setup>

import {download} from "@/lib/rest";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object

})
const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
        name: '下载',
        onClick: downloadFile
  }])
}

const downloadFile = () => {
  let fileIds = [];
  let downloadName = []

  if (_this.voList.getSelectedRows().size() === 0 && _this.voList.getData().size()>0) {
    _this.voList.getData().forEach(row => {
      if (row.materialId) {
          fileIds=fileIds.concat(row.materialId.split(','))
          const fileList = row.fileList;
          fileList.forEach(item => {
          downloadName.push(item.name)
        })
      }
    })
  } else if (_this.voList.getSelectedRows().size() > 0){
    _this.voList.getSelectedRows().forEach(row => {
      if (row.materialId) {
          fileIds=fileIds.concat(row.materialId.split(','))
          const fileList = row.fileList;
          fileList.forEach(item => {
          downloadName.push(item.name)
        })
      }
    })
  }

  if (fileIds.size() == 0) {
    _this.$Message.warn('无可下载文件')
    return
  }
  if(fileIds.length > 1 ){
    downloadName = props.param.custName + _this.$dayjs(new Date()).format('YYYYMMDD') + '.zip'
  }
  const params = {
    fileIds,downloadName
  }

  _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
};

const dataReady = (voList) => {
    _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    if(record.fileList){
return <div>{record.fileList?.map(item=>{
      return <div><a onClick={() => fileNameOpen(item)}>{item.name}</a></div>
    })}</div>
    }else{
      return null
    }
    
  })
}

const fileNameOpen =(item) =>{
  props.param.closeModel()
   _this.$previewDocument({fileId:item.fileId,fileName:item.name})

  // const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.materialId}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
}

const deleteQualsMaterialsHisInfo = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderQualsMaterialsHisInfo = () => {
  return (
      <DataTable
         dataFormId="cust-QualsMaterialsHis"
         formReady={formReady}
         dataReady={dataReady}
         contextPath={'cust'}
         selectionType="multiple"
         params={{id:props.param.custId,fileType:props.param.fileType,temp:props.param.temp}}
      />
  )
}
</script>
<style lang='less'>
</style>

