<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["refresh", "bookCode"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const summarySave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    } else {
      const {
        refresh
      } = props;
      refresh && refresh();
    }
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscBookEntrySummary"
        formReady={formReady}
        params={{
          bookEntryId: null,
          bookCode: props.bookCode
        }}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
