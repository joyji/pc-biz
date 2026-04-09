
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({
  modelKey: String,
  refresh:Function,
  configId:String
})


const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue('procKey',props.modelKey);

  _this.voInfo.setItemSuffix('mutexProcKey', () => {
    return (
        <DataTablePicker
            dataFormId="workflow-MutextModelList"
            pageSize={10}
            params={{key: props.modelKey}}
            title = '请选择互斥流程'
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                mutexProcKey: row.modelKey
              });
            }}
        />
    );
  });
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const saveInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error("保存失败");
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
          dataFormId="workflow-MutexFlowInfo"
          params={{
            id: props.configId,
          }}
          formReady={formReady}
          dataReady={dataReady}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="">

</style>
