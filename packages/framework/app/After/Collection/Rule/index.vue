<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import {getPermissions} from "@/lib/permissions";

const props = defineProps([]);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  if (getPermissions('D24')) {
    volist.setColumnTemplate('deployNo', (text, record, i) => {
      return (<a onClick={() => viewRuleInfo(record)}>{text}</a>)
    })
  }
};
const viewRuleInfo = (record, oprateType) => {
  _this.$flexTabs.open(`${"催收规则详情查看"}`, 'After/Collection/Rule/RuleInfo', {
    deployId: record.id
  })
}
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-RuleDeployList"
        formReady={formReady}
        contextPath="after"
        pageSize={20} 
        autoScroll={true}
      />
    </div>
  );
};
</script>
