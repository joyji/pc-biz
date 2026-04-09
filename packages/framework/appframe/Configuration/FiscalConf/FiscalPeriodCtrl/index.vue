<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {syncGetPageAuth} from "../../../../src/lib/pageauth";

const props = defineProps(["flexTabs"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (volist) => {
  _this.volist = volist;
  // 页面权限判断
  if (syncGetPageAuth('configuration-FiscalPeriodDefList-Control') === "rw") {
    _this.volist.addButton([{
      name: '会计期间明细',
      type: 'primary',
      onClick: showPeriodItem,
      selectBind: true
    }]);
  }
}
const showPeriodItem = () => {
  const row = _this.volist.getSelectedRow();
  _this.$flexTabs.open(`会计期间明细|${row.periodName}`, 'Configuration/FiscalConf/FiscalPeriodCtrl/FiscalPeriodItemlList', {
    periodId: row.periodId
  });
}

const render = () => {
  return <div>
    <DataTable dataFormId="configuration-FiscalPeriodDefList" formReady={formReady}/>
  </div>;
}

</script>
<style lang='less'>

</style>
