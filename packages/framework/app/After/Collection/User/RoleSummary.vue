<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps([]);
const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("interFlag", "N");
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
      <DetailInfo dataFormId="collection-CollectionRoleSummary" formReady={formReady} contextPath="after" />
    </div>
  );
};
defineExpose({ save });
</script>
