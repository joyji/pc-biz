<template>
  <demo-sort>
    <basic />
    <read />
  </demo-sort>
</template>
<script lang="jsx">
import Basic from './Basic.vue';
import Read from './Read.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';

export default defineComponent({
  CN,
  components: {
    Basic,
    Read
  },
  setup() {
    return {};
  },
});
</script>