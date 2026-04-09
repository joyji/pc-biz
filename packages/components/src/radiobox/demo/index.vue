<template>
  <demo-sort :cols="2">
    <basic />
  </demo-sort>
</template>

<script lang="ts">
import Basic from './Basic.vue';
import CN from './../index.md';
import { defineComponent } from 'vue';
export default defineComponent({
  CN,
  components: {
    Basic,
  },
});
</script>
