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

const {
  basicColorSystem,
  title,
  tooltip,
  grid,
  legend,
  xAxis,
  yAxis,
  lineAreaSerie,
  setXisLabelInterval
} = chart
const { getUid, mergeObjs, cloneDeep, debounce } = utils

export default {
  name: 'LineArea',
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
      id: `line-area-${getUid()}`,
      lineArea: null,
      initOption: {
        title: {
          text: '',
          ...title
        },
        tooltip,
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
        // y轴最多两个，默认第一个显示，如果要双轴，第二个要声明show = true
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
      this.lineArea = echarts.init(document.getElementById(this.id))
    },
    updateChart(option) {
      if (this.checkOption(option)) {
        option = cloneDeep(option)
        let initOption = cloneDeep(this.initOption)
        if (option.color) {
          this.initOption.color = []
        }
        option = this.insertSeries(option)
        setTimeout(() => {
          if (this.xAxisFormat) {
            setXisLabelInterval(this.id, this.lineArea, option, this.xAxisFormat)
          }
        }, 100)
        option = mergeObjs(initOption, option)
        this.lineArea.setOption(option)
      }
    },
    insertSeries(option) {
      if (option.series && option.series.length > 0) {
        option.series = option.series.map(item => {
          item = Object.assign({}, lineAreaSerie, item)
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
          setXisLabelInterval(this.id, this.lineArea, this.initOption, this.xAxisFormat)
          if (this.lineArea) this.lineArea.resize()
        },
        500,
        true
      )()
    },
    destroy() {
      this.lineArea.dispose()
      this.lineArea = null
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