<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const _this = getCurrentInstance().proxy;

const state = reactive({
  overdueDays: 0,
});
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('overdueDays', overdueDaysOnChange);
};

const overdueDaysOnChange = (value) => {
  state.overdueDays = value;
}

const save = () => {
  if (state.overdueDays > 2000) {
    _this.$Message.error("逾期天数最大值2000！");
  } else {
    return new Promise((resolve, reject) => {
      _this.voinfo
        .saveData()
        .then((res) => {
          resolve && resolve(res);
        })
        .catch((e) => {
          reject && reject(e);
        });
    });
  }
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="rentremind-RentRemindMsgFbConfigInfoSummary" formReady={formReady} contextPath="after" />
    </div>
  );
};
defineExpose({ save });
</script>
