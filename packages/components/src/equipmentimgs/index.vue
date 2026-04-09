<template>
    <component :is="renderUploader"/>
</template>

<script setup lang="jsx">

import { UploadImgs } from '@amix/components'



const COMPONENT_NAME = 'RoEquipmentImgs'

defineOptions({
    name: COMPONENT_NAME
})

const  _this  = getCurrentInstance().proxy;

const props=defineProps({
    action:{
        type:String,
        require:true
    },
    list:{
        type:Array,
        require:true,
    },
    maxCount:{
        type:Number
    },
    multiple:{
        type:Boolean
    },
    saveData:{
        type:Function
    }
});

const state = reactive({...props})

const renderUploader=()=>{

    return  <>
        <button onClick={showModal}>上传图片</button>
    </>

}

const uploaderCompoment=<div class="rowBox">
    {
        state.list.map((item,idx)=>
            <div class="itemBox">
                <div class="subTitle">{item.mechineName}-{item.specifModel}-{item.serialNum}</div>
                <div class="groupName">{item.photoGroup}</div>
                <UploadImgs  actionUrl={state.action}  multiple={state.multiple} fileList={item.fileList} key={item.id}></UploadImgs>
            </div>
    )
}  
</div>;

const showModal=()=>{
    _this.$openModal(uploaderCompoment, {
        title: '批量上传照片',
        width:'70%',
        // height:'70%',
        defaultButton: true,
        // className:'uploadImgsModal',
        onOk(modal, component, button) {

            props.saveData(state.list);
            // component为弹窗内的组件实例
            // 处理确定按钮的点击事件
            modal.close()
        },
        onCancel(a, b) {
            // 处理取消按钮的点击事件
        }
    })
}
 

</script>
<style lang="less" scoped>
 
:deep(.ant-modal-body){
    .rowBox{
        height: 400px;
    }
}
:deep(.rowBox){
    display: flex;
    justify-content: space-between;
    padding: 1%;
    height: 450px !important;
    flex-wrap: wrap;
    overflow-y: scroll;

    .itemBox{
        width:46%;    
        height:100px;
        .subTitle{
            color: #666;
            padding: 10px;
        }
        .groupName{
            color: #888;
            padding: 0 10px 10px 10px;
        }
    }
}
 
</style>