<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DetailInfo, Message, Upload } from "@amix/components";
let _this  = getCurrentInstance().proxy;


onMounted(() => { });
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  // _this.voInfo.addButton([{
  //   name: '上传文件',
  //   onClick: uploadContract
  // }])
};

const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.info('上传成功')
    _this.voinfo.setValue("file", data.response.data.fileName);
    _this.voinfo.setValue("fileId", data.response.data.fileId);
  } else {
    Message.info('上传失败')
  }
}
const uploadContract = () => {
  return <Upload
    action={`/collection/case/uploadCollFile`}
    onChange={onChangeUploadFile}
  />
}
const uploadCallback = (status, ret) => {
  if (status === 'done') {
    _this.voinfo.setValue("fileId", ret.response.data.baseFileId);
    _this.voinfo.setValue("fileName", ret.response.data.baseFileName);
    _this.$Message.success('导入成功')
  }
}
const uploadFile = (fileStatus, file) => {
  if (fileStatus === 'done') {
    const selectedRow = _this.voList.getSelectedRow();
    console.log(file);
    selectedRow.fileName = file.name
    selectedRow.fileId = file.response.data.fileId
    console.log(selectedRow);
    // 上传后更新文件信息再保存一下
    _this.voList.saveData([selectedRow]).then(() => {
      _this.voList.refresh();
    });
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    // _this.$Message.info(langData.base.appframe.configuration.uploadFailed)
  }

}
const didMount = ({ setOpenFileDialogOnClick }) => {
  _this.setOpenFileDialogOnClick = setOpenFileDialogOnClick;
}
const clickUpload = () => {
  if (!state.selectedRows) {
    _this.$Message.warn('请选择一条数据！')
  }
}
const dataReady = (voInfo) => {

};

const render = () => {
  return (
    <Fields>
      <Button onClick={uploadContract} style={{ marginLeft: '10px' }}>文件上传</Button>
      <DetailInfo
        dataFormId="filereview-addContractFile"
        contextPath="after"
        formReady={formReady}
        dataReady={dataReady}
      />
    </Fields>

  );
};
</script>
