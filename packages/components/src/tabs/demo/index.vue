<template>
  <demo-sort>
    <basic />
    <type />
  </demo-sort>
</template>
<script lang="jsx">
import Basic from './Basic.vue';
import Type from './Type.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';

export default defineComponent({
  CN,
  components: {
    Basic,
    Type,
  },
  setup() {
    return {};
  },
});
</script>