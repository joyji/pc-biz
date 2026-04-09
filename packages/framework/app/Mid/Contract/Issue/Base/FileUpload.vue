<template>
  <div>
      <Form :model="state"  :label-col="labelCol" :wrapper-col="wrapperCol" labelAlign="left" ref="formRef" :rules="rules">
          <FormItem label="上传文件：" name="fileList">
              <a-upload
              v-model:file-list="state.fileList"                    
              @change="handleChange"
              :customRequest="customRequest"                         
              :headers="header"
              :accept="props.accept"
              name="file"
              :multiple="false"
              class="state.className"                
              >
                  <button style="width: 120px;">
                      <upload-outlined></upload-outlined>
                      选择文件
                  </button>
              </a-upload>
              <span v-if="props.accept.length==1 && props.accept[0]=='.pdf'" style="color: red;display:inline-block"> * 仅支持pdf格式</span>
          </FormItem>
      </Form>
  </div>
</template>

<script setup>
import {onUnmounted, reactive, useAttrs} from 'vue';
import {cache} from '@amix/tools'
import { InputNumber, Upload, rest } from '@amix/components';
import { UploadOutlined} from'@ant-design/icons-vue';

import config from '@/lib/config'

let _this  = getCurrentInstance().proxy;

const COMPONENT_NAME = 'RoIssueUpload'

defineOptions({
  name: COMPONENT_NAME
})

const formRef=ref(null);

const header =reactive( {
  'X-SESSION-TOKEN': cache.getSessionId(),
  "withCredentials": true, 
})


const attrs=useAttrs();
const labelCol = { style: { width: '90px' } };
const wrapperCol = { span: 14 };

console.log(attrs);
const props= defineProps({
  param:{
      type:Object,
      require:true        
  },
  //上传接口地址
  actionUrl:{
      type:String,
      require:true
  },
  //保存回调函数
  saveCallBack:{
      type:Function
  },
  context:{
      type:String
  },
  accept:{
    type:Array,
    default:['.pdf']
  },  
})

const state = reactive({
  ...props,
  fileList:[],       
  showMsg:true
})

const checkFileList = async(rule,value) => {
  if(value.length==0){
      return Promise.reject('请上传资料文件！')
  }
  else{
      return Promise.resolve();
  }
}

let rules={
  fileList:[
    {require:true,validator:checkFileList,trigger:'change'}
  ],
}

// onUnmounted(()=> {
//   Object.keys(state).map(key => {
//     state[key] = null
//   })
//   Object.keys(header).map(key => {
//     header[key] = null
//   })
//   formRef.value = null
//   rules = null
// })



//#region 上传功能处理

//阻止发起默认的请求
const customRequest = ({file,onSuccess,onError}) => {   
  let isValid=false;

  let isSuport = true;
  let limitCount=state.maxCount>0?false:true;
//   let isPDF= file.type=='application/pdf';
//   if(isPDF){
//       isSuport=true;
//   }
//   else {
//       isSuport=false; 
//       if(state.showMsg){//避免消息重复提示多次
//           _this.$Message.error('请上传格式为PDF的文件！');   
//           state.showMsg=false;
          
//           setTimeout(() => {
//               state.showMsg=true;
//           }, 1000);
//       }   
//   }
  //有文件个数限制的时候
  if(state.maxCount>0 && fileList.length+state.fileList.length>state.maxCount){
      limitCount=false; 
      if(state.showMsg){
          _this.$Message.error(`最多上传${state.maxCount}个文件！`);      
          state.showMsg=false;
          
          setTimeout(() => {
              state.showMsg=true;
          }, 1000);
      }
  }
  const isLt50M = file.size / 1024 / 1024 < 50; //50M
  if (state.fileSize>0 && !isLt50M) { 
      if(state.showMsg){
          _this.$Message.error(`文件大小不能超过${state.fileSize}M！`);          
          setTimeout(() => {
              state.showMsg=true;
          }, 1000);
      }
  } 
  isValid=isSuport && limitCount && isLt50M;

  if(isValid){
      state.fileList=file?[file]:[];
  }else{
      state.fileList=[]
  }

  if(!isValid){
    setTimeout(() => {
      state.fileList=[]
    }, 500);
  }
}

const handleChange=(info)=> {
  console.log('change 事件触发');
  const status = info.file.status
  let fileListTemp = info.fileList
  if (status === 'uploading') { 
  } else if (status === 'done') {
  if (info.file.response.code) {
      _this.$Message.error("上传失败");
  } 
  } else if (status === 'error') {
  _this.$Message.error( info.file.name + '上传失败');
      
  fileListTemp = fileListTemp.filter(file => file.uid !== info.file.uid)
  } else if (status === 'beforeUploadReject') {
    if (info.file.statusText) {
        _this.$Message.error( info.file.statusText);
    }
  }
  //没有 file.status 属性的时候，表示不能进入上传列表
  fileListTemp = fileListTemp.filter(file => file.status !== 'error' && file.status !== 'beforeUploadReject')
  state.fileList = fileListTemp;    

   // 文件上传完成，可以访问文件内容
   readFileContent();    
} 

//读取二进制数据流，放到state.fileList 中
const readFileContent = () => {     
    if(state.fileList && state.fileList.length>0){
        let currentFile=state.fileList[0];
        const reader = new FileReader();
        if(currentFile.originFileObj){
            reader.readAsArrayBuffer(currentFile.originFileObj); // 读取文件的二进制数据
        }
        reader.onload = function(event) {
            const fileContent = event.target.result;
            //仅支持单文件上传，把读到的二进制内容赋值给state.fileList[0]【如果是多文件上传，此处要建立多个FileReader 对象，并与state.fileList中的file对应起来】
            currentFile.fileContent=fileContent;  
            state.fileList[0]=currentFile;    
            state.fileList[0].status='success';
        };
    }
}

const uploadFile=()=> {    
  formRef.value.validate().then(()=>{
      // 构建需要发送到服务器的数据
      const formData = new FormData();
      state.fileList.forEach((file) => {
          //文件内容转为二进制数据流
          const blob= new Blob([file.fileContent], { type: file.type });
          formData.append('file',blob, file.name);
      });
     if(state.param && JSON.stringify(state.param)!='{}'){
          let keys=Object.keys(state.param);//对象所有的key
          for (let i = 0; i < keys.length; i++) {
              const key = keys[i];
              // const idInfo={key:state.param[key]};
              formData.append(key,state.param[key]);
          }
      }      
      // 文件上传改变的时候
      rest.postFile(config.baseUrl,state.context,state.actionUrl,formData).then(res=>{
          if(res.data && res.data.data===true){
              _this.$Message.success( "上传成功！");
              state.saveCallBack(true);
          }
          else{
              _this.$Message.error(res.data.msg || "上传失败！");
              state.saveCallBack(false);
          }
      }).catch(error=>{
          // 上传失败
          console.log(error)     
      })
  }).catch(error=>{
      console.log('error',error);
  })   
}

//#endregion

const handleCancel = () => {
  
}
defineExpose({
  ...state,
  uploadFile
})

</script>
<style lang="less"></style>