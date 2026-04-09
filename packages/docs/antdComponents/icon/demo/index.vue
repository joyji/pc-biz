<template>
  <icon-display />
  <demo-sort>
    <basic />
    <twotone />
    <custom />
    <iconfont />
  </demo-sort>
</template>

<script lang="ts">
import IconDisplay from '../../../src/theme/template/IconDisplay';
import Basic from './basic.vue';
import Custom from './custom.vue';
import Iconfont from './iconfont.vue';
import Twotone from './two-tone.vue';

import CN from '../index.md';
import { defineComponent } from 'vue';
export default defineComponent({
  CN,
  components: {
    IconDisplay,
    Basic,
    Custom,
    Iconfont,
    Twotone,
  },
});
</script>
