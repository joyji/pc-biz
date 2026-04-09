<template>
  <demo-sort>
    <basic />
  </demo-sort>
</template>
<script lang="jsx">
import CN from '../index.md';
import Basic from './Basic.vue';
import { defineComponent } from 'vue';

export default defineComponent({
  CN,
  components: {
    Basic,
  },
  setup() {
    return {};
  },
});
</script>