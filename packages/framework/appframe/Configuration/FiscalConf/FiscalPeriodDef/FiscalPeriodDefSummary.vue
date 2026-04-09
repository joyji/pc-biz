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
  _this.voinfo.addButton({
    name: '保存',
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: infoSave
  });
  _this.voinfo.setValueReadonly('periodCode', true);
}
const infoSave = () => {
  _this.voinfo.saveData((err, value) => {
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

</script>
<style lang='less'>

</style>
