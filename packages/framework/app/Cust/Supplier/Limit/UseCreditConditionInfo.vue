<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
import {Fieldset} from "@amix/components";
import LimitDetailInfo from './LimitDetailInfo.vue'


const props = defineProps({
  readOnly: String,
  suppAccessId: String,
  suppName: String
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.addButton([{
    name: '查看额度明细',
    type: 'primary',
    onClick: viewLimitDetail
  }]);
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemTips('prepayCreditTotalAmt', '验货前付款授信额度=该笔准入验货前付款授信额度')
  _this.voinfo.setItemTips('prepayCreditUsedAmt', '验货前付款占用额度=该准入项下所有供应商名下直租/形回未验收合同的已投放金额加总')
  _this.voinfo.setItemTips('prepayCreditResidueAmt', '验货前付款剩余额度=验货前付款授信额度-验货前付款占用额度')
  _this.voinfo.setItemTips('prepayCreditProAmt', '验货前付款拟占用额度=该笔准入中所有供应商名下直租/形回未验收项目中阶段为（项目审批通过后至合同签约审批通过前）的投放前金额加总')
  _this.voinfo.setItemTips('prepayCreditAdvAmt', '验货前付款预占用额度=该笔准入中所有供应商名下为直租/形回未验收的合同状态为合同签约/合同起租/合同结束（呆账核销）/合同中途终止的未付款的验货前投放金额加总')
  _this.voinfo.setItemTips('noInvoiceCreditTotalAmt', '无发票付款授信额度=该笔准入无发票付款授信额度')
  _this.voinfo.setItemTips('noInvoiceCreditUsedAmt', '无发票付款占用额度=该笔准入中所有供应商名下直租/形回合同未完全取得发票的已投放金额')
  _this.voinfo.setItemTips('noInvoiceCreditResidueAmt', '无发票付款剩余额度=无发票付款授信额度 – 无发票付款占用额度')
  _this.voinfo.setItemTips('noInvoiceCreditProAmt', '无发票付款授信拟占用额度=该笔准入中所有供应商直租/形回未完全取得发票项目中阶段为项目审批通过后至合同签约审批通过前的投放前金额加总')
  _this.voinfo.setItemTips('noInvoiceCreditAdvAmt', '无发票付款占用额度=该笔准入中所有供应商名下直租/形回未完全取得发票的合同状态为合同签约/合同起租/合同结束（呆账核销）/合同中途终止的未付款的取得发票前投放金额加总')
}

const saveInfo = () => {
  return _this.voinfo.saveData()
}

const saveWithoutValidate = () => {
  return _this.voinfo.saveWithoutValidate()
}

const viewLimitDetail = () => {
 /* _this.$openModal(<LimitDetailInfo suppAccessId={props.suppAccessId}/>, {
    defaultButton: true,
    title: '额度明细',
    onOk: (modal, component, btn) => {
      modal.close();
    }
  })*/
  _this.$flexTabs.open(props.suppName+'-额度明细','Cust/Supplier/Limit/LimitDetailInfo.vue',{
    suppAccessId: props.suppAccessId,
    readOnly : true
  })
}



const render = () => {
  return (
      <Fieldset legend="用信情况" class="info-supplier-UseCreditConditionInfo">
        <DetailInfo
            dataFormId="supplier-UseCreditConditionInfo"
            params={{suppAccessId: props.suppAccessId}}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'cust'}
            saveMessageEnable={false}
            labelWidth={'200px'}
            reading={_this.roReadOnly}

        />
      </Fieldset>
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate
})
</script>
<style lang="less">
 .info-supplier-UseCreditConditionInfo{
  .ant-col-16{
     .ro-item-container{
       width: calc(50% - 6px) !important;
     }
  }
}
</style>
