<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";

let _this  = getCurrentInstance().proxy;
const props = defineProps(['equipId']);
const state = reactive({});

onMounted(() => {});
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  voInfo.setValue("equipId", props.equipId);
};
const saveData = (cb) => {
  const priceLowerLimit = _this.voInfo.getValue("priceLowerLimit");
  const priceUpperLimit = _this.voInfo.getValue("priceUpperLimit");
  if (priceLowerLimit > priceUpperLimit) {
    _this.$Message.error("价格下限不能高于价格上限，请调整！");
    return;
  }
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  },{
      operationType: 'Price'
  });
};
const render = () => {
  return (
    <DetailInfo
      dataFormId="equip-PriceAdjust"
      formReady={formReady}
      params={{ equipId: props.equipId }}
      contextPath={'Prod'}
    />
  );
};
defineExpose({ saveData });
</script>

<style lang="less"></style>
