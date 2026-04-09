<template>
  <component :is="render" />
</template>
<script setup lang="jsx">
import { AutoTooltip, Icon, Tooltip } from '@amix/components';
import { nextTick, onMounted, reactive } from 'vue';

const footerRef = ref(null)
const props = defineProps({
  url: {
    type: String
  },
  param: {
    type: String,
    default: {}
  },
  legend: {
    type: String
  },
  key: {
    type: String
  },
  columns: {
    type: Array
  },
  dataSource: {
    type: Array
  }
})

const state = reactive({
  columns: props.columns || [],
  dataSource: props.dataSource || [],
  show: false,
})

watch(
  () => props.dataSource,
  (newDataSource, oldDataSource) => {
    state.dataSource = newDataSource;
  },
  {
    deep: true, // 启用深度监听  
    immediate: false // 是否立即执行一次回调，默认为false  
  }
)

const doOperate = () => {
  state.show = !state.show;
  if (!state.show) {
    nextTick(() => {
      footerRef._value.scrollIntoView({
        behavior: "smooth",
        block: 'center',
        inline: 'center'
      });
    })
  }
}
const render = () => {
  return <div class="tableComp" key={props.key}>
    <div class="tableComp-header">
      <Icon type="gy-change" style={{ color: "#ccc", fontSize: '18px', paddingTop: '1px' }} /><div class="tableComp-header-title">{props.legend}</div>
      {state.dataSource.length?<div style={{ marginTop: '7px', marginLeft: '6px' }}><div class="homeTask-count">{state.dataSource.length}</div></div>:''}
    </div>
    <div class="custom-table">
      <Table
        columns={state.columns}
        dataSource={state.show ? state.dataSource : (state.dataSource.length <= 5 ? state.dataSource : state.dataSource.slice(0, 5))}
        pagination={false}
      />
    </div>
    <div class="tableComp-footer" style={{ visibility: state.dataSource.length <= 5 ? 'hidden' : 'visible' ,height:state.dataSource.length <= 5 ? '16px' : '39px'}}>
      <div class="tableComp-footer-btn" ref={footerRef} onClick={doOperate}>{state.show ? '收起' : '更多'}&nbsp;{state.show ? <Icon type="gy-pull-up" /> : <Icon type="gy-drop-down" />}</div>
    </div>
  </div>

}
</script>
<style lang="less">
@import url(./style/index.less);
.ant-table{
  .ant-empty-image{
    display: none;
    
  }
  p{
      margin-bottom: unset;
    }
}
</style>
