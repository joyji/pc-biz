<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
const {_prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({})

const state = reactive({
  option: {
    legend: {
      data: [
        langData.base.appframe.common.xinFu1,
        langData.base.appframe.common.xinFu7,
        langData.base.appframe.common.xinFu6,
        langData.base.appframe.common.xinFu8,
        langData.base.appframe.common.xinFu4,
        langData.base.appframe.common.xinFu2,
        langData.base.appframe.common.xinFu3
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
        '2017-01-23'
      ]
    },
    yAxis: [
      {
        show: true,
      }
    ],
    series: [
      {
        name: langData.base.appframe.common.xinFu1,
        data: [12, 34, 56, 78, 23, 45, 67, 89, 15, 37, 59, 71, 29, 41, 63, 85, 11, 33, 55, 77]
      },
      {
        name: langData.base.appframe.common.xinFu7,
        data: [87, 19, 40, 62, 84, 3, 25, 47, 69, 81, 17, 39, 61, 83, 5, 27]
      },
      {
        name: langData.base.appframe.common.xinFu6,
        data: [44, 66, 88, 14, 36, 50, 72, 28, 50, 74, 16, 38, 60, 82, 4, 26, 48]
      },
      {
        name: langData.base.appframe.common.xinFu8,
        data: [40, 62, 84, 4, 26, 48, 70, 92, 20, 42, 64, 86, 10, 32, 54, 76, 98, 22]
      },
      {
        name: langData.base.appframe.common.xinFu4,
        data: [7, 49, 71, 93, 17, 39, 61, 83, 3, 25, 47, 69, 81, 13, 35, 57, 79, 91, 19]
      },
      {
        name: langData.base.appframe.common.xinFu2,
        data: [0, 2, 24, 46, 68, 90, 12, 34, 56, 78, 20, 42, 64, 86, 14, 36, 58, 82, 4, 26]
      },
      {
        name: langData.base.appframe.common.xinFu3,
        data: [11, 33, 55, 77, 99, 21, 43, 65, 87, 13, 35, 57, 79, 9, 23]
      }
    ]
  }
})


onMounted(() => {

})


const render = () => {
  const prefix = _prefix
  return (
      <div className={`${prefix}-hisAssetAllocation`}>
        <div
            className={`${prefix}-hisAssetAllocation-header`}>{langData.base.appframe.common.historicalAssetsDistribution}
        </div>
        <div style={{height: '400px'}}>
          <LineArea option={state.option}/>
        </div>
      </div>
  )
}
</script>

<style lang="less">
@import "./style/index.less";
</style>
