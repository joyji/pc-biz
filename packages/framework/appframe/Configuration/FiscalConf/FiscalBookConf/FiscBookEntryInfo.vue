<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["readOnly", "param", "bookEntryId", "flag"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnlyThis = props.readOnly;

const state = reactive({
  bookEntryId: props.param ? props.param.bookEntryId : props.bookEntryId,
  flag: props.flag
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  readerOnly();
}
const readerOnly = () => {
  const flag = state.flag;
  if (flag) {
    _this.voInfo.setAllReadingMode(true);
  }
}
const infoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    }
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscBookEntryInfo"
        formReady={formReady}
        params={{
          bookEntryId: state.bookEntryId
        }}
        reading={_this.readOnlyThis}
    />
  </div>;
}
defineExpose({infoSave})
</script>
<style lang='less'>

</style>
