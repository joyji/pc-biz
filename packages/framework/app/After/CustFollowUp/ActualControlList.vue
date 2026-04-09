<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { openCustDetailPage } from '@/hooks/useAfterApiHook'

const props = defineProps(['param']);
const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;

  if (props.param.startType === 'Auto') {
    _this.volist.addTemplate([
      <div style="font-weight: bold; color:red;margin-right: 20px;">以下敞口为上一年度统计结果。</div>
    ]);
  }

  _this.volist.setColumnTemplate("actualControllerName", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openCustDetailPage(_this, record.actualControllerId, true)}>{text}</a>
      </div>
    )
  })
};

const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="custfollowup-ActualControlList"
        formReady={formReady}
        contextPath="after"
        params={{
          pmId: props.param.projectManager,
          applyId: props.param.id,
          custId: props.param.custId,
          startType: props.param.startType
        }}
        closeSelection={true}
      />
    </div>
  );
};
defineExpose({});
</script>
