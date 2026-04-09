<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from '@amix/components';
import BusinessInfo from './BusinessInfo';
import ContractInfo from './ContractInfo';
import FollowInfo from './FollowInfo';
import PayAgentInfo from './PayAgentInfo';
import ScheduleInfo from './ScheduleInfo';
import PaymentInfo from './PaymentInfo';
import CreditInfo from './CreditInfo';
import RelatedProcess from './RelatedProcess';
import Attachments from './Attachments';
import RiskInfo from '../../Public/Risk/RiskInfo.vue'
import { onMounted } from 'vue';
import { cache } from "@amix/tools";

const props = defineProps(['param', 'contractApplyId', 'contractStage',  'contractId', 'supplierId','projManageId','custName','projNo', 'contractNo', 'custId', 'param']);

const _this  = getCurrentInstance().proxy;

const workflowTask = ref({
  // 默认传参
  taskDefKey: "manageCreditFlowXXXX"
});

const procId = ref('');

const riskInfoContent = ref();

const user = cache.getUser();

const state = reactive({
  tabsOptions: [
    {
      tab: '附件',
      key: 'attachments',
      content: (
        <Attachments custName={props.custName} contractStage={props.contractStage} contractId={props.contractId} />
      ),
    },
  ],
  tabsOptions2: [{
      tab: '业务信息',
      key: 'businessInfo',
      content: (
        <BusinessInfo
          contractApplyId={props.contractApplyId} 
          contractStage={props.contractStage} 
          contractId={props.contractId} />
      ),
    },
    {
      tab: '授信信息',
      key: 'creditInfo',
      content: (
        <CreditInfo
          contractApplyId={props.contractApplyId} 
          contractStage={props.contractStage} 
          contractId={props.contractId} 
          supplierId={props.supplierId} 
          projNo={props.projNo} 
          projManageId={props.projManageId} />
      ),
    },
    {
      tab: '合同资料',
      key: 'contractInfo',
      content: (
          <ContractInfo param={props.param} contractApplyId={props.contractApplyId} contractStage={props.contractStage}  contractId={props.contractId} custName={props.custName} />
      ),
    },
    {
      tab: '租金/资金计划',
      key: 'scheduleInfo',
      content: (
        <ScheduleInfo  contractApplyId={props.contractApplyId} contractStage={props.contractStage}  contractId={props.contractId} />
      ),
    },
    {
      tab: '收付款明细表',
      key: 'paymentInfo',
      content: (
          <PaymentInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage}  contractId={props.contractId} />
      ),
    },
    {
      tab: '跟踪事项',
      key: 'followInfo',
      content: (
          <FollowInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      ),
    },
    {
      tab: '租金代付人信息',
      key: 'payAgentInfo',
      content: (
          <PayAgentInfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} contractId={props.contractId} />
      ),
    },

    {
      tab: '风险信息',
      key: 'riskInfo',
      content: () => riskInfoContent.value,
    },
    {
      tab: '相关流程',
      key: 'relatedProcess',
      content: (
        <RelatedProcess contractStage={props.contractStage} contractId={props.contractId} param={props.param} projNo={props.projNo}/>
      ),
    }],
    activeKey: 'attachments',
});

onMounted(()=>{
  // 获取风险信息页签的参数
  _this.$rest.get('/contractLedger/queryNewProcIdByConractId', {
    contractId: props.contractId 
  }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      procId.value = res.data||' ';
      if (state.activeKey === 'riskInfo') onTabChange('riskInfo');
    } else {
      _this.$Message.error(res.msg);
    }
  }).catch(e=>{
  });
  // 判断是否有档案管理权限 R0908
  const hasItem = user?.roles?.filter(item => item.code === 'R0908' || item.code === 'R0811');

  const hasR0811Item = user?.roles?.filter(item => item.code === 'R0811');

  if (!hasItem?.length) {
    state.tabsOptions = [...state.tabsOptions2, ...state.tabsOptions];
    onTabChange('businessInfo');
  }

  if (hasR0811Item?.length) {
    state.tabsOptions = state.tabsOptions2.filter(item => item.key === 'scheduleInfo' || item.key === 'paymentInfo');
    onTabChange('scheduleInfo');
  }

})

const onTabChange = (key) => {
  state.activeKey = key;
  if (key === 'riskInfo') {
    riskInfoContent.value = <div style="display:flex; justify-content: center; margin-top: 20px;">数据加载中，请稍后...</div>
    if (procId.value) riskInfoContent.value = <RiskInfo readOnly={true} param={{procId: procId.value,workflowTask: workflowTask.value,projManageId:props.contractNo}} />;
  }
  cache.setCache('activeTabId', 'ro-tabs-panel-'+ key);
  _this.$renderAnchor('workflow', null, null, null, 'left', null, null);
}

const _render = () => {
  return (

    <div class="contractLedger-tabs-box">
      <Tabs options={state.tabsOptions} activeKey={state.activeKey}
        forceRender={false} 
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
