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
      data: [
        langData.base.appframe.common.suspendedNumber,
        langData.base.appframe.common.marketRatio
      ]
    },
    xAxis: {
      data: [
        '2017-01-03',
        '2017-01-04',
        '2017-01-05',
        '2017-01-06',
        '2017-01-07',
        '2017-01-08',
        '2017-01-09',
        '2017-01-10',
        '2017-01-11',
        '2017-01-12',
        '2017-01-13',
        '2017-01-14',
        '2017-01-15',
        '2017-01-16',
        '2017-01-17',
        '2017-01-18',
        '2017-01-19',
        '2017-01-20',
        '2017-01-21',
        '2017-01-22',
        '2017-01-23',
        '2017-01-24',
        '2017-01-25',
        '2017-01-26',
        '2017-01-27',
        '2017-01-28',
        '2017-01-29',
        '2017-01-30',
        '2017-01-31',
        '2017-02-01',
        '2017-02-02',
      ]
    },
    yAxis: [
      {
        name: '停牌数量',
        show: true,
      },
      {
        show: true,
        name: '市值占比'
      }
    ],
    series: [
      {
        name: langData.base.appframe.common.suspendedNumber,
        data: [14, 14, 15, 16, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 6, 5, 4, 3, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
        yAxisIndex: 0
      },
      {
        name: langData.base.appframe.common.marketRatio,
        data: [1.2, 1.2, 1.3, 1.4, 1.0, 0.8, 0.9, 0.8, 0.9, 1.0, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 1.8, 0.9, 1.9, 1.0, 1.1, 1.3, 1.2,  1.4, 1.7, 1.8, 1.5, 1.6,  1.9,],
        yAxisIndex: 1
      }
    ]
  }
});

const render = () => {
  const prefix = 'ro'
  return <div class={`${prefix}-suspensionAndTrendAnalysis`}>
    <Spin spinning={state.loading}>
      <div class={`${prefix}-suspensionAndTrendAnalysis-header`}>
        {langData.base.appframe.common.suspendedQuantityAndTrendAnalysis}
      </div>
      <div style={{height: '400px'}}>
        <Line option={state.option}/>
      </div>
    </Spin>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';
</style>
