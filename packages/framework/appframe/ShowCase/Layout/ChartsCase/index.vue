<!-- <template>
  <div class="echarts-list">
    <div
        v-for="(chart, index) in echartsList"
        :key="index"
        class="echarts-list-item"
    >
      <div class="echarts-header">
        <span class="left">{{ chart.name }}</span>
        <div
            class="right"
            @click=""
        >
          <span>查看详情</span>
          <i class="iconfont icon-ic-arrow-right"></i>
        </div>
      </div>
      <div class="echarts-content">
        <compose-chart
            v-if="chart.type === 'compose'"
            ref="compose"
            :option="chart.option"
            :x-axis-format="chart.xAxisFormat"
        />
        <pie
            v-if="chart.type === 'pie'"
            ref="pie"
            :option="chart.option"
            :color-system="chart.colorSystem"
        />
        <bar
            v-if="chart.type === 'bar'"
            ref="bar"
            :option="chart.option"
            :x-axis-format="chart.xAxisFormat"
        />
        <horizontal-bar
            v-if="chart.type === 'horizontalBar'"
            ref="horizontal-bar"
            :option="chart.option"
        />
        <chart-line
            v-if="chart.type === 'line'"
            ref="line"
            :option="chart.option"
            :x-axis-format="chart.xAxisFormat"
        />
        <line-area
            v-if="chart.type === 'lineArea'"
            ref="line-area"
            :option="chart.option"
            :x-axis-format="chart.xAxisFormat"
        />
      </div>
    </div>
  </div>
</template>

<script>
import {
  Pie,
  Bar,
  HorizontalBar,
  Line,
  LineArea,
  ComposeChart
} from '@amix/components'

export default {
  name: 'Dashboard',
  components: {
    Pie,
    Bar,
    HorizontalBar,
    'chart-line': Line,
    LineArea,
    ComposeChart
  },
  data() {
    return {
      isLoading: false,
      echartsList: [
        {
          name: '吞吐率&响应时间',
          type: 'line',
          xAxisFormat: 'MM-DD hh:mm',
          option: {
            legend: {
              data: ['平均响应时间', '吞吐量', '平均响应时间1', '吞吐量1']
            },
            xAxis: {
              // interval: 5,
              // axisLabel: {
              //   interval: 5,
              // },
              data: [
                '04-09 14:43',
                '04-09 14:44',
                '04-09 14:45',
                '04-09 14:46',
                '04-09 14:47',
                '04-09 14:48',
                '04-09 14:49',
                '04-09 14:50',
                '04-09 14:51',
                '04-09 14:52',
                '04-09 14:53',
                '04-09 14:54',
                '04-09 14:55',
                '04-09 14:56',
                '04-09 14:57',
                '04-09 14:58',
                '04-09 14:59',
                '04-09 15:00',
                '04-09 15:01',
                '04-09 15:02',
                '04-09 15:03',
                '04-09 15:04',
                '04-09 15:05',
                '04-09 15:06',
                '04-09 15:07',
                '04-09 15:08',
                '04-09 15:09',
                '04-09 15:10',
                '04-09 15:11',
                '04-09 15:12',
                '04-09 15:13'
              ]
            },
            yAxis: [
              {
                show: true,
                name: '单位:(ms)'
              }
            ],
            series: [
              {
                name: '平均响应时间',
                yAxisIndex: 0,
                data: [
                  0,
                  0,
                  0,
                  0,
                  17,
                  53,
                  53,
                  60,
                  47,
                  56,
                  61,
                  59,
                  24,
                  0,
                  0,
                  0,
                  0,
                  1,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0
                ]
              },
              {
                name: '吞吐量',
                yAxisIndex: 0,
                data: [
                  0,
                  0,
                  0,
                  0,
                  9,
                  29,
                  35,
                  36,
                  38,
                  40,
                  39,
                  36,
                  17,
                  0,
                  0,
                  0,
                  0,
                  1,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0
                ]
              },
              {
                name: '平均响应时间1',
                yAxisIndex: 0,
                data: [
                  0,
                  0,
                  0,
                  0,
                  5,
                  16,
                  10,
                  16,
                  1,
                  8,
                  14,
                  14,
                  4,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0
                ]
              },
              {
                name: '吞吐量1',
                yAxisIndex: 0,
                data: [
                  0,
                  0,
                  0,
                  0,
                  3,
                  8,
                  8,
                  8,
                  8,
                  8,
                  8,
                  9,
                  3,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0
                ]
              }
            ]
          }
        },
        {
          name: '耗时直方图',
          type: 'bar',
          // xAxisFormat: 'MM-DD hh:mm',
          option: {
            legend: {
              data: ['document（ms）']
            },
            xAxis: {
              // name: 'ms',
              data: [
                '1',
                '2',
                '4',
                '8',
                '16',
                '32',
                '64',
                '128',
                '256',
                '512',
                '1024',
                '2048',
                '4096',
                '8192',
                '16384',
                '32768',
                '65536ms'
              ],
              axisLabel: {
                interval: 2
              }
            },
            yAxis: [
              {
                show: true,
                name: '单位:(次)'
              }
            ],
            series: [
              {
                name: 'document（ms）',
                data: [
                  '0',
                  '0',
                  '0',
                  '0',
                  '107',
                  '3',
                  '0',
                  '1161',
                  '463',
                  '94',
                  '33',
                  '14',
                  '6',
                  '4',
                  '0',
                  '0',
                  '0'
                ]
              }
            ]
          }
        },
        {
          name: '耗时排行',
          type: 'horizontalBar',
          option: {
            legend: {
              show: false,
              data: ['耗时排行']
            },
            yAxis: [
              {
                name: '单位:(ms)',
                data: ['zookeper', 'docment', 'chche', 'http', 'database']
              }
            ],
            series: [
              {
                name: '耗时排行',
                data: [5000, 4000, 3000, 2000, 1000]
              }
            ]
          }
        },
        {
          name: '耗时堆叠图',
          type: 'lineArea',
          // xAxisFormat: 'mm:ss',
          option: {
            legend: {
              data: ['Database', 'Http', 'Cache']
            },
            xAxis: {
              data: [
                '04-09 14:43',
                '04-09 14:44',
                '04-09 14:45',
                '04-09 14:46',
                '04-09 14:47',
                '04-09 14:48',
                '04-09 14:49',
                '04-09 14:50',
                '04-09 14:51',
                '04-09 14:52',
                '04-09 14:53',
                '04-09 14:54',
                '04-09 14:55',
                '04-09 14:56',
                '04-09 14:57',
                '04-09 14:58',
                '04-09 14:59',
                '04-09 15:00',
                '04-09 15:01',
                '04-09 15:02',
                '04-09 15:03',
                '04-09 15:04',
                '04-09 15:05',
                '04-09 15:06',
                '04-09 15:07',
                '04-09 15:08',
                '04-09 15:09',
                '04-09 15:10',
                '04-09 15:11',
                '04-09 15:12',
                '04-09 15:13'
              ]
            },
            yAxis: [
              {
                show: true,
                name: '单位:(ms)'
              }
            ],
            series: [
              {
                name: 'Database',
                data: [
                  1.43,
                  1.37,
                  1.39,
                  1.32,
                  1.48,
                  1.43,
                  1.45,
                  1.42,
                  1.41,
                  1.38,
                  1.35,
                  1.41,
                  1.56,
                  1.4,
                  1.34,
                  1.26,
                  1.28,
                  1.47,
                  1.47,
                  1.28,
                  1.3,
                  1.36,
                  1.44,
                  1.45,
                  1.28,
                  1.28,
                  1.55,
                  1.22,
                  1.38,
                  1.35,
                  1.45
                ]
              },
              {
                name: 'Http',
                data: [
                  294.12,
                  286.57,
                  355.41,
                  343.88,
                  1677.74,
                  183.4,
                  208.42,
                  188.95,
                  212.19,
                  213.0,
                  190.07,
                  231.15,
                  432.09,
                  311.32,
                  214.08,
                  348.3,
                  329.42,
                  267.05,
                  261.85,
                  251.85,
                  268.27,
                  212.7,
                  232.7,
                  229.45,
                  222.01,
                  246.98,
                  236.55,
                  203.38,
                  227.47,
                  216.29,
                  421.77
                ]
              },
              {
                name: 'Cache',
                data: [
                  294.12,
                  286.57,
                  355.41,
                  343.88,
                  1677.74,
                  183.4,
                  208.42,
                  188.95,
                  212.19,
                  213.0,
                  190.07,
                  231.15,
                  432.09,
                  311.32,
                  214.08,
                  348.3,
                  329.42,
                  267.05,
                  261.85,
                  251.85,
                  268.27,
                  212.7,
                  232.7,
                  229.45,
                  222.01,
                  246.98,
                  236.55,
                  203.38,
                  227.47,
                  216.29,
                  421.77
                ]
              }
            ]
          }
        },
        {
          name: '响应时间&吞吐率',
          type: 'compose',
          xAxisFormat: 'hh:mm',
          option: {
            legend: {
              data: ['平均响应时间', '耗时排行']
            },
            color: ['#11B2FF', '#59D17C'],
            xAxis: {
              data: ['12:52', '12:53', '12:54', '12:55', '12:56', '12:57', '12:58', '12:59']
            },
            yAxis: [
              {
                show: true,
                name: '单位:(个)'
              }
            ],
            series: [
              {
                type: 'bar',
                name: '平均响应时间',
                data: [200, 400, 600, 859, 700, 500, 300, 100]
              },
              {
                name: '耗时排行',
                type: 'line',
                yAxisIndex: 0,
                data: [200, 300, 400, 400, 500, 700, 800, 300]
              }
            ]
          }
        },
        {
          name: '系统占比',
          type: 'pie',
          option: {
            legend: {
              data: [
                '图示1',
                '图示2',
                '图示3',
                '图示4',
                '图示5',
                '图示6',
                '图示7',
                '图示8',
                '图示9'
              ]
            },
            series: [
              {
                name: '终端分析111',
                data: [
                  {
                    name: '图示1',
                    value: 1500
                  },
                  {
                    name: '图示2',
                    value: 900
                  },
                  {
                    name: '图示3',
                    value: 800
                  },
                  {
                    name: '图示4',
                    value: 700
                  },
                  {
                    name: '图示5',
                    value: 600
                  },
                  {
                    name: '图示6',
                    value: 500
                  },
                  {
                    name: '图示7',
                    value: 400
                  },
                  {
                    name: '图示8',
                    value: 300
                  },
                  {
                    name: '图示9',
                    value: 200
                  }
                ]
              }
            ]
          }
        },
        {
          name: '固定数据占比',
          type: 'pie',
          colorSystem: 'alarm',
          option: {
            legend: {
              data: ['图示1', '图示2', '图示3', '图示4']
            },
            graphic: [
              {
                type: 'text',
                left: '38%',
                top: '45%',
                style: {
                  text: '总数',
                  textAlign: 'center',
                  fill: '#737A88',
                  height: 18,
                  fontSize: 14,
                  fontFamily: 'PingFangSC-Regular'
                }
              },
              {
                type: 'text',
                left: '36%',
                top: '50%',
                style: {
                  text: '8877',
                  textAlign: 'center',
                  fill: '#000000',
                  height: 18,
                  fontSize: 25,
                  fontFamily: 'PingFangSC-Regular'
                }
              }
            ],
            series: [
              {
                name: '终端分析111',
                radius: ['40%', '60%'],
                data: [
                  {
                    name: '图示1',
                    value: 50
                  },
                  {
                    name: '图示2',
                    value: 100
                  },
                  {
                    name: '图示3',
                    value: 350
                  },
                  {
                    name: '图示4',
                    value: 500
                  }
                ]
              }
            ]
          }
        },
        {
          name: '事务性能占比',
          type: 'bar',
          xAxisFormat: 'hh:mm',
          option: {
            legend: {
              data: ['数据库', '缓存', '网络']
            },
            xAxis: {
              data: ['12:52', '12:53', '12:54', '12:55', '12:56', '12:57', '12:58', '12:59']
            },
            yAxis: [
              {
                show: true,
                name: '单位:(ms)'
              },
              {
                show: true,
                name: '单位:(次)'
              }
            ],
            series: [
              {
                name: '数据库',
                yAxisIndex: 0,
                data: [200, 400, 600, 859, 700, 500, 300, 100]
              },
              {
                name: '缓存',
                yAxisIndex: 0,
                data: [700, 500, 300, 100, 200, 400, 600, 859]
              },
              {
                name: '网络',
                yAxisIndex: 1,
                data: [859, 700, 500, 300, 100, 200, 400, 600]
              }
            ]
          }
        }
      ]
    }
  },
  methods: {
    chartsresize() {
      this.$refs['pie'].forEach(item => item.resize())
      this.$refs['bar'].forEach(item => item.resize())
      this.$refs['horizontal-bar'].forEach(item => item.resize())
      this.$refs['line'].forEach(item => item.resize())
      this.$refs['line-area'].forEach(item => item.resize())
      this.$refs['compose'].forEach(item => item.resize())
    }
  }
}
</script>

<style lang="less" scoped>
.echarts-list {
  padding: 15px 0 0 0;

  .echarts-list-item {
    margin-bottom: 15px;
    display: inline-block;
    width: calc(50% - 7.5px);
    height: 420px;
    background: #fff;
    box-shadow: 0 6px 6px 0 rgba(143, 146, 150, 0.05);
    border-radius: 4px;

    &:nth-child(even) {
      margin-left: 15px;
    }

    .echarts-header {
      padding: 20px 20px 0 20px;
      display: flex;
      justify-content: space-between;

      .left,
      .right {
        display: flex;
        align-items: center;
      }

      .left {
        font-weight: 600;
        font-size: 16px;
        color: #1b1e23;
        letter-spacing: 0;
        //margin-left: 10px;
      }

      .right {
        cursor: pointer;
        color: #969ba4;

        span {
          font-weight: 400;
          letter-spacing: 0;
          font-size: 12px;
        }

        .iconfont {
          font-size: 12px;
          margin-left: 5px;
        }
      }
    }

    .echarts-content {
      width: 100%;
      height: calc(100% - 40px);
      padding: 0 10px 15px 10px;
    }
  }
}
</style> -->

<template>
  <div></div>
</template>