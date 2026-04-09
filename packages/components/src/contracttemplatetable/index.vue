<template>
<div class="generate_contract" v-if="showTable">
    <div class="contract_content">
        <div class="item-box th">
            <div class="col1">模版大类</div>
            <div class="next">
                <ul>
                    <li>
                        <div class="col2">模版小类</div>
                        <div class="col3">
                            <div class="headerTop">
                                <div class="t">模版名称</div>
                                <a class="stretchBtn"></a>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
        <div class="ajax-box">
            <div class="item-box" v-for="w in state.dataList">
                <div class="col1">{{w.templateShowClassify }}</div>
                <div class="next">
                    <ul>
                        <li v-for="wChild in w.contractWordDetail">                            
                             <div class="col2">{{ wChild.templateShowClassifyDetail }}</div>
                             <div class="col3">
                                <a-checkbox-group v-model:value="wChild.selecteds" :disabled="props.readOnly" @change="changeGroup($event,wChild)">
                                    <template #default>                                    
                                        <a-checkbox class="custCheckBox"
                                            v-for="option in getOptionsWithDisabled(wChild)" 
                                            :label="option.label"
                                            :key="option.value" 
                                            :value="option.value"
                                            :disabled="option.disabled"
                                            @change="checkWordModel($event)"
                                            :id="option.value"
                                        >                                        
                                            <a-tooltip :title="option.tip" v-if="option.tip">
                                                <span class="checkBoxTxt">{{ option.label }}</span>
                                            </a-tooltip>
                                            <span class="checkBoxTxt" v-else>{{ option.label }}</span>
                                        </a-checkbox>                                   
                                    </template>
                                </a-checkbox-group>
                             </div>                        
                        </li>
                        
                    </ul>
                
                </div>
            </div>
        
        </div>
    </div>
</div>
</template>
<script setup>

import { nextTick } from 'vue';
const COMPONENT_NAME = 'ROContractTemplateTable'

defineOptions({
    name: COMPONENT_NAME
})


const props=defineProps({
    readOnly:{
        type:Boolean,
        default:false
    },
    //配置项集合
    dataList:{
        type:Array,
        required:true
    }
}); 
const state = reactive({...props,
    currentTemplateId:null,
})
const originDataList=ref(null);
originDataList.value=props.dataList;
const showTable=ref(true);


const getOptionsWithDisabled=(wChild)=>{
    return wChild.templateDetail.map(item=>{
        let isChecked=wChild.selecteds.contains(item.templateId);//是否选中
        let disabled= (isChecked && item.isEdit === 'N');//选中，且不可编辑时，设置为禁用状态
        let it={label:item.templateName,value:item.templateId,disabled,tip:item.templateTip}
        return it;
    });
}

const getAllContractList=()=>{
     return state.dataList;
}

const refreshContract=(originDataList)=>{
   showTable.value=false;
   nextTick(()=>{
    state.dataList= originDataList; 
    nextTick(()=>{
        showTable.value=true;
    })
   })
   return state.dataList;
   
}

/**
 * 模板单击事件
 * @param e 事件
 */
const checkWordModel=(e)=>{     
    state.currentTemplateId= e.target.value;   
}

 //互斥处理
const exclusionDealMethod = (e,wChild) => {
    debugger
    let currentSelecteds=e;
    //排除点击项后的templateId 所有互斥项的数组
    let excludeIds=wChild.templateDetail.filter(it=>it.templateId==state.currentTemplateId)[0].checkExclusionTemplateIdList.filter(it=>it!=state.currentTemplateId);
    // //排除点击项的所有选中项templateId 数组
    // currentSelecteds=currentSelecteds.filter(it=>it!=state.currentTemplateId);

    // //当前选中项里面不包含当前项，表示是取消操作，不需要处理互斥了。
    // if(!e.contains(state.currentTemplateId)) return;

    // //点击勾选的情况，处理互斥
    // let selectedsResult=[state.currentTemplateId];//保存最终选中的项state.currentTemplateId

    // //遍历选中项，排除与自己互斥的templateId，结果保存在selectedsResult
    // currentSelecteds.forEach(it=>{
    //     //选中项，存在于互斥项目中，则把这条从选中项目中移除掉。否则保留在选中项中
    //     if(!excludeIds.contains(it)){
    //         selectedsResult.push(it);
    //     }
    // })

    // wChild.selecteds=selectedsResult;
    excludeIds.map(excludeId=>{
       state.dataList.forEach(i=>{
        if(i.contractWordDetail&&i.contractWordDetail.length>0){
            i.contractWordDetail.map(contractDetail=>{
                if(contractDetail.templateDetail&&contractDetail.templateDetail.length>0){
                    if(contractDetail.templateDetail.find(item=>item.templateId===excludeId)){
                                 let selectedsResult = []     
                            //遍历选中项，排除与自己互斥的templateId，结果保存在selectedsResult
                            contractDetail.selecteds.forEach(it=>{
                                //选中项，存在于互斥项目中，则把这条从选中项目中移除掉。否则保留在选中项中
                                if(!excludeIds.contains(it)){
                                    selectedsResult.push(it);
                                }
                            })
                        contractDetail.selecteds=selectedsResult;
                    }

                }
            })
        }
    })
    })
}

// 组间互斥处理
const groupExclusionDealMethod = (e,wChild) => {
  debugger;

  let item1 = {// 处理【保证】模板小类下【连带责任保证函（法人）】【保证合同（法人）】 相互互斥
      group1:['T202411290026'],
      group2:['T202411290063']
  }
  let item2 = {// 处理【保证】模板小类下【保证合同（自然人）】与【连带责任保证函（自然人）】相互互斥
      group1:['T202411290027'],
      group2:['T202410120001']
  }
  let item3 = {// 处理【购买合同】模板小类下【朗视合同】与【其他合同】之间互斥
      group1:['T202411290059', 'T202411290057'],
      group2:['T202411290060', 'T202411290058', 'T202411290056', 'T202411290017', 'T202411290016', 'T202411290014',  'T202411290013', 'T202411290012', 'T202411290011', 'T202411290008', 'T202411290005', 'T202411190002','T202507150004']
  }

  let item4 = {//委托进口协议（外贸直租）互斥补充
    group1:['T202507150004'],
    group2:['T202411290016','T202411290011','T202411290012','T202411290056','T202411290008']
  }

  let item5 = {// 回购担保确认函（总签时逐单确认）
    group1:['T202411290019'],
    group2:['T202509040003','T202509040001']
  }

  let item6 = {//谛宝诚回购担保确认函
    group1:['T202509040003'],
    group2:['T202411290019','T202509040001']
  }

  let item7 = {//威图回购担保确认函
    group1:['T202509040001'],
    group2:['T202509040003','T202411290019']
  }

    let excludeIds=new Array();

    let allItems = [item1, item2, item3, item4, item5, item6, item7];
    allItems.forEach(e => {
        if (e.group1.contains(state.currentTemplateId)) {
            e.group2.forEach(e2 => {
                excludeIds.push(e2);
            })
        } else if (e.group2.contains(state.currentTemplateId)) {
            e.group1.forEach(e2 => {
                excludeIds.push(e2);
            })
        }
    })

    // wChild.selecteds=selectedsResult;
    excludeIds.map(excludeId=>{
       state.dataList.forEach(i=>{
        if(i.contractWordDetail&&i.contractWordDetail.length>0){
            i.contractWordDetail.map(contractDetail=>{
                if(contractDetail.templateDetail&&contractDetail.templateDetail.length>0){
                    if(contractDetail.templateDetail.find(item=>item.templateId===excludeId)){
                                 let selectedsResult = []     
                            //遍历选中项，排除与自己互斥的templateId，结果保存在selectedsResult
                            contractDetail.selecteds.forEach(it=>{
                                //选中项，存在于互斥项目中，则把这条从选中项目中移除掉。否则保留在选中项中
                                if(!excludeIds.contains(it)){
                                    selectedsResult.push(it);
                                }
                            })
                        contractDetail.selecteds=selectedsResult;
                    }

                }
            })
        }
    })
    })
}


//联动处理
const linkageDealMethod = (e,wChild) => {  
    debugger;
     //选中项里面包含当前操作项，表示是选中操作，否则是取消操作
    let flag=e.contains(state.currentTemplateId)?true:false;
       
    //排除点击项后,保存 与点击项联动的 templateId 数组
    let linkageIds=wChild.templateDetail.filter(it=>it.templateId==state.currentTemplateId)[0].checkLinkageTemplateIdList.filter(it=>it!=state.currentTemplateId);
     

    //没有关联项，直接终止。
    if(linkageIds.length==0) return;
    linkageIds.map(linkageId=>{
       state.dataList.forEach(i=>{
        if(i.contractWordDetail&&i.contractWordDetail.length>0){
            i.contractWordDetail.map(contractDetail=>{
                if(contractDetail.templateDetail&&contractDetail.templateDetail.length>0){
                    if(contractDetail.templateDetail.find(item=>item.templateId===linkageId)){
                        let selectedsResult= [];
                        //选中操作（加入与之关联的项：linkageIds）
                        if(flag){
                            //把已选中项 和 关联项 去重存放到 selectedsResult
                            selectedsResult=[...new Set([...contractDetail.selecteds,...linkageIds])];
                        }else{
                            //取消选中（去除与之关联的项目）
                            contractDetail.selecteds.forEach(it=>{
                                if(!linkageIds.contains(it)){
                                    selectedsResult.push(it);//选中结果集中，只保留非关联项目
                                }
                            })
                        }
                        contractDetail.selecteds=selectedsResult;
                    }

                }
            })
        }
    })
    })
    

}


const changeGroup = (e,wChild) => {
    debugger;
    //如果没有选中项目，不需要处理后续互斥/联动逻辑。
    if(!e || e.length==0){
 //       state.currentTemplateId='';
        //联动处理
        linkageDealMethod(e,wChild);
        return;
    }   

    //联动处理
    linkageDealMethod(e,wChild);
    //互斥处理
    exclusionDealMethod(e,wChild);
    //组间互斥处理
    groupExclusionDealMethod(e,wChild);
}



defineExpose({
    getAllContractList,
    refreshContract,
    state
})

</script>
<style lang="less" scoped>
     
    ul{margin:0; padding:0; list-style: none;}

    // 合同模板样式
    .generate_contract
    {
        .contract_content
        {
            border:solid #F0F0F0 ; border-width:1px 1px 0 0; margin-bottom:10px;border-radius:4px;
            .item-box{
                display:flex;
            
                .next{flex:1;}
                .col1{width:200px; border:solid #F0F0F0 ; border-width:0 0 1px 1px; padding:6px 0 6px 9px; display:flex; align-items: center;}
                .col2{width:120px; border:solid #F0F0F0 ; border-width:0 1px 1px 1px; padding:6px 0 6px 9px; display:flex; align-items: center;}
                .col3{flex:1; padding:6px 0 6px 9px; border:solid #F0F0F0 ; border-width:0 0 1px; display:flex; align-items: center; flex-wrap: wrap;
                 
                    .label{line-height:14px;}
                    .headerTop{display:flex; justify-content: space-between; align-items: center; width:100%;}
                    // .stretchBtn{width: 0px; height: 0px; border: 8px solid transparent; border-top-color: #227cc8; cursor: pointer; margin-right:10px; position:relative; top:4px;}
                    // .stretchBtn.closed{border-bottom-color: #227cc8; border-top-color:transparent; top:-4px;}

                    .custCheckBox{
                        display: flex !important;
                        align-items: center;
                        width: 320px;
                    }

                    .checkBoxTxt{
                        white-space: normal;
                        overflow-wrap: break-word;
                    }
                }

                li{display:flex;}
                .hidden{display:none !important;}
            }
            .item-box.th{background: #FAFAFA; box-shadow: inset 0 -1px 0 0 #F0F0F0; border-radius: 0 6px 0 0;font-weight: bold;}
        }
    }

    .generate_contract .contract_content .item-box.show,
    .generate_contract .contract_content .item-box li.show,
    .generate_contract .contract_content .show{display:flex !important;}

    .generate_contract .contract_content .ajax-box.show{display:block !important;}

</style>