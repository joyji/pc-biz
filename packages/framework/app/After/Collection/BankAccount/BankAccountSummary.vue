<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["collCompId", "gkCompanyTabId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("gkCompanyTabId", props.gkCompanyTabId);
  _this.voinfo.setValue("collCompId", props.collCompId);
};

const save = () => {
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
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-BankAccountSummary" formReady={formReady} contextPath="after" />
    </div>
  );
};
defineExpose({ save });
</script>
