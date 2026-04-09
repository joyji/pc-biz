<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Tabs} from '@amix/components'
import ContractList from './ContractList';
import FileList from './FileList';
const TabPane = Tabs.TabPane
const props = defineProps({})

const state = reactive({})

onMounted(() => {
})

const render = () => {
  return (<Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab="按文件" key="1">
          <FileList />
        </TabPane>
        <TabPane tab="按合同" key="2">
          <ContractList />
        </TabPane>
      </Tabs>);
}
</script>

<style lang="less"> 

</style>
