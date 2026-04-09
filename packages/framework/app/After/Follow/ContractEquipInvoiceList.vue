<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';

const props = defineProps({
  contractId: String,
  contractApplyId: String
})
const _this = getCurrentInstance().proxy;
let isMini=document.body.offsetWidth<=1440 ?true:false;
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate('checkResult',(text)=>{
    if(text==='发票数量超额'){
      return <span style={{color:'#F53F3F'}}>{text}</span>
    }else{
      return <span>{text}</span>
    }
  })
  _this.volist.setColumnWidth(['invoiceNo'],'160px');
}

const tableRefresh = () =>{
  _this.volist.refresh()
}
//高度适应大小屏幕
const render = () => { 
  //大屏最多展示6行，超过6行，在区域内滚动。小屏幕最多展示3行。
  let scrollY=isMini?133:232; 
  return <div class="pnl-follow-ContractEquipInvoiceList" style={{maxHeight:scrollY+'px',overflowY:'scroll'}}><DataTable
      dataFormId="follow-ContractEquipInvoiceList"
      formReady={formReady}
      contextPath="after"
      pageSize={0}
      disableAutoScroll={true} 
      enableTotal
      params={{
        contractId: props.contractId,
        contractApplyId: props.contractApplyId
      }}    
  /></div>;
}
defineExpose({
  // 暴露方法供父组件调用
  tableRefresh,
});
</script>
<style lang='less'>
.pnl-follow-ContractEquipInvoiceList{
  .ant-table-body{
  max-height: initial !important;
  min-height: initial !important 
  }
}
</style>
