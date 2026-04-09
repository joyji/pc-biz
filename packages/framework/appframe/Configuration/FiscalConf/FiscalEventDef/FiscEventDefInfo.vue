<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["readOnly", "eventDef"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnlyThis = props.readOnly;
_this.add = (props.eventDef === null);

const state = reactive({
  eventDef: props.eventDef || null
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const fiscEventSave = (cb) => {
  const data = _this.voInfo.getData();
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    }
    cb && cb(err, values);
  }, {
    ...data,
    add: _this.add
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscEventDefInfo"
        formReady={formReady}
        params={{
          eventDef: state.eventDef
        }}
        reading={_this.readOnlyThis}
    />
  </div>;
}
defineExpose({fiscEventSave})
</script>
<style lang='less'>

</style>
