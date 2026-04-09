<template>
    <div class="contractLayout">
      <div class="step"  v-show="state.showSTitle">
        <div class="sTitle">
            <span class="txt">第一步：选择合同</span>
            <Button type="primary" class="btn" @click="state.refreshTemplateEvent()" v-if="state.withRefreshBtn" :disabled="props.readOnly">刷新</Button>
        </div>
      
        <div class="content">
            <!-- templatetable：合同模板插槽 -->
            <slot name="templatetable"></slot>
            <!-- uploader：上传文件插槽 -->
            <slot name="uploader"></slot>
        </div>
      </div>
      <div class="step" v-show="state.showSTitle">
        <div class="sTitle" style="margin-bottom: 20px;">
            <span class="txt">第二步：生成合同</span>
            <Button type="primary" class="btn" @click="state.generateContractEvent()" v-if="state.withGenerateBtn" :disabled="props.readOnly">合同生成</Button>
        </div>
        
      </div>
      <div class="step">
        <div class="sTitle" v-show="state.showSTitle">
            <span class="txt" >第三步：确认合同信息</span>
       </div>
        <div class="content" > 
        <!-- contactlist：合同列表插槽 -->
          <slot name="contactlist"></slot>
        </div>
      </div>
      <div class="step" v-show="props.withSealList">
        <div class="sTitle"><span class="txt">确认用印清单</span></div>
        <div class="content" > 
            <slot name="seallist"></slot>
        </div>
      </div>
    </div>
</template>
<script setup>
//电签-分步骤引导布局组件

const COMPONENT_NAME = 'RoContractLayout'

defineOptions({
    name: COMPONENT_NAME
})

const props=defineProps({
    //只读
    readOnly:{
        type: Boolean,
        default: false,
    },
    //只读
    templatetableReadOnly:{
        type: Boolean,
        default: false,
    },
    //生成合同事件
    generateContractEvent:{
        type:Function
    },
    //刷新合同模板
    refreshTemplateEvent:{
        type:Function
    },
    //是否有 确认用印清单
    withSealList:{
        type:Boolean,
        default:false,
    },
    withRefreshBtn:{
        type:Boolean,
        default:false,
    },
    withGenerateBtn:{
        type:Boolean,
        default:true,
    },
    showSTitle:{
    type:Boolean,
    default:true,
  }
})
const contractTemplateRef=ref(null)
const state = reactive({
    ...props,
    dateList:[],//合同模板数据
    showSTitle: props.showSTitle
})

onMounted(() => {
    //初始化合同模板
    if(state.getContractList) state.getContractList();
})

</script>

<style lang='less'>
  .contractLayout {
    margin: 14px 0 4px;
    .content {
      padding-top: 10px;
      border-top: 1px solid #E5E6EB;
    }
    .sTitle {
      font-weight: bold;
      display: flex;
      align-items: center;
      padding: 10px 0 !important;      
      &:before {
        content: '';
        width: 4px;
        height: 24px;
        display: block;
        background-color: #0E42D2;
        margin-right: 8px;
      }

      .txt{ margin-right: 12px;color: rgba(0,0,0,0.90);font-weight: bold;}
      .btn{text-align: center;}
    }
    template{
      display: block;
    }
  }
</style>
