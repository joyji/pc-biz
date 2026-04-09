<!-- <template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import * as echarts from 'echarts';
import { chart } from '@amix/tools'
const {basicColorSystem, grid, lineSerie, xAxis, yAxis} = chart

const {_prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({})

const state = reactive({
  line: null,
  id: Math.uuid(),
  option: {
    color: basicColorSystem,
    legend: {
      data: ['家用电器', '电子', '建筑材料']
    },
    grid,
    xAxis: {
      show: true,
      name: '',
      nameLocation: 'end',
      nameTextStyle: {
        color: '#9097A5',
        align: 'left'
      },
      nameGap: -15,
      type: 'value',
      boundaryGap: true,
      axisLine: {
        lineStyle: {
          // X轴颜色
          color: '#EEF1F2'
        }
      },
      axisLabel: {
        // X轴文字颜色
        color: '#9097A5',
        showMinLabel: true,
        showMaxLabel: true,
        align: 'center',
        interval: 'auto',
      },
      axisTick: {
        alignWithLabel: true
      },
      scale: true
    },
    yAxis: {
      ...yAxis,
      scale: true
    },
    series: [
      {
        type: 'effectScatter',
        symbolSize: 50,
        data: [
          [3.28, 84.33]
        ]
      },
      {
        type: 'effectScatter',
        symbolSize: 40,
        data: [
          [3.56, 68.00]
        ]
      },
      {
        type: 'effectScatter',
        symbolSize: 10,
        data: [
          [0.96, 140.18]
        ]
      }
    ]
  }
})


onMounted(() => {
  initChart()
})
const initChart = () => {
  state.line = echarts.init(document.getElementById(state.id))
  state.line.setOption(state.option)
}

const render = () => {
  const prefix = _prefix
  return (
      <div className={`${prefix}-contributionDegree`}>
        <div className={`${prefix}-contributionDegree-header`}>
          {langData.base.appframe.common.contributionDistribution}
        </div>
        <div class={`${prefix}-contributionDegree-chart`} id={state.id}>
        </div>
      </div>
  )
}
</script>

<style lang="less">
@import "./style/index.less";
</style> -->

<template>
  <div></div>
</template>
