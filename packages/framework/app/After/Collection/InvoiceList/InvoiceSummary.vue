<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "collCompId", "collCompName"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("gkCompanyTabId", props.id);
  _this.voinfo.setValue("collCompId", props.collCompId);
  _this.voinfo.setValue("invoiceSubject", props.collCompName);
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
      <DetailInfo dataFormId="collection-InvoiceSummary" formReady={formReady} contextPath="after" />
    </div>
  );
};
defineExpose({ save });
</script>
