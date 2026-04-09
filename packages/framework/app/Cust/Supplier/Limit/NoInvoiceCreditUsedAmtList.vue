<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset, Message} from "@amix/components";
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
const props = defineProps(['suppAccessId','suppId','shared'])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;
}

const dataReady = (volist) => {
  _this.volist = volist;
  _this.volist.totalFooter(null,["contractAmt","noInvoiceCreditAdvAmt","noInvoiceCreditUsedAmt"])
  // _this.volist.setColumnTemplate("projNo",(text, record, index) => {
  //   return (
  //       <a onClick={() => clickProjName(record)}>{text}</a>
  //   )
  // })
  _this.volist.setColumnTemplate("contractNo", (text, record, index) => {
    return (
        <A onClick={()=>{
          clickContractNo(record)
        }}>{text}</A>
    )
  })

  _this.volist.setColumnTemplate("supplierName", (text, record, i) => {
    return (
        <div>
          <a onClick={() => openCustDetailPage(_this, record.supplierId)}>{text}</a>
        </div>
    )
  });
  // _this.volist.setColumnTemplate("custName", (text, record, i) => {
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
  _this.volist.refresh();
}

const render = () => {
  return (
    <Fieldset legend="无发票付款占用额度" tips={"无发票付款预占用额度=直租/形回未完全取得发票的合同状态为合同签约/合同起租/合同结束（呆账核销）/合同中途终止的未付款合同的取得发票前投放金额加总；无发票付款占用额度=直租/形回未完全取得发票合同的已投放金额；"}>
      <DataTable
          dataFormId="supplier-NoInvoiceCreditUsedAmtList"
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
