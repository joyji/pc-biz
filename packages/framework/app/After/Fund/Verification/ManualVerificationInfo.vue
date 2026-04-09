<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import ManualVerificationDetailTab from "./ManualVerificationDetailTab.vue";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  infoLoading: false,
});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
};

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;

  state.infoLoading = true;
};

/** 修改匹配金额 */
const changeMatchAmt = (type, changeAmt) => {
  const amount = _this.voinfo.getValue("amount") || 0;
  const useAmt = _this.voinfo.getValue("useAmt") || 0;

  if (type === 1) {
    // 匹配租金
    _this.voinfo.setValue("rentMatchAmt", changeAmt);
  } else if (type === 2) {
    // 匹配资金
    _this.voinfo.setValue("scheduleMatchAmt", changeAmt);
  } else if (type === 3) {
    // 匹配罚息
    _this.voinfo.setValue("penaltyMatchAmt", changeAmt);
  }
  const rentMatchAmt = _this.voinfo.getValue("rentMatchAmt") || 0;
  const scheduleMatchAmt = _this.voinfo.getValue("scheduleMatchAmt") || 0;
  const penaltyMatchAmt = _this.voinfo.getValue("penaltyMatchAmt") || 0;
  const matchAmt = rentMatchAmt + scheduleMatchAmt + penaltyMatchAmt;
  _this.voinfo.setValue("matchAmt", matchAmt);

  const canUseAmt = parseFloat(amount - useAmt - matchAmt).toFixed(2);
  _this.voinfo.setValue("canUseAmt", canUseAmt);
};

const getCanUseAmt = () => {
  return _this.voinfo.getValue("canUseAmt");
};

const getMatchAmt = () => {
  return _this.voinfo.getValue("matchAmt");
};

const getRentMatchAmt = () => {
  return _this.voinfo.getValue("rentMatchAmt");
};

const getScheduleMatchAmt = () => {
  return _this.voinfo.getValue("scheduleMatchAmt");
};

const getPenaltyMatchAmt = () => {
  return _this.voinfo.getValue("penaltyMatchAmt");
};

const refreshInfo = () => {
  state.infoLoading = false;
  _this.voinfo.refresh().then(() => {
    state.infoLoading = true;
  });
};

const render = () => {
  return (
    <div>
      <Fieldset legend={"网银基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-FundStatementInfoForVerification"
          params={{
            statementId: props.param.statementId,
          }}
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
        />
      </Fieldset>
      {state.infoLoading && (
        <ManualVerificationDetailTab
          changeMatchAmt={changeMatchAmt}
          getCanUseAmt={getCanUseAmt}
          getMatchAmt={getMatchAmt}
          getRentMatchAmt={getRentMatchAmt}
          getScheduleMatchAmt={getScheduleMatchAmt}
          getPenaltyMatchAmt={getPenaltyMatchAmt}
          refreshInfo={refreshInfo}
          statementId={props.param.statementId}
        />
      )}
    </div>
  );
};
</script>
