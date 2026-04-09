<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {Tabs} from 'ant-design-vue';

import ApiMonitorMetrics from './ApiMonitorMetrics';
import ApiLog from './ApiLog';
import ApiOnline from './ApiOnline'

const {TabPane} = Tabs;
const attrs = useAttrs();

const props = defineProps(["prefix"])
const _this = getCurrentInstance().proxy;

const state = reactive({});

const widthChange = (width, height) => {
  _this.apiLog && _this.apiLog.widthChange(width, height);
  _this.apiOnline && _this.apiOnline.widthChange(width, height);
}

const render = () => {
  const {
    prefix = 'ro'
  } = props;
  return <div class={`${prefix}-restfulapi`}>
    <Tabs defaultActiveKey="1">
      <TabPane key="reflect" tab="Restful Api Reflect">
        <ApiOnline ref={instance => _this.apiOnline = instance}/>
      </TabPane>
      <TabPane key="monitor" tab='Restful Api Monitor'>
        <ApiMonitorMetrics/>
      </TabPane>
      <TabPane key="log" tab='Restful Api Log'>
        <ApiLog ref={instance => _this.apiLog = instance}/>
      </TabPane>
    </Tabs>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';
</style>
