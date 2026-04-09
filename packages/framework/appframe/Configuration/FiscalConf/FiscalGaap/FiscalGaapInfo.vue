<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["readOnly", "onCancel", "refresh", "gaapCode", "gaapDef"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.addButton([{
    name: '保存',
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: paramInfoSave
  }]);
  _this.voInfo.setValueReadonly('gaapDef', true);
}
const paramInfoSave = () => {
  _this.voInfo.saveData((err, values) => {
        if (err) {
          _this.$Message.error(langData.base.appframe.configuration.saveFailed);
        } else {
          const {
            onCancel,
            refresh
          } = props;
          onCancel && onCancel();
          refresh && refresh();
        }
      } // cb(err, values);
  );
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalGaapInfo"
        formReady={formReady}
        params={{
          gaapDef: props.gaapDef
        }}
        reading={props.readOnly}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
