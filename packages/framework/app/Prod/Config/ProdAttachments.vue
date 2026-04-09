<template>
  <component :is='_renderProdAttachments'></component>
</template>

<script lang="jsx" setup>

import { Download, Upload } from '@amix/components';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  id:String,
  readOnly:Boolean
})

const state = reactive({
  productId:'',
  fileId:''
})

const deleteBtn = (record) => {
  _this.voList.deleteRows([record]).then((res) => {
      if (!res) {
        _this.$Message.error("删除失败");
      }
  });
}
const didMount = ({setOpenFileDialogOnClick}) =>{
  _this.setOpenFileDialogOnClick = setOpenFileDialogOnClick ;
}
const clickUpload= () =>{
  if(!state.selectedRows) {
    _this.$Message.warn('请选择一条数据！')
  }
}
const formReady = (voList) => {
  _this.voList = voList
  if(!props.readOnly){
    _this.voList.addTemplate([
    <Upload
        selectBind={true}
        action={`/file/opr/uploadFile/simple`}
        onChange={uploadFile}
        contextPath={'config'}
        name='上传附件'
        onClick ={clickUpload}
        didMount={didMount}
        openFileDialogOnClick={false}
        //onClick ={clickUpload}
        />
    ]
    );
    _this.voList.addButton(
    [
    // {
    //   selectBind: true,
    //   
    //   name: '上传',
    //   onClick: uploadAuthFile
    // },
  
    {
      type: 'primary',
      selectBind: true,
      //
      name: langData.base.appframe.system.delete,
      onClick: deleteProdAttachments
    }]
  )
  }
  _this.voList.addButton([
  {
      selectBind: true,
      key: 'downLoadFiles',
      name: '下载',
      onClick: downLoadFiles
    },
  ])

  // _this.voList.setColumnTemplate('operation', (text, record, i) => {
  //    return <div>
  //       <a onClick={() => deleteBtn(record)}>删除</a><br/>
  //   </div>;
  //   });


   // 超链接-文件预览
   _this.voList.setColumnTemplate('fileName', (text, record) => {
    return (<a onClick={() => fileNameOpen(text, record)}>{text}</a>);
  });

}

// const clickUpload= () =>{
//   debugger
//   if(!state.selectedRows) {
//     _this.$Message.warn('请选择一条数据！')
//   }
// }

const dataReady = (voList) => {
};

// 删除附件
const deleteProdAttachments = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '是否确认删除附件？',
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

const onSelectRow = (key,rows) => {
  //debugger
  state.productId = rows?.[0]?.productId;
  state.fileId = rows?.[0]?.fileId
  if(rows.length>0){
    state.selectedRows = rows[0];
    _this.setOpenFileDialogOnClick(true)
  }else{
    state.selectedRows=undefined
    _this.setOpenFileDialogOnClick(false)

  }
}

const _renderProdAttachments = () => {
  return (
    <Fieldset legend="附件信息">
      <DataTable
         dataFormId="product-ProdAttachmentList"
         formReady={formReady}
         dataReady={dataReady}
         params={{productId:props.id}}
         onSelectRow={onSelectRow}
      />
    </Fieldset>
  )
}
//上传
const uploadFile = (fileStatus,file) => {
  if (fileStatus === 'done') {
    const selectedRow = _this.voList.getSelectedRow();
    console.log(file);
    selectedRow.fileName=file.name
    selectedRow.fileId=file.response.data.fileId
    console.log(selectedRow);
    //上传后更新文件信息再保存一下
    _this.voList.saveData([selectedRow]).then(()=>{
      _this.voList.refresh();
    });
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    // _this.$Message.info(langData.base.appframe.configuration.uploadFailed)
  }
  
}
// 下载
const downLoadFiles = ()=>{
  //_this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${state.fileId}`, 'get' );
  _this.$rest.download(`/file/opr/downloadFileByFileId/${state.fileId}`, 'get',undefined,undefined,undefined,'config');
}
// 文件预览
const fileNameOpen =(text, record) =>{
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})

  // debugger
  // const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileId}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
}

</script>
<style lang='less'>
</style>
