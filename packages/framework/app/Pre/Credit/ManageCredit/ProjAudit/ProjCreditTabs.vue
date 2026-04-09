<template>
  <component :is='_renderProjFlowList'></component>
</template>

<script lang="jsx" setup>

import ProjCreditListInfo from './ProjCreditListInfo.vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param:Object
})

const state = reactive({
  tabsOptions: [
    {
      tab: "待处理",
      key: 1,
      content: <ProjCreditListInfo viewtype={'todo'} param={props.param}/>,
    },
    {
      tab: "审批中",
      key: 2,
      content: <ProjCreditListInfo viewtype={'approve'} />,
    },
    {
      tab: "全部",
      key: 3,
      content: <ProjCreditListInfo viewtype={'all'}/>,
    }
  ],
});

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      selectBind: true,
      
      name: langData.base.appframe.system.delete,
      onClick: deleteProjFlowList
    }]
  )
}

const dataReady = (voList) => {
};


const _renderProjFlowList = () => {
  const { tabsOptions } = state;
  if (!tabsOptions) return <div />;
  return <Tabs options={tabsOptions} destroyInactiveTabPane={true}></Tabs>;
}
</script>
<style lang='less'>
</style>

