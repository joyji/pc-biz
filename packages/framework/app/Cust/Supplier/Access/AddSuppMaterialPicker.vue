<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
import serviceContext from "../../../../serviceContext";
import {Upload} from "ant-design-vue";
import {Button} from "@amix/components";
import {reactive} from "vue";

const props = defineProps(['objectId','objectType','suppId'])
const _this = getCurrentInstance().proxy;
const state = reactive({
  fileList:[],
  commonDocList:[]
})

onMounted(() => {
  _this.$rest.get(`/supp/access/getCommonDocList/${props.objectId}/${props.objectType}`).then(data=>{
    state.commonDocList = data.data;
  })
});

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemDict('fileType',()=>{
    return state.commonDocList;
  })
  state.fileList = _this.voinfo.getValue('fileList')?.map(item=>{return {name:item.fileName,status:'done',...item}})
  _this.voinfo.setItemTemplate('fileList',(text,record)=>{
    return (<div>
      <Upload fileList={state.fileList}
              accept={['.doc','.docx','.pdf','.xlsx','.xls','.ppt','.pptx','.jpg','.jpeg','.png','.gif','.zip','.rar','.7z','.gzip',
              '.tar','video/*','audio/*','.xml','.avi','.mp4','.mkv','.mov','.wmv','.flv','.cd','.wave','.aiff','.mpeg','.mp3']}
              headers={
                {'X-SESSION-TOKEN': _this.$cache.getSessionId()}
              }
              action=
                  {`${serviceContext('config')}/file/opr/uploadFile/simple`}
              onChange={uploadFile}
              remove={removeFile}
              showUploadList={{showRemoveIcon:true,showDownloadIcon:false}}
              multiple={true}><Button>选择文件</Button>
      </Upload>
    </div>)
  })
  // _this.voinfo.setItemNotes('fileName', () => {
  //   return (
  //       <Upload
  //           name={'上传文件'}
  //           action={`/supp/contract/uploadFile/1`}
  //           onChange={uploadCallback}
  //       />
  //   );
  // });
  // fileTypeChangeEvent(_this.voinfo.getValue('fileType'))
  // _this.voinfo.setItemOnChange('fileType', value => fileTypeChangeEvent(value));
  _this.voinfo.setValue("suppId",props.suppId);
}

const uploadFile = ({file,fileList}) =>{
  state.fileList = fileList
}

const removeFile = (info) =>{
  var index =   state.fileList.findIndex(item=>item.fileId ===(info.fileId||info.response.fileId))
  if(index!==-1){
    state.fileList.splice(index,1)
  }
}


const fileTypeChangeEvent = (value) =>{
  if(value==="InstitutionalPracticeLicense"){
    _this.voinfo.setItemRequired('fileCode', true);
    _this.voinfo.setItemRequired('fileApproveDate', true);
    _this.voinfo.setItemRequired('fileExpireDate', true);
  }else{
    _this.voinfo.setItemRequired('fileCode', false);
    _this.voinfo.setItemRequired('fileApproveDate', false);
    _this.voinfo.setItemRequired('fileExpireDate', false);
  }
}


const uploadCallback = (status, ret) => {
  if (status === 'done') {
    _this.voinfo.setValue("fileId",ret.response.data.baseFileId);
    _this.voinfo.setValue("fileName",ret.response.data.baseFileName);
    _this.$Message.success('导入成功')
  }
}

const saveInfo = (cb) => {
  const fileApproveDate = _this.voinfo.getValue('fileApproveDate');
  const fileExpireDate = _this.voinfo.getValue('fileExpireDate');
  if (fileApproveDate > fileExpireDate) {
    _this.$Message.error('证件批准日不能大于证件到期日');
    return;
  }
  _this.voinfo.setValue('fileList',state.fileList?.map(i=>{return JSON.stringify({fileName:i.name||i.response.data.fileName,fileId:i.fileId||i.response.data.fileId})}));
  nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
      cb && cb(err, value);
    },{
      objectId : props.objectId,
      objectType : props.objectType,
    });
  })

}




const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-AddSuppMaterialPicker"
          disabledContainer={true}
          contextPath={'cust'}
          formReady={formReady}
          params={{objectId: props.objectId,objectType: props.objectType}}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="less">

</style>
