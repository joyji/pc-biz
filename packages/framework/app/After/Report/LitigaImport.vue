<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from '@amix/components';
import LitigaLedger from './import/LitigaLedger.vue';
import ExpenseManager from './import/ExpenseManager.vue';
import AssetPreserLedger from './import/AssetPreserLedger.vue';
import BankruptcyCaseInfo from './import/BankruptcyCaseInfo.vue';
import PropertyClue from './import/PropertyClue.vue';
import LitigationProgress from './import/LitigationProgress.vue';
import { onMounted } from 'vue';
import { cache } from "@amix/tools";


const _this  = getCurrentInstance().proxy;

const litigaLedgerRef = ref();
const expenseManagerRef = ref();
const assetPreserLedgerRef = ref();
const bankruptcyCaseInfoRef = ref();
const propertyClueRef = ref();
const litigationProgressRef = ref();
const procId = ref('');


const user = cache.getUser();

const state = reactive({
  tabsOptions: [
    {
      tab: '项目诉讼台账',
      key: 'litigaLedger',
      content: (
          <LitigaLedger  ref={litigaLedgerRef} />
      ),
    },
    {
      tab: '费用管理',
      key: 'expenseManager',
      content: (
          <ExpenseManager ref={expenseManagerRef} />
      ),
    },
    {
      tab: '资产保全台账',
      key: 'assetPreserLedger',
      content: (
          <AssetPreserLedger ref={assetPreserLedgerRef} />
      ),
    },
    {
      tab: '破产案件信息',
      key: 'bankruptcyCaseInfo',
      content: (
          <BankruptcyCaseInfo ref={bankruptcyCaseInfoRef} />
      ),
    },
    {
      tab: '财产线索整理',
      key: 'propertyClue',
      content: (
          <PropertyClue ref={propertyClueRef} />
      ),
    },
    {
      tab: '诉讼进度管理（最新状态）',
      key: 'litigationProgress',
      content: (
          <LitigationProgress ref={litigationProgressRef} />
      ),
    }],
    activeKey: 'litigaLedger',
});

onMounted(()=>{

})

const onTabChange = (key) => {
  if (key === 'litigaLedger') litigaLedgerRef.value.tableRefresh()
  if (key === 'expenseManager') expenseManagerRef.value.tableRefresh()
  if (key === 'assetPreserLedger') assetPreserLedgerRef.value.tableRefresh()
  if (key === 'bankruptcyCaseInfo') bankruptcyCaseInfoRef.value.tableRefresh()
  if (key === 'propertyClue') propertyClueRef.value.tableRefresh()
  if (key === 'litigationProgress') litigationProgressRef.value.tableRefresh()
}

const _render = () => {
  return (

    <div class="contractLedger-tabs-box">
      <Tabs options={state.tabsOptions} activeKey={state.activeKey}
        forceRender={true}
        class="contractLedger-tabs"
        style={{height:'100%'}}
        onTabsChange={onTabChange} />
    </div>
  )
}
</script>

<style lang="less" scoped>
:deep(.contractLedger-tabs .ant-tabs-content-holder) {
  flex: 1;
}
:deep(.contractLedger-tabs .ant-tabs-content-holder .ant-tabs-content) {
  height: 100%;
}
:deep(.contractLedger-tabs .ant-tabs-content-holder .ant-tabs-tabpane) {
  height: 100%;
  overflow-y: auto;
}
.contractLedger-tabs-box {
  height: 100%;
}
</style>
