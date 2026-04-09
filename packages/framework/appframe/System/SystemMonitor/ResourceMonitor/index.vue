<!--
 * @Author: xhan4
 * @Date: 2022-05-20 10:25:57
 * @LastEditTime: 2022-05-20 17:42:08
 * @LastEditors: xhan4
 * @Description: ResourceMonitor
-->
<template>
  <component :is='render'></component>
</template>

<script lang='jsx' setup>
// import Actuator from '../Actuator' todo


let _this  = getCurrentInstance().proxy
const TabPane = Tabs.TabPane
const render = () => {
  return (
      <Tabs defaultActiveKey='actuator'>
        <TabPane tab={langData.base.appframe.system.monitoring} key='actuator'><Actuator/></TabPane>
        <TabPane tab={langData.base.appframe.system.monitoring} key='metrics'>Content of Tab Pane 2</TabPane>
        <TabPane tab={langData.base.appframe.system.databaseConnectionPool} key='dbpool'>
          <Iframe url={_this.$rest.getRequestURL('/druid/index.html')}></Iframe>
        </TabPane>
      </Tabs>
  )
}
</script>
<style lang='less'>

</style>
