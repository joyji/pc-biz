<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>
import { Tabs } from '@amix/components';
import DocWithTrap from './DocWithTrap.vue';
import DocWithoutTrap from './DocWithoutTrap.vue';

const render = () => {
  return (
   <Tabs>
    <Tabs.TabPane key={'1'}tab={'文档坑列表'}>
      <DocWithTrap/>
    </Tabs.TabPane>
    <Tabs.TabPane key={'2'}tab={'普通附件列表'}>
      <DocWithoutTrap/>

    </Tabs.TabPane>

   </Tabs>
  )
}

</script>
<style lang="less"></style>