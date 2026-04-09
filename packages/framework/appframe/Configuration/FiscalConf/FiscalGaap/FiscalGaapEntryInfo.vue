<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["gaapEntryDef", "gaapDef", "refresh", "enabled"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const forReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const paramItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    } else {
      props.refresh && props.refresh();
    }
    cb(err, values);
  }, {
    gaapDef: props.gaapDef
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalGaapEntryInfo"
        formReady={forReady}
        params={{
          gaapEntryDef: props.gaapEntryDef,
          gaapDef: props.gaapDef
        }}
        reading={props.enabled === 'Y'}
        labelWidth={"100px"}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
