<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo, rest } from "@amix/components"


const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const uploadRef = ref({});
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("stampId", props.param.stampId);
  const fileList = [];
  _this.voInfo.setItemTemplate("signFile", () => {
    const url = `/lawsuitstamp/upload`;
    return <Upload disabled={props.readOnly} ref={uploadRef} context={'mid'} fileListNumber={1} showUploadList={true} fileList={fileList}
      action={url} onChange={uploadOnChange} handlePreviewEvent={previewFile} name={'上传附件'} customDocumentSuffix={['.pdf', '.doc', '.docx']} />
  })
}

const uploadOnChange = (handleType, file, obj) => {
  console.log("上传回调")
  console.log(handleType, file, obj)
  if (handleType === 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      const item = obj?.fileList?.[0]?.response?.data;
      _this.voInfo.setValue('signFile', item?.filePath);
      // _this.voInfo.setValue('fileName', item?.name);
      // _this.voInfo.setValue('file', item?.fileId);// 避免表单校验不通过
      // _this.$Message.success('上传成功')
    }
  }
}

const previewFile = (file) => {
  let fileId = file ? file.fileId : '';
  if (!fileId) {
    fileId = file && file.response && file.response.data ? file.response.data.fileId : '';
  }
  if (fileId) {
    rest.download(`/esign/downloadByFileId/${fileId}`, 'get', { fileName: file.name });
  } else {
    _this.$Message.error('文件为空！')
  }
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo.getData();
}
const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitstamp-addContract"
      dataReady={dataReady}
      contextPath="after"
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>
