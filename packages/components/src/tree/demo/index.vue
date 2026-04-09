<template>
  <demo-sort>
    <basic />
    <show-line />
    <checkable />
  </demo-sort>
</template>
<script lang="jsx">
import Basic from './Basic.vue';
import ShowLine from './ShowLine.vue';
import Checkable from './Checkable.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';

export default defineComponent({
  CN,
  components: {
    Basic,
    ShowLine,
    Checkable,
  },
  setup() {
    return {};
  },
});
</script>