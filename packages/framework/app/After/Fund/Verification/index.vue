<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import PendingStatementList from './PendingStatementList.vue';
import VirtualAccountStatementList from './VirtualAccountStatementList.vue';
import VerificatedStatementList from './VerificatedStatementList.vue';
import NotBusinessStatementList from './NotBusinessStatementList.vue';

const props = defineProps({ param: Object });

const _this = getCurrentInstance().proxy;

const state = reactive({
  tabsOptions: [
    {
      tab: "待处理流水",
      key: 1,
      permissionCode: "D12",
      content: <PendingStatementList param={props.param} />,
    },
    {
      tab: "虚拟账户流水",
      key: 2,
      permissionCode: "D16",
      content: <VirtualAccountStatementList />,
    },
    {
      tab: "已核销流水",
      key: 3,
      permissionCode: "D17",
      content: <VerificatedStatementList />,
    },
    {
      tab: "非业务流水",
      key: 4,
      permissionCode: "D18",
      content: <NotBusinessStatementList />,
    },
  ],
});

const render = () => {
  const { tabsOptions } = state;
  if (!tabsOptions) return <div />
  return <Tabs options={tabsOptions} destroyInactiveTabPane={true}></Tabs>
}
</script>
