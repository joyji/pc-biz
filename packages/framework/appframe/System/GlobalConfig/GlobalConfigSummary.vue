<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["globalKey"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const saveInfo = (cb) => {
  return _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="system-GlobalConfigSummary"
        formReady={formReady}
        params={{
          globalKey: props.globalKey
        }}
        disabledContainer={true}
    />
  </div>;
}
defineExpose({saveInfo})
</script>
<style lang='less'>

</style>
