<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import {onUnmounted} from "vue";

const props = defineProps({
  userId: String,
  orgCode:String,
  closeAll:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {};


//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

insThis.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.setColumnTemplate(insThis.contractNoFunction.code, insThis.contractNoFunction.cb);
  insThis.volist.setColFixed(["contractNo","custName"], "left");
}

const dataReady = (volist) =>{
  insThis.volist = volist;
  const data = insThis.volist.getData()
  data.map(item => {
    if (item.orgProjManagerId === props.userId){
      if (item.riskExposure > 300000
          && ["DIRECT_LEASE_MOV_DOM","DIRECT_LEASE_MOV_EXT","DIRECT_LEASE_IMMOV","FORMAL_BACK_LEASE_INVOICE","FORMAL_BACK_LEASE_NON_INVOICE"].includes(item.bizType)
          && ["Lease","Inception","Terminal","DebtFinish"].includes(item.contractStatus)){
        insThis.volist.setRowStyle(item.followId, {background: '#FFECE8'})
      }

      if (item.invoiceIsOverdue === 'Y'
          && (
              ( ["Lease","Inception","Terminal","DebtFinish"].includes(item.contractStatus) && ["DIRECT_LEASE_MOV_DOM","DIRECT_LEASE_MOV_EXT","DIRECT_LEASE_IMMOV"].includes(item.bizType) )
              ||
              (item.riskExposure > 300000 && ["FORMAL_BACK_LEASE_INVOICE"].includes(item.bizType))
          ) ){
        insThis.volist.setRowStyle(item.followId, {background: '#FFECE8'})
      }
    }
  })
}

const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });
      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}


const render = () => {
  return <DataTable
      dataFormId="follow-FollowMattersOverDueList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{userId: props.userId,orgCode:props.orgCode}}
      pageSize={20}
      enableTotal={true}
      autoScroll={true}
      closeSelection={true}
      majorKey={"followId"}
  />;
}

</script>
<style lang='less'>

</style>
