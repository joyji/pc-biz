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

const { getUid, mergeObjs, cloneDeep, debounce } = utils
const {
  basicColorSystem,
  title,
  tooltip,
  grid,
  legend,
  xAxis,
  yAxis,
  lineSerie,
  setXisLabelInterval
} = chart
export default {
  name: 'ChartLine',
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
      id: `line-${getUid()}`,
      line: null,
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
            position: 'left',
            nameTextStyle: {
              color: '#9097A5',
              align: 'left'
            }
          },
          {
            show: false,
            name: '',
            ...yAxis,
            position: 'right',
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
      this.line = echarts.init(document.getElementById(this.id))
    },
    updateChart(option) {
      option = cloneDeep(option)
      let initOption = cloneDeep(this.initOption)
      if (option.color) {
        this.initOption.color = []
      }
      option = this.insertSeries(option)
      option = mergeObjs(initOption, option)
      setTimeout(() => {
        if (this.xAxisFormat) {
          setXisLabelInterval(this.id, this.line, option, this.xAxisFormat)
        }
      }, 100)
      option = this.updateYAxis(option)
      if (this.checkOption(option)) {
        console.log(option)
        this.line.setOption(option)
      }
    },
    updateYAxis(option) {
      // if (option?.yAxis?.[1]?.show) {
      //   option.yAxis[1].nameTextStyle.align = 'right'
      // }
      return option
    },
    insertSeries(option) {
      if (option.series && option.series.length > 0) {
        option.series = option.series.map(item => {
          item = Object.assign({}, lineSerie, item)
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
          setXisLabelInterval(this.id, this.line, this.initOption, this.xAxisFormat)
          if (this.line) this.line.resize()
        },
        500,
        true
      )()
    },
    destroy() {
      this.line.dispose()
      this.line = null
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