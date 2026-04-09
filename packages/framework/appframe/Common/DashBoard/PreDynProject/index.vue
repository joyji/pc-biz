<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const data = [
  {genre: 'Sports', sold: 275, income: '2300'},
  {genre: 'Strategy', sold: 115, income: '667'},
  {genre: 'Action', sold: 120, income: '982'},
  {genre: 'Shooter', sold: 350, income: '5271'},
  {genre: 'Other', sold: 150, income: '3710'}
];

const option = {
  legend: {
    data: ['document（ms）']
  },
  xAxis: {
    // name: 'ms',
    data: [
      'Sports',
      'Strategy',
      'Action',
      'Shooter',
      'Other'
    ]
  },
  yAxis: [
    {
      show: true
    }
  ],
  series: [
    {
      data: [
        275,
        115,
        120,
        350,
        150
      ]
    }
  ]
}

const props = defineProps(["prefix"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  loading: false
});

onMounted(() => {
})

const render = () => {
  const prefix = 'ro'
  return <div class={`${prefix}-predynpro`}>
    <Spin spinning={state.loading}>
      <div class={`${prefix}-predynpro-header`}>{langData.base.appframe.common.barGraph}</div>
      <div style={{height: '420px'}}>
        <Bar option={option}/>
      </div>
    </Spin>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';

</style>
