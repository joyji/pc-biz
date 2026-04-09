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

const {basicColorSystem, title, tooltip, grid, legend, xAxis, yAxis, barSerie, setXisLabelInterval} = chart
const { getUid, mergeObjs, cloneDeep, debounce } = utils

export default {
  name: 'Bar',
  props: {
    // 参考echarts配置项
    option: {
      type: Object,
      default: () => {}
    },
    loading: {
      type: Boolean,
      default: false
    },
    xAxisFormat: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      id: `bar-${getUid()}`,
      bar: null,
      initOption: {
        title: {
          ...title,
          text: ''
        },
        tooltip: {
          ...tooltip,
          axisPointer: {
            type: 'shadow',
            shadowStyle: {
              color: '#DFE3E9',
              opacity: 0.3
            }
          }
        },
        color: basicColorSystem,
        grid,
        legend: {
          ...legend,
          data: []
        },
        xAxis: {
          ...xAxis,
          data: []
        },
        yAxis: [
          {
            show: true,
            name: '',
            ...yAxis,
            nameTextStyle: {
              color: '#9097A5',
              align: 'left'
            }
          },
          {
            show: false,
            name: '',
            ...yAxis,
            nameTextStyle: {
              color: '#9097A5',
              align: 'right'
            }
          }
        ],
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
      this.bar = echarts.init(document.getElementById(this.id))
    },
    updateChart(option) {
      if (this.checkOption(option)) {
        option = cloneDeep(option)
        let initOption = cloneDeep(this.initOption)
        if (option.color) {
          this.initOption.color = []
        }
        setTimeout(() => {
          setXisLabelInterval(this.id, this.bar, option, this.xAxisFormat)
        }, 100)
        option = this.insertSeries(option)
        option = mergeObjs(initOption, option)
        this.bar.setOption(option)
      }
    },
    insertSeries(option) {
      if (option.series && option.series.length > 0) {
        // let barWidth = ''
        // if (option.series.length === 1) {
        //   barWidth = '30%'
        // } else if (option.series.length === 2) {
        //   barWidth = '20%'
        // } else if (option.series.length === 3) {
        //   barWidth = '10%'
        // } else {
        //   // >3情况使用echarts默认配置,可读性更好
        //   barWidth = ''
        // }
        option.series = option.series.map(item => {
          // item = Object.assign({}, barSerie, item, { barWidth })
          item = Object.assign({}, barSerie, item)
          return item
        })
      }
      return option
    },
    // 检查option配置的完整性
    checkOption(option) {
      return true
    },
    resize() {
      debounce(
        () => {
          setXisLabelInterval(this.id, this.bar, this.initOption, this.xAxisFormat)
          if (this.bar) this.bar.resize()
        },
        500,
        true
      )()
    },
    destroy() {
      this.bar.dispose()
      this.bar = null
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