<template>
  <demo-sort>
    <basic />
  </demo-sort>
</template>
<script lang="jsx">
import Basic from './Basic.vue';
import CN from '../index.md';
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