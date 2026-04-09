<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import {onUnmounted} from "vue";//引入
const props = defineProps({
  contractId: String,
  contractApplyId:String,
  invoiceDetailId: String,
  invoiceId:String,
  readOnly:Boolean,
  followId:String
})
const _this = getCurrentInstance().proxy;
let insThis = {};

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = (volist) => {
  insThis.volist = volist;
}

const addInvoiceRelaEquip = (cb) =>{
  let rows = insThis.volist.getSelectedRows();
  if (rows && rows.length > 0) {
    insThis.volist.invoke('addInvoiceRelaEquip', {
      dataList:rows,
      contractApplyId:props.contractApplyId,
      contractId:props.contractId,
      invoiceDetailId:props.invoiceDetailId,
      invoiceId:props.invoiceId,
      followId:props.followId}
    ).then((value) => {
      cb&&cb(true,value)
      _this.$Message.success('新增成功')
    }).catch(e => {
      cb&&cb(false,null)
      _this.$Message.error(e.message)
    });
  }else {
    cb&&cb(false,null)
    _this.$Message.error('请至少选择一条')
  }
}


const refresh = () =>{
  insThis.volist.refresh();
}

const render = () => {
  return <DataTable
      dataFormId="follow-ContractRelaContractEquipList"
      formReady={formReady}
      contextPath="after"
      pageSize={0}
      params={{
        contractApplyId: props.contractApplyId,
        invoiceDetailId: props.invoiceDetailId,
        contractId:props.contractId,
      }}
      selectionType={"multiple"}
  />;
}
defineExpose({
  addInvoiceRelaEquip,
  refresh
})
</script>
<style lang='less'>

</style>
