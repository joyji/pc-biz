<!--
 * @Author: xhan4
 * @Date: 2022-05-19 17:52:08
 * @LastEditTime: 2022-05-19 17:54:55
 * @LastEditors: xhan4
 * @Description: DictTab
-->
<template>
  <component :is='_renderDictTab'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import DictItemList from './DictItemList'
import DictInfo from './DictInfo'

const props = defineProps({
  dictCode: String
})
const attrs = useAttrs()
const _renderDictTab = () => {
  const tabsOptions = [
    {
      tab: langData.base.appframe.system.dictionaryEntry,
      key: 'dictItemList',
      content: <DictItemList {...props} {...attrs} dictCode={props.dictCode}/>
    },
    {
      tab: langData.base.appframe.system.basicInformation,
      key: 'dictInfo',
      content: <DictInfo {...props} {...attrs} dictCode={props.dictCode}/>
    }
  ]
  return (
      <div>
        <Tabs options={tabsOptions}/>
      </div>
  )
}
</script>
<style lang='less'>

</style>
