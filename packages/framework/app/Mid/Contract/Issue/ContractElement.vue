<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { DetailInfo, Fieldset } from "@amix/components";
import { reactive } from "vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
});
const state = reactive({});
onMounted(() => {});

const fieldsets = [
  {
    legend: "出租人信息",
    dataFormId: "contractissue-ContractElementLessor",
  },
  {
    legend: "承租人信息",
    dataFormId: "contractissue-ContractElementLessee",
  },
  {
    legend: "供应商信息",
    dataFormId: "contractissue-ContractElementVendor",
  },
  {
    legend: "担保信息",
    dataFormId: "contractissue-ContractElementGuarantee",
  },
  {
    legend: "交易要素",
    dataFormId: "contractissue-ContractElementTransEl",
  },
  {
    legend: "租金支付表",
    dataFormId: "contractissue-ContractElementRentPayment",
  },
  {
    legend: "租赁物信息",
    dataFormId: "contractissue-ContractElementLeased",
  },
  {
    legend: "款项收付信息",
    dataFormId: "contractissue-ContractElementPayment",
  },
];
const render = () => {
  return (
    <div>
      {fieldsets.map((item) => {
        return (
          <Fieldset legend={item.legend} showArrow={true} >
            {item.dataFormId ? (
        
              <DetailInfo dataFormId={item.dataFormId} reading={true} labelWidth={"180px"} contextPath="mid"></DetailInfo>
            ) : (
              <></>
            )}
          </Fieldset>
        );
      })}
    </div>
  );
};
</script>
<style lang="less"></style>
