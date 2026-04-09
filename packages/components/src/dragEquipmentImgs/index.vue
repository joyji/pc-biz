<template>
    <Tabs @change="handleTabChange" :activeKey="state.activeKey" size="small" :tab-bar-gutter="44" class="pnlDragEquipmentImgsTabs" title="">
            <TabPane v-for="(item,idx) in state.dataList" :key="idx" :paneKey="idx">
            <template #tab>
                <Tooltip :title="`${item.serialNo}-${item.machineName}`">
                    <span class="tab-title" :title="''">
                    {{fmtName(`${item.serialNo}-${item.machineName}`)}}
                    </span>
                </Tooltip>
            </template>
            <div class="equipBox" :key="idx">

              <div class='pnlWarning' v-if="item.backFlag=='Y'">
                <div class='infoMsg'>
                  <Icon type='Icon-Message-Info-2-Medium2' style="font-size: 16px; color: #FD7D03;margin-bottom: 2px"/>
                  <span class="desc"> 当前租赁物已退回小程序，重新编辑照片将自动收回</span>
                 </div>
              </div>

                <div class="subTitle">
                    <span>设备/租赁物名称：{{state.currentItem.machineName}}</span>
                    <span class="spnSpecifModel">型号/规格：{{state.currentItem?.specifModel}}</span>
                </div>
                <div class="uploaderList" >
                        <div class="box" v-for="(machine,mdx) in state.currentItem.machinePhotos" :key='idx+"_"+mdx'>
                            <DragImage :ref="(el)=>(refs[`Ref_${idx}_${mdx}`]=el)" :typeName="machine.typeName" :info="state.currentItem"
                                       :successCallBack="props.successCallBack"
                             :actionUrl="state.actionUrl" :fileList="machine.fileList" :title="machine.title" :maxCount="state.maxCount" :key='idx+"_"+mdx' :id='idx+"_"+mdx'></DragImage>
                        </div> 
                </div>
            </div>                    
        </TabPane>              
    </Tabs>
</template>

<script setup> 
import {Tabs,Tooltip} from 'ant-design-vue'
import { DragImage, Icon } from '@amix/components'  
import { ref} from 'vue'; 

const COMPONENT_NAME = 'RoDragEquipmentImgs'

defineOptions({
    name: COMPONENT_NAME
})

const props=defineProps({
    dataList:{
        type:Object,        
    },
    maxCount:{
        type:Number,
        default:5
    },
    actionUrl:{
        type:String
    },
  successCallBack:Function,
})
const state = reactive({...props,
    activeKey:0,//默认展示第一个tab
    hasInit:false,
    currentItem:null,//当前展示的tab 内容对应的实体对象信息
 
})
const refs=ref({});//保存所有的子组件的引用，在页面挂载之前进行初始化

const fmtName=(fullName)=>{
    if(fullName && fullName.length>4){
        return fullName.substr(0,4)+'...'
    }
    return fullName||'-'
}
//tab 切换
const handleTabChange = (activeKey) => {
    state.activeKey = activeKey;  
    state.currentItem=state.dataList[state.activeKey ];
}

// //清空照片
// const clearPhotos = (machine,componentRefId) => { 
//     //取当前操作的上传组件的对象引用
//     const componentRef= refs.value[componentRefId];
//     machine.fileList=[];
//     //调用子组件的方法，执行批量删除
//     componentRef.clearFileList();
// }
//页面挂载之前，初始化组件引用
onBeforeMount(() => {
    //初始化refs 对象（确保后续可以从refs中取出子组件的引用对象）
    state.dataList.forEach((item,idx) => {
        item.machinePhotos.forEach((mItem,mdx)=>{
            refs.value[`Ref_${idx}_${mdx}`]={};
        })
    });
    //初始化当前选中tab对应的内容实体
    state.currentItem=state.dataList[state.activeKey];
})

defineExpose({
    ...props
})

</script>
<style lang="less">
.pnlDragEquipmentImgsTabs{
  padding: 0 10px 34px 10px;
    .ant-tabs-nav-list{
        .ant-tabs-tab{
            color: rgba(0, 0, 0, 0.6);
        }
        .ant-tabs-tab:not(:first-child){        
            position: relative; 
            &:before{
                position: absolute;
                content: ' ';
                width: 1px;
                height: 16px;
                background: #ddd;
                left: -22px;
            }           
        } 
    } 
}

.equipBox:not(:first-child){
    margin:16px 0 36px;
}

.uploaderList{   
    display: flex;
    justify-content: space-between;
    .box{
        width: 48%;      
    }
    .dragArea{
        width: 100%;
    }     
}
.subTitle{     
    font-size: 13px;
    color: rgba(0,0,0,0.90);
    letter-spacing: 0; 
    padding: 16px 0;  
    .spnSpecifModel{padding: 0 16px;}      
}
p.ant-upload-text{
  font-size: 15px;
  color: rgba(0,0,0,0.4) !important;
  text-align: center;
  line-height: 22px; 
}

.ant-upload-list-item{
    cursor: pointer;
}


.pnlWarning {
  .infoMsg {
    background: #F1EDDA;
    padding: 9px 12px;
    color: rgba(0, 0, 0, 0.88) ;
    font-size: 13px;
    display: flex;
    border-radius: 8px;
    align-items: center;

    .desc {
      padding-left: 8px;
    }
  }
}
</style>