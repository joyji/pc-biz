<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";

const props = defineProps({
  doclistCode: String,
  classification: Object,
  refresh: Function,
  edit: Boolean
})

const _this = getCurrentInstance().proxy

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.classification) {
    _this.voInfo.setValue('classification', props.classification);
  }
  if(!props.edit){
    _this.voInfo.setValueReadonly('doclistCode',true);
    // _this.voInfo.setValueReadonly('doclistName',true);
  }
}

// 保存操作
const doctTypeSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.app.investcontract.saveFailed);
    } else {
      const {refresh} = props;
      refresh && refresh();
    }
    cb(err, values);
  });
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="configuration-DocListInfo"
          params={{
            doclistCode: props.doclistCode ? props.doclistCode : "null",
            operation: props.edit ? 'add' : 'edit'
          }}
          formReady={formReady}
      />
  )
}

defineExpose({
  doctTypeSave
})
</script>

<style lang="less">
</style>
