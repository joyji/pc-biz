<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


const _this = getCurrentInstance().proxy;

const props = defineProps(['id', 'basicInfoId']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue('basicInfoId', props.basicInfoId);
  // 如果有ID则是修改锁机码，类型不允许修改
  if (props.id) {
    _this.voInfo.setReadingMode('lockCodeType', true);
    _this.voInfo.setValueReadonly('lockCodeType', true);
  }
};

// 保存数据
const saveData = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.saveData().then((res) => {
      resolve && resolve(res);
    }).catch((e) => {
      reject && reject(e);
    });
  });
};

const render = () => {
  return (
    <DetailInfo
      dataFormId="lockmachine-LockMachineCodeInfo"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ id: props.id }}
    />
  );
};

defineExpose({
  saveData,
});
</script>