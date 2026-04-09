<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["readOnly", "onCancel", "refresh", "gaapCode", "gaapDef"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnlyThis = props.readOnly;

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const paramInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    } else {
      props.refresh && props.refresh();
    }
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalGaapSummary"
        formReady={formReady}
        params={{
          gaapDef: props.gaapDef
        }}
        reading={props.readOnly}
    />
  </div>;
}

defineExpose({
  paramInfoSave
})

</script>
<style lang='less'>

</style>
