<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  loading: false,
  option: {
    legend: {
      data: ['上证综指', '沪深300', '中证500', '创业板指']
    },
    xAxis: [
      {
        type: 'category',
        data: [
          langData.base.appframe.common.nearlyAMonth,
          langData.base.appframe.common.nearlyThreeMonths,
          langData.base.appframe.common.sinceThisYear,
          langData.base.appframe.common.sinceInvestment
        ]
      }
    ],
    yAxis: [
      {
        type: 'value'
      }
    ],
    series: [
      {
        name: '上证综指',
        data: [-3, -0.2, 1.7, 0]
      },
      {
        name: '沪深300',
        data: [-0.8, 1.8, 3.6, 0]
      },
      {
        name: '中证500',
        data: [-4.2, -0.2, -0.8, 0]
      },
      {
        name: '创业板指',
        data: [-5, -2, -5.8, 0]
      }
    ]
  }
});

const render = () => {
  const prefix = 'ro'
  return <div class={`${prefix}-rateofreturn`}>
    <Spin spinning={state.loading}>
      <div class={`${prefix}-rateofreturn-header`}>{langData.base.appframe.common.yieldStatistics}</div>
      <div style={{height: '400px'}}>
        <Bar option={state.option}/>
      </div>
    </Spin>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';

</style>
