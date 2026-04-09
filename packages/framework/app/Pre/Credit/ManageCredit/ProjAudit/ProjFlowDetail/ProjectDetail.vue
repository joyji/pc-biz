<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import ProjCreditMainPage from './ProjCreditMainPage';
import RelatedProcess from './RelatedProcess';
import ContractList from './ContractList';
import RiskInfo from '../../../../../Public/Risk/RiskInfo.vue';
import { Tabs } from '@amix/components';
import { onMounted } from 'vue';

const props = defineProps(['readOnly', 'param']);

let _this  = getCurrentInstance().proxy;

const state = reactive({
  tabsOptions: [
    {
      tab: '项目申请信息',
      key: 'ProjCreditMainPage',
      content: (
        <ProjCreditMainPage readOnly={props.readOnly} param={props.param} />
      ),
    },
    {
      tab: '风险信息',
      key: 'creditInfo',
      content: (
          <RiskInfo readOnly={props.readOnly} param={props.param} />
      ),
    },
    {
      tab: '相关流程',
      key: 'relatedProcess',
      content: (
        <RelatedProcess readOnly={props.readOnly} param={props.param} />
      ),
    },
    {
      tab: '查看合同信息',
      key: 'attachments',
      content: (
        <ContractList readOnly={props.readOnly} param={props.param} />
      ),
    }
  ],
  activeKey:'ProjCreditMainPage'
});
onMounted(()=>{
  onTabChange('ProjCreditMainPage')
})


const onTabChange = (key) => {
  state.activeKey = key;
  _this.$cache.setCache('activeTabId', 'ro-tabs-panel-'+ key);
  _this.$renderAnchor('workflow', null, null, null, 'left', null, null);
}
const _render = () => {
  return (
    <div class="projectDetail-tabs-box">
    <Tabs options={state.tabsOptions} activeKey={state.activeKey} forceRender={false} 
    style={{height:'100%'}}
    class="projectDetail-tabs" onTabsChange={onTabChange}></Tabs>
    </div>

  )
}
</script>

<style lang="less" scoped>

:deep(.projectDetail-tabs .ant-tabs-content-holder) {
  flex: 1;
}
:deep(.projectDetail-tabs .ant-tabs-content-holder .ant-tabs-content) {
  height: 100%;
}
:deep(.projectDetail-tabs .ant-tabs-content-holder .ant-tabs-tabpane) {
  height: 100%;
  overflow-y: auto;
}
.projectDetail-tabs-box {
  height: 100%;
}
</style>
