<!-- <template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import * as echarts from 'echarts';
import { chart } from '@amix/tools'
const {basicColorSystem, grid, xAxis, yAxis, lineSerie, setXisLabelInterval} = chart

const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
})

const state = reactive({
  line: null,
  id: Math.uuid(),
  option: {
    color: basicColorSystem,
    grid,
    legend: {
      // ...legend,
      data: ['Email', 'Union Ads', 'Video Ads']
    },
    xAxis: {
      type: 'category',
      ...xAxis,
      data: ['1991', '1992', '1993', '1994', '1995', '1996', '1997']
    },
    yAxis: {
      type: 'value',
      ...yAxis
    },
    series: [
      {
        ...lineSerie,
        data:  [120, 132, 101, 134, 90, 230, 210]
      },
      {
        ...lineSerie,
        data: [220, 182, 191, 234, 290, 330, 310]
      },
      {
        ...lineSerie,
        data: [150, 232, 201, 154, 190, 330, 410]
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
    <div class={`${prefix}-prover`}>
      <div class={`${prefix}-prover-header`}>{langData.base.appframe.common.lineChart}</div>
      <div class={`${prefix}-prover-chart`} id={state.id}>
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