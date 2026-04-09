<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { DataTable, DetailInfo, Fieldset } from "@amix/components";
import {onUnmounted, reactive} from "vue";
import LeaseList from './Credit/LeaseList.vue'
import ReceiptPaymentInfo from "./Credit/CommericalConditionInfoPages/ReceiptPaymentInfo.vue";
import FundRentPlan from "./Credit/CommericalConditionInfoPages/FundRentPlan.vue";
import GuarenteeInformationInfo from "./Credit/GuarenteeInformationInfo.vue";
let _this  = getCurrentInstance().proxy;
let leaseList = ref('')
let receiptPaymentInfo = ref('')
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent: Function,
});
const state = reactive({
  extParams: {
    contractApplyId: props?.param?.contractApplyId,
    projManageId: props?.param?.projManageId,
  },
});
onMounted(() => { });

onUnmounted(()=> {
  Object.keys(state).map(key => {
    state[key] = null
  })
  leaseList.value = null
  receiptPaymentInfo.value = null
})

const render = () => {
  const fieldsets = [
    { legend: "合同信息",
      component:()=>{
        return (<DetailInfo
              dataFormId={'contractissue-ContractElements'}
              params={{
                contractApplyId: props?.param?.contractApplyId,
                projManageId: props?.param?.projManageId,
                groupCode: 'COMMON'
              }}
              labelWidth={"180px"}
              contextPath={'mid'}
              reading={true}
            />)
      }


    },
    {
      legend: "担保信息",
      component: () => {
        return (
          <GuarenteeInformationInfo
            param={{
              ...state.extParams,
              readonly: true
            }}
            reading={true} />
        )
      },
    },
    {
      legend: "租金支付表",
      component: () => {
        return (
          <FundRentPlan
            reading={true}
            param={{
              ...props.param
            }}

          />
        )
      },
    },
    {
      legend: "租赁物信息",
      component: () => {
        return (
          <LeaseList
            ref={leaseList}
            reading={true}
            leaseListReady={() => { }}
            param={{
              ...props.param,
              ...state.extParams,
            }}
            showCanModifyLease={false}
            enableHightLight={false}
            showOptions={false}

          />
        )
      },
    },
    {
      legend: "款项收付信息",
      component: () => {
        return (
          <ReceiptPaymentInfo
          ref={receiptPaymentInfo}
          reading={true}
          getSubRegionComponent={props.getSubRegionComponent}
          param={{
              ...props.param,
              ...state.extParams,
          }}

        />
        )
      },
    },
  ];
  return (
    <div>
      {fieldsets.map((item) => {
        let innerNode
        if (item.dataFormId) {
          if (item.type === 'DataTable') {
            innerNode = <DataTable
              dataFormId={item.dataFormId}
              contextPath="mid"
              params={{
                contractApplyId: props?.param?.contractApplyId,
                projManageId: props?.param?.projManageId,
                ...(item.extParams || {})
              }}
              reading={true}
              noCard
            />
          } else {
            innerNode = <DetailInfo
              dataFormId={item.dataFormId}
              params={{
                contractApplyId: props?.param?.contractApplyId,
                projManageId: props?.param?.projManageId,
                ...(item.extParams || {})
              }}
              labelWidth={"180px"}

              reading={true}
            />
          }
        }
        if (item.component) {
          innerNode = item.component()
        }
        return (
          <Fieldset legend={item.legend} showArrow={true} >
            {innerNode}
          </Fieldset>
        );
      })}
    </div>
  );
};
</script>
<style lang="less"></style>
