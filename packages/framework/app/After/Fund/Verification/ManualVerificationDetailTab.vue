<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { cache } from "@amix/tools";
import ManualVerificationRentDetailInfo from "./ManualVerificationRentDetailInfo.vue";
import ManualVerificationScheduleDetailInfo from "./ManualVerificationScheduleDetailInfo.vue";
import ManualVerificationPenaltyDetailInfo from "./ManualVerificationPenaltyDetailInfo.vue";


const props = defineProps(["changeMatchAmt", "getCanUseAmt", "getMatchAmt", "getRentMatchAmt", "getScheduleMatchAmt", "getPenaltyMatchAmt", "refreshInfo", "statementId"]);

const _this = getCurrentInstance().proxy;

let tabsOptions = [
  {
    tab: "核销租金",
    key: 1,
    permissionCode: "D13",
    content: (
      <ManualVerificationRentDetailInfo
        changeMatchAmt={props.changeMatchAmt}
        getCanUseAmt={props.getCanUseAmt}
        getMatchAmt={props.getMatchAmt}
        getScheduleMatchAmt={props.getScheduleMatchAmt}
        getPenaltyMatchAmt={props.getPenaltyMatchAmt}
        refreshInfo={props.refreshInfo}
        statementId={props.statementId}
      />
    ),
  },
  {
    tab: "核销资金",
    key: 2,
    permissionCode: "D14",
    content: (
      <ManualVerificationScheduleDetailInfo
        changeMatchAmt={props.changeMatchAmt}
        getCanUseAmt={props.getCanUseAmt}
        getMatchAmt={props.getMatchAmt}
        getRentMatchAmt={props.getRentMatchAmt}
        getPenaltyMatchAmt={props.getPenaltyMatchAmt}
        refreshInfo={props.refreshInfo}
        statementId={props.statementId}
      />
    ),
  },
  {
    tab: "罚息回笼",
    key: 3,
    permissionCode: "D15",
    content: (
      <ManualVerificationPenaltyDetailInfo
        changeMatchAmt={props.changeMatchAmt}
        getCanUseAmt={props.getCanUseAmt}
        getMatchAmt={props.getMatchAmt}
        getRentMatchAmt={props.getRentMatchAmt}
        getScheduleMatchAmt={props.getScheduleMatchAmt}
        refreshInfo={props.refreshInfo}
        statementId={props.statementId}
      />
    ),
  }]

const state = reactive({
  tabsOptions: tabsOptions
});
const render = () => {
  const { tabsOptions } = state;
  if (!tabsOptions) return <div />;
  return <Tabs options={tabsOptions} forceRender={true}></Tabs>;
};
</script>
