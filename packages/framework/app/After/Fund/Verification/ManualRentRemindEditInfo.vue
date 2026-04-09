<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { Number } from 'core-js';

const props = defineProps(["id", "canUseAmt"]);

const _this = getCurrentInstance().proxy;

const state = reactive({});
const formReady = (voinfo) => {
  _this.voinfo = voinfo;

  _this.voinfo.setItemOnChange("matchCapital", matchCapitalChange);
  _this.voinfo.setItemOnChange("matchInterest", matchInterestChange);
};

const matchCapitalChange = (value) => {
  calAmt(value, _this.voinfo.getValue("matchInterest"));
};

const matchInterestChange = (value) => {
  calAmt(_this.voinfo.getValue("matchCapital"), value);
};

const calAmt = (matchCapital, matchInterest) => {
  const matchAmt = matchCapital + matchInterest;
  _this.voinfo.setValue("matchAmt", matchAmt);
};

const saveData = () => {
  const scheduleBalance = Number(_this.voinfo.getValue("scheduleBalance").toFixed(2));
  const matchAmt = Number(_this.voinfo.getValue("matchAmt").toFixed(2));
  if (matchAmt <= 0) {
    return new Promise((resolve, reject) => {
      reject("本次匹配租金不可小于等于0！");
    });
  }
  if (scheduleBalance < matchAmt) {
    return new Promise((resolve, reject) => {
      reject("租金余额不可小于本次匹配租金！");
    });
  }
  const capitalBalance = Number(_this.voinfo.getValue("capitalBalance").toFixed(2));
  const matchCapital = Number(_this.voinfo.getValue("matchCapital").toFixed(2));
  if (matchCapital < 0) {
    return new Promise((resolve, reject) => {
      reject("本次匹配本金不可小于0！");
    });
  }
  if (capitalBalance < matchCapital) {
    return new Promise((resolve, reject) => {
      reject("本金余额不可小于本次匹配本金！");
    });
  }
  const interestBalance = Number(_this.voinfo.getValue("interestBalance").toFixed(2));
  const matchInterest = Number(_this.voinfo.getValue("matchInterest").toFixed(2));
  if (matchInterest < 0) {
    return new Promise((resolve, reject) => {
      reject("本次匹配利息不可小于0！");
    });
  }
  if (interestBalance < matchInterest) {
    return new Promise((resolve, reject) => {
      reject("利息余额不可小于本次匹配利息！");
    });
  }

  if (props.canUseAmt < matchAmt) {
    return new Promise((resolve, reject) => {
      reject("本次匹配本金利息之和不可大于网银剩余可核销金额！");
    });
  }

  const data = _this.voinfo.getData();
  return _this.$rest.post(`/fund/manualRentRemind/modify`, data, null, 'after');
};

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="fund-ManualRentRemindMacthInfo"
        params={{
          id: props.id,
        }}
        formReady={formReady}
        contextPath="after"
      />
    </div>
  );
};

defineExpose({
  saveData,
});
</script>
