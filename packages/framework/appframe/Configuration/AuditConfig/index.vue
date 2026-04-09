<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import DataAuditConfig from './DataAuditConfig'
import BehaviorAuditConfig from './BehaviorAuditConfig'


let _this  = getCurrentInstance().proxy
const tabsOptions = [
  {
    tab: langData.base.appframe.audit.dataAuditConfiguration,
    key: 'one',
    content: <DataAuditConfig/>
  },
  {
    tab: langData.base.appframe.audit.behaviorAuditConfiguration,
    key: 'two',
    content: <BehaviorAuditConfig/>
  }
]

const render = () => {
  return (
      <div>
        <Tabs options={tabsOptions}/>
      </div>
  )
}
</script>

<style lang='less'>
</style>
