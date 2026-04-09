<template>
    <div class="clearfix">
                <Upload
                    v-model:file-list="state.fileList"
                    :action="state.actionUrl"
                    list-type="picture-card"
                    :on-change="handleChange"
                    :on-preview="handlePreview"
                    :before-upload="handBeforeUpload"
                    :multiple="state.multiple"
                    accept="image/*"
                    >
                    
                    <div style="display:block;"  v-if="!state.maxCount || (state.maxCount>0 && state.fileList.length < state.maxCount)">
                        <PlusOutlined/> 
                        <div>上传图片</div>
                    </div>
                    
                </Upload>
                <Modal :open="state.previewVisible" :title="state.previewTitle" :footer="null" :on-cancel="handleCancel">
                    <img alt="example" style="width: 100%" :src="state.previewImage" />
                </Modal>
            </div>
</template>

<script setup>
  import { Upload, Modal} from 'ant-design-vue'
  import { PlusOutlined } from '@ant-design/icons-vue';
  

  const  _this  = getCurrentInstance().proxy;

    const COMPONENT_NAME = 'RoUploadImgs'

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
            default:'批量上传图片'
        },
        multiple:{
            type:Boolean,        
        },
        class:{
            type:String,
            required:false
        },
        //最大上传个数
        maxCount:{
            type:Number,
            required:false,
        },
        fileSize:{
            type:Number,
            required:false,
            default:500
        }    
    }) 
  
    const state = reactive({
        previewVisible: false,
        previewImage: '',
        previewTitle:props.title,
        fileList: props.fileList,
        className:props.className,
        maxCount:props.maxCount,
        multiple:props.multiple
    })

    const getBase64=(file)=> {
        return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        });
    }

    const handleCancel = (e) => {
        state.previewVisible = false;
        state.previewTitle = '';
    }

    //图片预览
    const handlePreview = async file => {

        if (!file.url && !file.preview) {
        file.preview = await getBase64(file.originFileObj);
        }
        state.previewImage = file.url || file.preview;
        state.previewVisible = true;
        state.previewTitle = file.name || file.url.substring(file.url.lastIndexOf('/') + 1);
    }

    const handleChange=(info)=> {
        const status = info.file.status
        let fileListTemp = info.fileList
        if (status === 'uploading') {
        // this.loading = true
        } else if (status === 'done') {
        if (info.file.response.code) {
            _this.$Message.error("上传失败");
        }
        // this.loading = false
        } else if (status === 'error') {
        _this.$Message.error( info.file.name + '上传失败');
            
        fileListTemp = fileList.filter(file => file.uid !== info.file.uid)
        } else if (status === 'beforeUploadReject') {
        if (info.file.statusText) {
            _this.$Message.error( info.file.statusText);
        }
        }
        fileListTemp = fileListTemp.filter(file => file.status !== 'error' && file.status !== 'beforeUploadReject')
        state.fileList = fileListTemp;
    }

    const handBeforeUpload=(file, fileList) =>{
        let isSuport = false
        let isJpgOrPng= file.type=='image/jpeg' || file.type=='image/png' || file.type=='image/jpg';
        if(isJpgOrPng){
            isSuport=true;
        }
        else {
            isSuport=false;
            _this.$Message.error('请上传格式为JPG/JPEG/PNG的图片！');      
            return isSuport || Upload.LIST_IGNORE
        }
        if(state.maxCount>0 && fileList.length+state.fileList.length>state.maxCount){
            isSuport=false;
            _this.$Message.error(`最多上传${state.maxCount}个文件！`);      
            return isSuport || Upload.LIST_IGNORE
        }
        const isLt50M = file.size / 1024 / 1024 < state.fileSize; //50M
        if (state.fileSize>0 && !isLt50M) {
            _this.$Message.error(`文件大小不能超过${state.fileSize}M！`);    
            return isLt50M || Upload.LIST_IGNORE
        }
        return true 
    } 

    

    const getAllFileList=()=>{
        return state.fileList;
    }
    defineExpose({
        getAllFileList
    })
  </script>


  <style lang="less" scoped>  
    :deep(.ant-upload){
        display: block;
    } 
    
    .ant-upload-select-picture-card i {
    font-size: 32px;
    color: #999;
    }


    .ant-upload-select-picture-card .ant-upload-text {
    margin-top: 8px;
    color: #666;
    }
    :deep(.ant-upload-list.ant-upload-list-picture-card){
        display: flex;
        width: 100%;
        flex-wrap: wrap;
    }
    :deep(.ant-upload-list-item-container){
        min-width: 100px;        
    }
  </style>