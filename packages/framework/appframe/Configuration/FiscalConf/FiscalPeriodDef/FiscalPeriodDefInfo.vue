<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["readOnly", "periodId"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnlyThis = props.readOnly;

const state = reactive({});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const infoSave = (cb) => {
  _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalPeriodDefInfo"
        formReady={formReady}
        params={{
          "periodId": props.periodId
        }}
        reading={_this.readOnlyThis}
    />
  </div>;
}
defineExpose({infoSave})
</script>
<style lang='less'>

</style>
