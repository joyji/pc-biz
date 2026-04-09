<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset} from "@amix/components";
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
import {onUnmounted} from "vue";// 引入

const props = defineProps(['suppAccessId','suppId','shared'])
const _this = getCurrentInstance().proxy;
const insThis = {};

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = (volist) => {
  insThis.volist = volist;
}

const dataReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.totalFooter(null,["contractAmt","prepayCreditAdvAmt","prepayCreditUsedAmt"])
  // insThis.volist.setColumnTemplate("projNo",(text, record, index) => {
  //   return (
  //       <a onClick={() => clickProjName(record)}>{text}</a>
  //   )
  // })
  insThis.volist.setColumnTemplate("contractNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          clickContractNo(record)
        }}>{text}</A>
    )
  })

  insThis.volist.setColumnTemplate("supplierName", (text, record, i) => {
    return (
        <div>
          <a onClick={() => openCustDetailPage(_this, record.supplierId)}>{text}</a>
        </div>
    )
  });
  // insThis.volist.setColumnTemplate("custName", (text, record, i) => {
  //   return (
  //       <div>
  //         <a onClick={() => openCustDetailPage(_this, record.custId)}>{text}</a>
  //       </div>
  //   )
  // });

}

// const clickProjName=(record)=>{
//   _this.$rest.post(`/credit/checkToDetailAuth/${record.projNo}`, {},undefined,'pre').then(res =>{
//     if(res && res.data) {
//       const workflowTask = {
//         // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
//         taskDefKey: "manageCreditFlowXXXX"
//       };
//       _this.$rest.get(`/credit/getProcId/${record.projNo}`, {}, undefined, 'pre').then(res => {
//         _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
//           projManageId: record.projManageId,
//           projNo:record.projNo,
//           procId: res,
//           workflowTask,
//           readOnly: true
//         })
//       });
//     }else{
//       _this.$Message.error('您尚未具备查看权限！')
//     }
//   }).catch(e=>{
//     _this.$Message.error(e.message)
//   })
// }

const clickContractNo = (record) => {
  _this.$rest.get(`/contractLedger/checkCanOpenContractDetail`, {contractId:record.contractId}, undefined, 'after').then(res => {
    if (res && res.data) {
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
    } else {
      _this.$Message.error('您尚未具备查看权限！')
    }
  })
}


const tableRefresh = () => {
  insThis.volist.refresh();
}

const render = () => {
  return (
    <Fieldset legend="验货前付款占用额度" tips={"验货前付款预占用额度=直租/形回未验收的合同状态为合同签约/合同起租/合同结束（呆账核销）/合同中途终止的未付款的验货前投放金额加总；验货前付款占用额度=直租/形回未完全验收合同的已投放金额；"}>
      <DataTable
          dataFormId="supplier-PrepayCreditUsedAmtList"
          params={{suppAccessId: props.suppAccessId,suppId: props.suppId,shared:props.shared}}
          formReady={formReady}
          contextPath={'cust'}
          disableAutoScroll={true}
          canSelect={true}
          dataReady={dataReady}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
