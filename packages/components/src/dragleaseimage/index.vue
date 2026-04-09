<template>     
    <div class="dragArea" v-if="state.hasInit">
    <Spin size="default" :spinning="state.loading" tip="...">
      <div class="pnlTypeName">
        <span>{{state.typeName}} <span style="color:red" v-if="getTypeNameDesc(state.typeName)">{{getTypeNameDesc(state.typeName)}}</span></span>
        <span title="全部清空" v-if="state.fileList && state.fileList.length>0" class="spnClear" @click="clearPhotos" style="display: flex;align-items: center;">
          <Icon type="Icon-Btn-Delete1" style="font-size: 20px;color: rgba(0,0,0,0.60);"></Icon>全部清空
      </span>
      </div>
        <UploadDragger
          :fileList="state.fileList"    
          :action="state.actionUrl"
          :on-change="handleChange"
          :before-upload="handBeforeUpload"
          :on-drop="handleDrop"
          :on-preview="handlePreview"
          :max-count="state.maxCount"
          :headers="header" 
          accept="*"
          name="file"
          :data="(file)=>{return {fileName:fmtFileName(file.name),multipartFile:file}}"
          :multiple="true"
          :on-remove="hanldeRemove"
          class="state.className"
        >   
        <div class="ant-upload-drag-icon">
          <Icon  type="Icon-Btn-Upload-4"  style="font-size:60px !important; color: #0F56D5"/> 
        </div >
        <div class="ant-upload-text">
          <div style="font-size: 13px;">点击上传或将文件拖拽到此区域</div>
          <div style="font-size: 12px;">{{ uploadSubText }}</div></div>

          <template #itemRender="{ file, actions }" v-if="state.fileList.length>0"> 
            <a-space style="cursor: pointer;display:flex;justify-content: space-between; align-items: center;border-bottom:1px solid#DCDCDC;padding:8px 16px;"> 
              <span :title="fmtFileName(file.fileName ||file.name)" style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap; width: calc(100% - 24px);" :style="file.status === 'error' ? 'color: red' : ''"  @click="actions.preview">{{ fmtFileName(file.fileName ||file.name )}}</span>
              <span style="width:42px;display: inline-block">
              
                <a v-if="!state.loading" href="javascript:;" @click="actions.remove" style="color: #0F56D5;padding-left: 8px;" title="删除">删除</a >
              </span >              
             
            </a-space>
          </template>

      </UploadDragger>
    </Spin>
    </div>
</template>

<script setup>
  import { Upload, UploadDragger,Modal ,message, Spin} from 'ant-design-vue'
  import {cache} from '@amix/tools' 
  import Icon from '../../src/icon'
  import  { formatDate } from '@amix/tools/src/utils';
  import { VideoPlayer } from '@amix/components'

  const _this = getCurrentInstance().proxy;
  const COMPONENT_NAME = 'RoDragImage'

  defineOptions({
      name: COMPONENT_NAME
  })

  const props= defineProps({    
    actionUrl:{
      type:String,
      required:true
    },
    fileList:{
      type:Array,
      required:false,
      default:[]
    },
    title:{
      type:String,
      required:false,
      default:'批量上传文件'
    },
    class:{
      type:String,
      required:false
    },
    //最大上传个数
    maxCount:{
      type:Number,
      required:true,
      default:50
    },
    multiple:{
      type:Boolean,
      default:true
    },    
    info:{
      type:Object
    },
    //照片类型：整机照/铭牌照
    typeName:{
      type:String
    },
    successCallBack:{
      type:Function
    }
  })
const state = reactive({
  hasInit:false,
  fileList: props.fileList,
  className:props.className,
  maxCount:props.maxCount,
  showMsg:true,
  ...props,
  loading:false,
})

const header =reactive( {
    'X-SESSION-TOKEN': cache.getSessionId()
})

  const getTypeNameDesc = (typeName) => {
    if (typeName === '权属凭证-发票') {
      return `(与权属凭证-非发票二选一必填)`
    }
    else if (typeName === '权属凭证-非发票') {
      return `(与权属凭证-发票二选一必填)`
    }
    return ''
  }
  //上传副提示文本
  const uploadSubText = computed(() => {

    if (state.typeName=='权属凭证-发票') {
      return `支持批量上传文件，支持上传图片、pdf`
    }else if (state.typeName=='权属凭证-非发票') {
      return `支持批量上传文件`
    } else {
      return `支持批量上传文件，支持上传图片、pdf、视频，单个文件不超过200M`
    }
  })

//全部清空
const clearPhotos = () => {
  let ids=state.fileList.map(it=>it.fileId || it.response.data.fileId);
  removeRequest(ids)
}

 
function handleDrop(e) {
  console.log(e);
}
const handlePreview=(file)=>{
  let fileId=file.fileId || file?.response?.data?.fileId;
  let fileName=file.fileName ||file.name || file.response.data.name;
  _this.$previewDocumentOnModal({ fileId, fileName: fileName });
}

//删除
const hanldeRemove = (file) => {
  if(state.loading) return;
  removeRequest([file.fileId||file.response.data.fileId]);
}

const removeRequest = (fileIdArr) => {
  let url=`/leasereview/deletedAcceptImage`
  _this.$rest.post(url, {objectId:state.info.objectId,objectType:state.info.objectType,fileIdList:fileIdArr},{},'prod')
        .then(res => {
          if (res) {
              _this.$Message.success("删除成功");

              state.fileList= state.fileList.filter(it=>!fileIdArr.contains(it.fileId) && !fileIdArr.contains(it?.response?.data?.fileId));
                //影响父页面的 清空按钮 是否展示
              state.info.machinePhotos.filter(it=>it.typeName==state.typeName)[0].fileList=state.fileList;
            props.successCallBack&&props.successCallBack()

          } else {
              _this.$Message.error(res.msg||'删除失败')
          }
        })
        .catch(error => {
            // 处理异常
        })
}
let needToUpload=[];//当前需要保存关系的数据(过滤掉已经上传过的文件)
const handleChange=(info)=> {
  let fileList = props.maxCount ? info.fileList.slice(0 - Number(props.maxCount)) : info.fileList
  const status = info.file.status;

  if (status === 'uploading') {
    state.loading=true; 
  } else if (status === 'done') {
    if (info.file.response.code!="00000000") {
         state.loading=false; 
        _this.$Message.error("上传失败");
    } 
    else{
        needToUpload.push({fileId:info.file.response.data.fileId,fileName:fmtFileName(info.file.response.data.name)});//仅保留当前需要保存关系的数据
        let hasCompletedAll= info.fileList.filter(it=>it.status=='uploading').length==0;//本次批量上传是否全部上传完成
        if(needToUpload && needToUpload.length>0 && hasCompletedAll) {
          saveRelation(needToUpload,hasCompletedAll);
        }
    }
  } else if (status === 'error') {
    state.loading=false; 
  _this.$Message.error( info.file.name + '上传失败');
      
  fileList = fileList.filter(file => file.uid !== info.file.uid)
  } else if (status === 'beforeUploadReject') {
    state.loading=false; 
    if (info.file.statusText) {
        _this.$Message.error( info.file.statusText);
    }
  }    
 state.fileList = [...fileList];
}

const fmtFileName = (name) => {
  //整机照-#租赁物名称#-2024-02-02 15:09:09.jpg）
  let curDate=formatDate( new Date(),'yyyy-MM-dd hh:mm:ss');
  let suffix=name.substr(name.lastIndexOf('.'));
  let result=`${state.typeName}-${state.info.machineName}-${state.info.specifModel}-${curDate}${suffix}`;
  return result;
}
const getSuffix=(name)=>{
  if(name){
    return name.substr(name.lastIndexOf('.'),4);
  }
  return '';
}

let isSaving=false;//是否正在保存中，避免相同参数请求多次。

//绑定图片文件与设备的关系(仅提交增量数据)
const saveRelation = (uploadResultList,hasCompletedAll) => {
  if(isSaving) return; 
  let url='/leasereview/uploadAcceptImage';

  let resultDataList=[];

  let machineList=[];//整机照
  let nameplateList=[];//铭牌照
  let invoiceList=[];//权属凭证-发票
  let noInvoiceList=[];//权属凭证-非发票

  let acceptEquipId=state.info.id;
  let objectId=state.info.objectId;
  let objectType=state.info.objectType;
  let taskDefKey=state.info.taskDefKey;
  let taskName=state.info.taskName;

  //根据当前操作框类型，更新对应的照片列表
  if(state.typeName=='整机照'){
    machineList=uploadResultList;
  }  if(state.typeName=='铭牌照'){
    nameplateList=uploadResultList;
  }  if(state.typeName=='权属凭证-发票'){
    invoiceList=uploadResultList;
  }  if(state.typeName=='权属凭证-非发票'){
    noInvoiceList=uploadResultList;
  }

  resultDataList.push({objectId,objectType,taskName,taskDefKey,acceptEquipId,machineList,nameplateList,invoiceList,noInvoiceList});

  if(isSaving) return;
  isSaving=true;
  _this.$rest.post(url, resultDataList,{},'prod')
    .then(res => {
      if(hasCompletedAll) { 
        needToUpload=[];
        setTimeout(() => {
           state.loading=false;
        }, 500);
      }
      if (res) {          
          _this.$Message.success(langData.base.appframe.common.saveSuccess);
          props.successCallBack&&props.successCallBack()
      } else {
          _this.$Message.error(langData.base.appframe.common.saveFailed)
      }
      isSaving=false;
    })
    .catch(error => {
        // 处理异常
        console.log('error:',error);
        isSaving=false;
        state.loading=false;
        needToUpload=[];
  }) 
}


//上传前校验
const handBeforeUpload=(file, fileList) =>{

    let isSuport = false
    let isJpgOrPng= file.type==='image/jpeg' || file.type==='image/png' || file.type==='image/jpg' || file.type==='application/pdf';

  if (state.typeName==='权属凭证-发票'){
    if(isJpgOrPng){
      isSuport=true;
    }else {
      isSuport=false;
      if(state.showMsg){//避免消息重复提示多次
        _this.$Message.error('请上传格式为JPG/JPEG/PNG/PDF的文件！');

        state.showMsg=false;

        setTimeout(() => {
          state.showMsg=true;
        }, 1000);

      }
      return isSuport || Upload.LIST_IGNORE
    }
  }else if(state.typeName==='权属凭证-非发票') {

  }else {
    let isJpgOrPngOrVideo= file.type==='image/jpeg' || file.type==='image/png' || file.type==='image/jpg' ||
        file.type==='application/pdf' || file.type==='video/mp4' || file.type==='video/avi' || file.type==='video/mov'|| file.type==='video/wmv'|| file.type==='video/mkv';

    if(isJpgOrPngOrVideo){
      isSuport=true;
    } else {
      isSuport=false;
      if(state.showMsg){//避免消息重复提示多次
        _this.$Message.error('请上传格式为JPG/JPEG/PNG/PDF/MP4/AVI/MOV/WMV/MKV格式的文件！');

        state.showMsg=false;

        setTimeout(() => {
          state.showMsg=true;
        }, 1000);

      }
      return isSuport || Upload.LIST_IGNORE
    }
  }
    if(state.maxCount>0 && fileList.length+state.fileList.length>state.maxCount){
        isSuport=false; 
        if(state.showMsg){
          _this.$Message.error(`最多上传${state.maxCount}个文件！`);      
          state.showMsg=false;
          
          setTimeout(() => {
            state.showMsg=true;
          }, 1000);
        }
        return isSuport  || Upload.LIST_IGNORE 
    }
    const isLt200M = file.size / 1024 / 1024 < 200; //200M
    if (!isLt200M) {
      if(state.showMsg){
        _this.$Message.error(`文件大小不能超过200M！`);
        
        setTimeout(() => {
            state.showMsg=true;
        }, 1000);
      }
      return isLt200M || Upload.LIST_IGNORE
    }
    return true 
} 

const getAllFileList=()=>{
  return state.fileList;
}

// //清空
// const clearFileList=()=>{
//   let ids=state.fileList.map(it=>it.fileId);
//   removeRequest(ids)
// }

onMounted(() => {
state.hasInit=true
})

defineExpose({
    getAllFileList,
    // clearFileList
})
</script>


<style lang="less" scoped> 
.dragArea{
  :deep(.ant-space-item){
    width: calc(100% - 42px);
  }
  .pnlTypeName{
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 16px;
            font-size: 13px;
            color: rgba(0,0,0,0.90);
            letter-spacing: 0;
            font-weight: bold;      
            
            
    .spnClear{
      cursor: pointer;
      color: rgba(0,0,0,0.60);
      display: flex;
      align-items: center;
      font-weight: normal !important;              
    }

        }
      }
</style>