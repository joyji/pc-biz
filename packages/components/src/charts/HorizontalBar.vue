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

const { basicColorSystem, splitLine, title, tooltip, grid, legend, max, horizontalBarSerie } = chart
const { getUid, mergeObjs, cloneDeep, debounce } = utils

export default {
  name: 'HorizontalBar',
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
    needOrder: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      id: `horizontal-bar-${getUid()}`,
      horizontalBar: null,
      initOption: {
        title,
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
          show: true,
          type: 'value',
          minInterval: 1,
          splitLine: splitLine,
          max,
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#9097A5'
          },
          axisLine: {
            show: false
          },
          nameTextStyle: {
            color: '#9097A5',
            align: 'left'
          },
          nameLocation: 'end'
        },
        yAxis: [
          {
            name: '',
            show: true,
            type: 'category',
            min: 'dataMin',
            max: 'dataMax',
            splitNumber: 1,
            boundaryGap: true,
            axisTick: {
              show: false
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: '#9097A5'
              }
            },
            axisLabel: {
              color: '#9097A5'
            },
            data: []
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
  destroyed() {
    window.removeEventListener('resize', this.resize, false)
    this.destroy()
  },
  mounted() {
    window.addEventListener('resize', this.resize, false)
    this.intChart()
    this.updateChart(this.option)
  },
  methods: {
    intChart() {
      this.horizontalBar = echarts.init(document.getElementById(this.id))
    },
    updateChart(option) {
      if (this.checkOption(option)) {
        option = cloneDeep(option)
        let initOption = cloneDeep(this.initOption)
        if (option.color) {
          this.initOption.color = []
        }
        option = this.insertSeries(option)
        option = mergeObjs(initOption, option)
        this.horizontalBar.setOption(option)
      }
    },
    insertSeries(option) {
      if (option.series && option.series.length > 0) {
        if (this.needOrder) {
          // 将y轴和数据同时进行排序
          option.yAxis[0].data = option.yAxis[0].data
            .map((item, index) => {
              return {
                name: item,
                value: option.series[0].data[index]
              }
            })
            .sort((a, b) => {
              return a.value - b.value
            })
            .map(item => {
              return item.name
            })
        }
        option.series = option.series.map(item => {
          if (this.needOrder) {
            item.data.sort((a, b) => {
              return a - b
            })
          }
          item = Object.assign({}, horizontalBarSerie, item)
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
          if (this.horizontalBar) this.horizontalBar.resize()
        },
        500,
        true
      )()
    },
    destroy() {
      this.horizontalBar.dispose()
      this.horizontalBar = null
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
