<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {cache} from '@amix/tools';

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});


const render = () => {
  const {name} = cache.getUser();
  return <div class='comfile-cta'>
    <span class='comfile-cta-company'>{langData.base.appframe.common.company}</span>
    <span class='comfile-cta-welcome'>
      <span class='comfile-cta-welcome-name'>{name}</span>
      {langData.base.appframe.common.system}
    </span>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';

</style>
