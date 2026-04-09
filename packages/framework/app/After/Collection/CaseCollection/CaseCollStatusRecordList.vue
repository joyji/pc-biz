<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["rentPlanId", "oprateType"]);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  if (props.oprateType === 'stopColl') {
    _this.volist.setColumnVisible("stopRecoveryEndTime", true);
  }
}
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CaseCollRecordList"
        formReady={formReady}
        contextPath="after"
        params={{ rentPlanId: props.rentPlanId, oprateType: props.oprateType }} />
    </div>
  );
};
</script>
