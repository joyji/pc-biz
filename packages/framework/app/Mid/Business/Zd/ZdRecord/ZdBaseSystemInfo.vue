<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button} from '@amix/components';
import { Upload } from 'ant-design-vue';
import { markRaw, nextTick, reactive } from 'vue';

const props = defineProps({
  zdBaseId: String
})
const _this = getCurrentInstance().proxy;
const state = reactive({
  fileList:[]
})
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  state.fileList = _this.voinfo.getValue('fileList')?.map(item=>{return {name:item.fileName,status:'done',...item}})
  _this.voinfo.setItemTemplate('fileList',(text,record)=>{
    return (<div>
      <div style={{fontSize:'12px',color:'rgba(0,0,0.0.45)'}}>仅支持pdf（单一）、jpg（可多个）格式，总大小不得超过20M</div>
      <Upload fileList={state.fileList} showFileList={true} accept={"image/*,.pdf"} action={`${serviceContext('config')}/file/opr/uploadFile/simple`} onChange={uploadFile} download ={downloadfile} remove={removeFile} showUploadList={{showRemoveIcon:true,showDownloadIcon:true}} multiple={true}><Button>选择文件</Button></Upload>
    </div>)
  })
  var registeredType = _this.voinfo.getValue('registeredType')
  if(registeredType === 'Cancel' || registeredType === 'Extension'){
    _this.voinfo.setItemRequired('fileList',false)
  }
}
const downloadfile =(file)=>{
  console.log(file);
}
const uploadFile = ({file,fileList}) =>{
    state.fileList = fileList
}
const removeFile = (info) =>{
  var index =  state.fileList.findIndex(item=>item.fileId ===(info.fileId||info.response.fileId))
  if(index!==-1){
    state.fileList.splice(index,1)
  }
}

const saveZdBaseInfo = (cb) => {
  _this.voinfo.setValue('fileList',state.fileList?.map(i=>{return JSON.stringify({fileName:i.name||i.response.fileName,fileId:i.fileId||i.response.fileId})}))
  nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
  })
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="zd-ZdBaseSystemInfo"
        contextPath="mid"
        dataReady={dataReady}
        params={{
          zdBaseId: props.zdBaseId
        }}
    />
  </div>;
}

defineExpose({
  saveZdBaseInfo
})

</script>
<style lang='less'>

</style>
