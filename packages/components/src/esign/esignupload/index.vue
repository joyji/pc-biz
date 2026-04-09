<template>
    <div style="margin-left:30px;" class="pnlEsignUpload">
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
            <FormItem label="签约方式：">
                <a-select v-model:value="state.onlineSigning" :disabled="state.disableOnlineSigning" style="width: 220px;" @change="changeOnlineSigning">
                    <a-select-option value="Y">线上-e签宝</a-select-option>
                    <a-select-option value="Lock" v-if="state.onlineSigningWithLock">线上-契约锁</a-select-option>
                    <a-select-option value="N">线下</a-select-option>
                </a-select>

            </FormItem>           
            <FormItem label="签约顺序：" name="signOrder">
                <InputNumber id="txtSignOrder" v-model:value="state.signOrder" min="0" max="99" style="width: 220px;"  :readonly ="state.disableSortOrder" :disabled="state.disableSortOrder"></InputNumber>
            </FormItem>
            <FormItem label="是否租前文件：" name="isBeforeRent" v-if="state.showBeforeRent">               
                <a-select v-model:value="state.isBeforeRent" style="width: 220px;">
                    <a-select-option value=""></a-select-option>
                    <a-select-option value="Y">是</a-select-option>
                    <a-select-option value="N">否</a-select-option>
                </a-select>
            </FormItem>
            <FormItem label="业务合同编号：" name="contractId" v-if="state.showChooseContract">               
                <a-select v-model:value="state.contractId" style="width: 220px;" placeholder="请选择业务合同编号" :options="state.contractNumberList"  @change="changeContractNumber">
                </a-select>
            </FormItem>
        </Form>
    </div>
</template>

<script setup>
// 电签-自定义上传组件
import { reactive, useAttrs,toRefs } from 'vue';
import {cache} from '@amix/tools'
import { InputNumber, Upload, rest } from '../..';
import { UploadOutlined} from'@ant-design/icons-vue';

import config from '@/lib/config'

const  _this  = getCurrentInstance().proxy;

const COMPONENT_NAME = 'RoEsignUpload'

defineOptions({
    name: COMPONENT_NAME
})

const formRef=ref(null);

const header =reactive( {
    'X-SESSION-TOKEN': cache.getSessionId(),
    "withCredentials": true, 
})


onMounted(() => {
    state.signOrder = props.signOrder;
    state.onlineSigning = props.onlineSigning;
})


const attrs=useAttrs();
const labelCol = { style: { width: '90px' } };
const wrapperCol = { span: 14 };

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
    //流程ID
    diyApplyId:{
        type:String,        
    },
    //保存回调函数
    saveCallBack:{
        type:Function
    },
    //是否展示 租前文件 字段
    showBeforeRent:{
        type:Boolean,
        default:false
    },
    //签署顺序
    signOrder:{
        type:Number,
        default:1,        
    },
     //签署顺序是否禁用
    disableSortOrder:{
        type:Boolean,
        default:false
    },  
    //签约方式是否禁用，默认禁用,true:禁用，false:可修改
    disableOnlineSigning:{
        type:Boolean,
        default:true
    },
    //签约方式是否包含契约锁(租后需要有契约锁)
    onlineSigningWithLock:{
        type:Boolean,
        default:false
    },
    //签约方式，默认线上
    onlineSigning:{
        type:String,
        default:'Y'
    },
    context:{
        type:String
    },
    accept:{
        type:Array,
        default:['.pdf']
    },
    //文件大小限制，单位KB
    fileSize:{
        type:Number,
        default:50* 1024*1024//默认最大50M
    },
    //是否显示 选择业务合同编号（仅租后部分业务需要）
    showChooseContract:{
        type:Boolean,
        default:false
    },
    //业务合同编号的数据源[{label:'xxx',value:'xxx'},{...}]
    contractNumberList:{
        type:Array
    }
  
})

const state = reactive({
    ...props,
    fileList:[],       
    isBeforeRent:'Y',//租前文件
    showMsg:true,
    contractId:'',
    fileId:'',
    fileName:'',
    contractNo:'',//选中的业务合同Id,
    signOrder:1,
    onlineSigning:'Y'
})

const changeOnlineSigning=(value)=>{
    state.onlineSigning=value;
    if(value){
        if(value === 'Lock' || value === 'N'){
            state.disableSortOrder = true;
            state.signOrder = 1;
        }else{
            if (props.disableSortOrder) {
                state.signOrder = props.signOrder;
            } else {
                state.disableSortOrder = false;
                state.signOrder = 1;
            }
        }
    }
}

const checkFileList = async(rule,value) => {
    if(value.length==0){
        return Promise.reject('请上传合同文件！')
    }
    else{
        return Promise.resolve();
    }
}

const changeContractNumber = (value, item) => {
    state.contractId=value;
    state.contractNo=item.label;
}

const checkSignOrder=async(rule,value) => {
    if((value<=0 || value == null) && !state.disableSortOrder){
        return Promise.reject('签署顺序必须大于0')
    }
    else{
        return Promise.resolve();
    }
}

const checkIsBeforeRent=async(rule,value)=>{
    if(!state.showBeforeRent){
        return Promise.resolve();
    }
    else{
        if(!value){
            return Promise.reject('请选择是否租前文件');
        }
        else{
            return Promise.resolve();
        }
    }
}

const checkContractNumber=async(rule,value)=>{
    if(!state.showChooseContract){
        return Promise.resolve();
    }
    else{
        if(!value){
            return Promise.reject('请选择业务合同编号');
        }
        else{
            return Promise.resolve();
        }
    }
}

const rules={
    fileList:[
        {require:true,validator:checkFileList,trigger:'change'}
    ],
    signOrder:[
        {require:true,validator:checkSignOrder, trigger:'change'}
    ],
    isBeforeRent:[
        {require:true,validator:checkIsBeforeRent, trigger:'change'}
    ],
    contractId:[
        {require:true,validator:checkContractNumber, trigger:'change'}
    ],
}
//#region 上传功能处理

//阻止发起默认的请求
const customRequest = ({file,onSuccess,onError}) => {   
    let isValid=false;

    let isSuport = false;
    let limitCount=state.maxCount>0?false:true;

    const documentSuffix = !props.accept ? ['.pdf'] : props.accept;
    if (documentSuffix && documentSuffix.length > 0 && !documentSuffix.includes((/\.[^.]+$/.exec(file.name))[0].toLowerCase())) {        
        isSuport=false; 
        if(state.showMsg){//避免消息重复提示多次
            _this.$Message.error('仅支持上传'+documentSuffix.toString().replaceAll('.',"")+'文件');
            state.showMsg=false;
            setTimeout(() => {
                state.showMsg=true;
            }, 1000);
        }
    }
    else{
        isSuport=true;
    }


    // let isPDF= file.type=='application/pdf';
    // if(isPDF){
    //     isSuport=true;
    // }
    // else {
    //     isSuport=false; 
    //     if(state.showMsg){//避免消息重复提示多次
    //         _this.$Message.error('请上传格式为PDF的文件！');   
    //         state.showMsg=false;
            
    //         setTimeout(() => {
    //             state.showMsg=true;
    //         }, 1000);
    //     }   
    // }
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
    //是否小于50M
    let isLt50M = file.size <= state.fileSize; //50M     
    if (state.fileSize>0 && !isLt50M) { 
        if(state.showMsg){
            _this.$Message.error(`文件大小不能超过${parseInt(state.fileSize/1024/1024)}M！`);          
            setTimeout(() => {
                state.showMsg=true;
            }, 1000);
        }
    } 
    else{//没有设置大小的时候，不做大小判断。
        isLt50M=true;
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
    state.fileList=[];//因为该组件仅支持单文件上传，因此在上传文件的时候，可将历史内容先清空
    let fileListTemp =[info.fileList[info.fileList.length-1]] //取最后一个（即为最新的文件）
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
    fileListTemp = fileListTemp.filter(file => file && file.status !== 'error' && file.status !== 'beforeUploadReject')
    state.fileList = fileListTemp;    

     // 文件上传完成，可以访问文件内容
     readFileContent();    
} 

//读取二进制数据流，放到state.fileList 中
const readFileContent = () => {
    if(state.fileList && state.fileList.length>0){
        _this.$openLoading('文件读取中...',2000,{height:'100vh'}) ;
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
            _this.$closeLoading();   
        };
    }
}

 const uploadFile=(showSuccessMsg=true)=> {   
    return new Promise((resolve,reject)=>{
        _this.$openLoading('上传中',2000,{height:'100vh'});
    formRef.value.validate().then(()=>{
        // 构建需要发送到服务器的数据
        const formData = new FormData();
        state.fileList.forEach((file) => {
            //文件内容转为二进制数据流
            const blob= new Blob([file.fileContent], { type: file.type });
            formData.append('file',blob, file.name);
        }) 

        formData.append('signOrder',state.signOrder);
        // formData.append('diyApplyId',state.diyApplyId);
        formData.append('onlineSigning',state.onlineSigning);
        formData.append('contractId',state.contractId);
        formData.append('contractNo',state.contractNo);

        //是否展示是否租前文件字段，展示的时候，需要将该值传入，否则不传入。
        if(state.showBeforeRent){
            formData.append('isBeforeRent',state.isBeforeRent);
        }

       if(state.param && JSON.stringify(state.param)!='{}'){
            let keys=Object.keys(state.param);//对象所有的key
            for (let i = 0; i < keys.length; i++) {
                const key = keys[i];
                // const idInfo={key:state.param[key]};
                formData.append(key,state.param[key]);
                // 需要传签约方式，但是字段名不为 onlineSigning 父级定义触发
                if (key === 'onlineSigning') formData.append(state.param[key], state.onlineSigning);
            }
        }
        // 文件上传改变的时候
        rest.postFile(config.baseUrl,state.context,state.actionUrl,formData).then(res=>{
            if((res.data && res.data.data===true) || (res && res.data.code==='00000000')){
                if(showSuccessMsg){
                    _this.$Message.success( "上传成功！");
                }
                state.fileId = res?.data?.data?.fileId;
                state.fileName = res?.data?.data?.fileName;

                _this.$closeLoading();
                state.saveCallBack && state.saveCallBack(true,res,state);
                resolve()
            }
            else{
                _this.$Message.error(res.data.msg || "上传失败！");
                _this.$closeLoading();   
                state.saveCallBack(false);
                resolve()
            }
 
        }).catch(error=>{
            // 上传失败
          _this.$Message.error(error || "上传失败！");
            reject(error)
            _this.$closeLoading();    
        })
    }).catch(error=>{
        console.log('error',error);
      _this.$closeLoading();
    })
    }) 
    
}

//#endregion

const handleCancel = () => {
    
}
const getData = ()=>{
  return state
}
defineExpose({
    uploadFile,
    ...state,
    getData
})

</script>
<style lang="less">
.pnlEsignUpload{
    .ant-input-number-readonly{
    background-color: #F7F8FA;
    border-top:1px solid #d9d9d9;
    border-bottom:1px solid #d9d9d9;
  }
}

</style>