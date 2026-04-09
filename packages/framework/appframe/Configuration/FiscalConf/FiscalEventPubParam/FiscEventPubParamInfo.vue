<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["eventDef", "itemCode"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  eventDef: props.eventDef || null,
  itemCode: props.itemCode || null
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const pubParamSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error('保存失败！');
    }
    cb && cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscEventPubParamInfo"
        formReady={formReady}
        params={{
          eventDef: state.eventDef,
          itemCode: state.itemCode
        }}
    />
  </div>;
}
defineExpose({pubParamSave})
</script>
<style lang='less'>

</style>
