<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalGaapInfo from "./FiscalGaapInfo";
import FiscalGaapEntryList from "./FiscalGaapEntryList";

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const render = ()=> {
  const tabsOptions = [{
    tab: langData.base.appframe.configuration.basicInformation,
    key: 'FiscalGaapInfo',
    content: <FiscalGaapInfo gaapDef={props.param.gaapDef} />
  }, {
    tab: '会计科目表明细',
    key: 'FiscalGaapEntryList',
    content: <FiscalGaapEntryList param={props.param} />
  }];
  return <Tabs options={tabsOptions} />;
}

</script>
<style lang='less'>

</style>
