<!--
 * @Author: xhan4
 * @Date: 2022-05-20 10:00:43
 * @LastEditTime: 2022-05-20 15:02:54
 * @LastEditors: xhan4
 * @Description:ParamTab
-->
<template>
  <component :is='_renderParamTab'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import ParamItemList from './ParamItemList'
import ParamInfo from './ParamInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String
})
const attrs = useAttrs()
const state = reactive({})

const _renderParamTab = () => {
  const tabsOptions = [
    {
      tab: langData.base.appframe.system.parameterEntry,
      key: 'paramItemList',
      content: <ParamItemList {...props} {...attrs} paramCode={props.paramCode}/>
    },
    {
      tab: langData.base.appframe.system.basicInformation,
      key: 'paramInfo',
      content: <ParamInfo paramCode={props.paramCode}/>
    }
  ]
  return (
      <div>
        <Tabs key={props.paramCode} options={tabsOptions}/>
      </div>
  )
}

</script>
<style lang='less'>

</style>
