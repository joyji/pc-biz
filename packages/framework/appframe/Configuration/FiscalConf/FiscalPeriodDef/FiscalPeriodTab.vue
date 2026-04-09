<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscBookPeriodDefSummay from "./FiscalPeriodDefSummary";
import FiscalPeriodRuleList from "./FiscalPeriodRuleList";

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const render = ()=> {
  const {
    periodId
  } = props.param;
  const tabOptions = [{
    tab: '基本信息',
    key: 'FiscBookPeriodDefSummay',
    content: <FiscBookPeriodDefSummay periodId={periodId} />
  }, {
    tab: '规则明细',
    key: '',
    content: <FiscalPeriodRuleList {...props.param} />
  }];
  return <Tabs options={tabOptions} />;
}

</script>
<style lang='less'>

</style>
