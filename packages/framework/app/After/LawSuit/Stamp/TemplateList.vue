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
        <div class="item-box" v-for="(w,index) in state.dataList" :key={index}>
          <div class="col1">{{w.templateShowClassify }}</div>
          <div class="next">
            <ul>
              <li v-for="(wChild, index) in w.contractWordDetail" :key={index}>
                <div class="col2">{{ wChild.templateShowClassifyDetail }}</div>
                <div class="col3">
                  <a-checkbox-group v-model:value="wChild.selecteds">
                    <template  #default>
                      <a-checkbox
                          v-for="option in getOptionsWithDisabled(wChild)"
                          :label="option.label"
                          :key="option.value"
                          :value="option.value"
                          :disabled="option.disabled"
                      ><a-tooltip :title="option.tip" v-if="option.tip">
                        {{ option.label }}</a-tooltip>
                        <span v-else>{{ option.label }}</span>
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
  // 配置项集合
  dataList:{
    type:Array,
    required:true
  }
});
const state = reactive({...props})
const originDataList=ref(null);
originDataList.value=props.dataList;
const showTable=ref(true);


const getOptionsWithDisabled=(wChild)=>{
  return wChild.templateDetail.map(item=>{
    const isChecked=wChild.selecteds.contains(item.templateId);// 是否选中
    const disabled= (isChecked && item.isEdit === 'N');// 选中，且不可编辑时，设置为禁用状态
    const it={label:item.templateName,value:item.templateId,disabled,tip:item.templateTip}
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
      .col1{width:80px; border:solid #F0F0F0 ; border-width:0 0 1px 1px; padding:6px 0 6px 9px; display:flex; align-items: center;}
      .col2{width:120px; border:solid #F0F0F0 ; border-width:0 1px 1px 1px; padding:6px 0 6px 9px; display:flex; align-items: center;}
      .col3{flex:1; padding:6px 0 6px 9px; border:solid #F0F0F0 ; border-width:0 0 1px; display:flex; align-items: center; flex-wrap: wrap;

        .label{line-height:14px;}
        .headerTop{display:flex; justify-content: space-between; align-items: center; width:100%;}
        // .stretchBtn{width: 0px; height: 0px; border: 8px solid transparent; border-top-color: #227cc8; cursor: pointer; margin-right:10px; position:relative; top:4px;}
        // .stretchBtn.closed{border-bottom-color: #227cc8; border-top-color:transparent; top:-4px;}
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

:deep(.ant-checkbox-wrapper){
  width: 300px;
  text-overflow: -o-ellipsis-lastline;
  overflow: hidden;    //溢出内容隐藏
  text-overflow: ellipsis;  //文本溢出部分用省略号表示
  display: -webkit-box;   //特别显示模式
  -webkit-line-clamp: 1;   //行数
  line-clamp: 1;
  -webkit-box-orient: vertical; //盒子中内容竖直排列
}
</style>