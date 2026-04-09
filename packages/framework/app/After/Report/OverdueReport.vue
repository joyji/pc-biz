<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from '@amix/components';
import CustOverdue from './CustOverdue';
import ProOverdue from './ProOverdue';
import { onMounted } from 'vue';
import { cache } from "@amix/tools";


const _this  = getCurrentInstance().proxy;

const custOverdueRef = ref()

const proOverdueRef = ref()

const procId = ref('');


const user = cache.getUser();

const state = reactive({
  tabsOptions: [
    {
      tab: '客户逾期日报表',
      key: 'custOverdue',
      content: (
          <CustOverdue  ref={custOverdueRef} />
      ),
    },
    {
      tab: '项目逾期日报表',
      key: 'proOverdue',
      content: (
          <ProOverdue ref={proOverdueRef} />
      ),
    }],
    activeKey: 'custOverdue',
});

onMounted(()=>{
  // 获取风险信息页签的参数
  // _this.$rest.get('/contractLedger/queryProcIdByConractId', {
  //   contractId: props.contractId
  // }, null, 'after').then((res) => {
  //   if (res.code === '00000000') {
  //     procId.value = res.data||' ';
  //     if (state.activeKey === 'riskInfo') onTabChange('riskInfo');
  //   } else {
  //     _this.$Message.error(res.msg);
  //   }
  // }).catch(e=>{
  // });
  // // 判断是否有档案管理权限 R0908
  // const hasItem = user?.roles?.filter(item => item.code === 'R0908' || item.code === 'R0811');
  //
  // const hasR0811Item = user?.roles?.filter(item => item.code === 'R0811');
  //
  // if (!hasItem?.length) {
  //   state.tabsOptions = [...state.tabsOptions2, ...state.tabsOptions];
  //   onTabChange('businessInfo');
  // }
  //
  // if (hasR0811Item?.length) {
  //   state.tabsOptions = state.tabsOptions2.filter(item => item.key === 'scheduleInfo' || item.key === 'paymentInfo');
  //   onTabChange('scheduleInfo');
  // }

})

const onTabChange = (key) => {
  if (key === 'custOverdue') custOverdueRef.value._this.voList.refresh()
  if (key === 'proOverdue') proOverdueRef.value._this.voList.refresh()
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
