<template>
  <demo-sort>
    <basic />
    <static />
  </demo-sort>
   <icon-list/>
</template>

<script lang="ts">
import Basic from './basic.vue';
import Static from './static.vue';
import IconList from './iconList.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';
export default defineComponent({
  CN,
  components: {
    Basic,
    Static,
    IconList
  },
});
</script>
<style lang="less">
    @import url('./index.less');
</style>
