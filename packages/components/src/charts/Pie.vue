<!-- <template>
  <div
    :id="id"
    v-loading="loading"
    class="chart-style"
  ></div>
</template>

<script>
import * as echarts from 'echarts';
import { utils, chart } from '@amix/tools'

const { getPieColors, alarmColorSystem, tooltip, pieLegend, pieSerie } = chart
const { getUid, mergeObjs, cloneDeep, debounce } = utils

export default {
  name: 'Pie',
  props: {
    // 参考echarts配置项
    option: {
      type: Object,
      default: () => {}
    },
    // common || alarm
    colorSystem: {
      type: String,
      default: 'common'
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      id: `pie-${getUid()}`,
      pie: null,
      initOption: {
        tooltip: {
          ...tooltip,
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: pieLegend,
        color: [],
        graphic: [],
        series: []
      }
    }
  },
  watch: {
    option: {
      handler(val) {
        this.updateChart(val)
      },
      deep: true
    }
  },
  mounted() {
    window.addEventListener('resize', this.resize, false)
    this.intChart()
    this.updateChart(this.option)
  },
  destroyed() {
    window.removeEventListener('resize', this.resize, false)
    this.destroy()
  },
  methods: {
    intChart() {
      this.pie = echarts.init(document.getElementById(this.id))
    },
    updateChart(option) {
      if (this.checkOption(option)) {
        option = cloneDeep(option)
        let initOption = cloneDeep(this.initOption)
        if (option.color) {
          this.initOption.color = []
        }
        option = this.dealSeries(option)
        option = mergeObjs(initOption, option)
        this.pie.setOption(this.setColors(option))
      }
    },
    dealSeries(option) {
      if (option.series && option.series.length > 0) {
        option.series = option.series.map(item => {
          // 和默认配置进行合并
          item = Object.assign({}, pieSerie, item)
          // 区域由大到小排列
          item.data = item.data.sort((a, b) => {
            return b.value - a.value
          })
          option.legend.data = item.data.map(item => item.name)
          return item
        })
      }
      return option
    },
    // 检查option配置的完整性
    checkOption(option) {
      return true
    },
    setColors(option) {
      if (
        option.series &&
        option.series[0] &&
        option.series[0].data &&
        option.series[0].data.length
      ) {
        if (this.colorSystem === 'common') {
          option.color = getPieColors(option.series[0].data.length)
        } else if (this.colorSystem === 'alarm') {
          option.color = alarmColorSystem
        }
        return option
      }
    },
    resize() {
      debounce(
        () => {
          if (this.pie) this.pie.resize()
        },
        500,
        true
      )()
    },
    destroy() {
      this.pie.dispose()
      this.pie = null
    }
  }
}
</script>

<style scoped>
.chart-style {
  min-height: 50px;
  height: 100%;
  width: 100%;
}
</style> -->

<template>
  <div></div>
</template>