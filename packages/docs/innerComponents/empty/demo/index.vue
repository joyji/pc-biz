<template>
  <demo-sort :cols="1">
    <basic />
    <simple />
    <customize />
    <config-provider />
    <description />
  </demo-sort>
</template>
<script lang="ts">
import Basic from './basic.vue';
import Simple from './simple.vue';
import Customize from './customize.vue';
import ConfigProvider from './config-provider.vue';
import Description from './description.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';
export default defineComponent({
  CN,
  components: {
    Basic,
    Simple,
    Customize,
    ConfigProvider,
    Description,
  },
  setup() {
    return {};
  },
});
</script>
