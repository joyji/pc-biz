<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
}

const getData = () => {
  return _this.voInfo.getData()
}

// 检查数据
const checkData = () => {
  const clcId = _this.voInfo.getValue('clcId');
  if (clcId) {
    _this.$Message.error('当前合同已禁止生成逾期催收函，请勿重复设置');
    return false;
  }
  const scope = _this.voInfo.getValue('scope');
  if (scope !== 'all') {
    const genForbid = _this.voInfo.getValue('genForbid');
    if (genForbid && genForbid === 'Y') {
      _this.$Message.error('本期租金已禁止生成逾期催收函，请勿重复设置');
      return false;
    }
  }
  return true;
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="latecollectionletter-forbid"
      dataReady={dataReady}
      contextPath="after"
      params={{ capitalScheduleId: props.param.capitalScheduleId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  checkData
})
</script>