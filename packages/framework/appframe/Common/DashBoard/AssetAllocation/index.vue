<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["prefix"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  loading: false,
  option: {
    legend: {
      data: [
        langData.base.appframe.common.stock,
        langData.base.appframe.common.fund,
        langData.base.appframe.common.bond,
        langData.base.appframe.common.financialDerivatives,
        langData.base.appframe.common.buyingResoldSecurities,
        langData.base.appframe.common.wealthManagementProduct,
        langData.base.appframe.common.nonStandard,
        langData.base.appframe.common.cash
      ]
    },
    series: [
      {
        name: '资产分布图',
        data: [
          {
            name: langData.base.appframe.common.stock,
            value: 87851.53
          },
          {
            name: langData.base.appframe.common.fund,
            value: 14211.26
          },
          {
            name: langData.base.appframe.common.bond,
            value: 3124.42
          },
          {
            name: langData.base.appframe.common.financialDerivatives,
            value: 0
          },
          {
            name: langData.base.appframe.common.buyingResoldSecurities,
            value: 25294.27
          },
          {
            name: langData.base.appframe.common.wealthManagementProduct,
            value: 0
          },
          {
            name: langData.base.appframe.common.nonStandard,
            value: 0
          },
          {
            name: langData.base.appframe.common.cash,
            value: 22073.79
          }
        ]
      }
    ]
  }
});


const render = () => {
  const prefix = 'ro'
  return <div class={`${prefix}-assetAllocation`}>
    <Spin spinning={state.loading}>
      <div class={`${prefix}-assetAllocation-header`}>
        {langData.base.appframe.common.distributionAssets + langData.base.appframe.common.pieChart}
      </div>
      <div style={{ height: '400px'}}>
        <Pie option={state.option}/>
      </div>
    </Spin>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';

</style>
