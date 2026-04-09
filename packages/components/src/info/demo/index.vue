<template>
  <demo-sort :cols="1">
    <Basic />
  </demo-sort>
</template>

<script lang="ts">
/* eslint-disable @typescript-eslint/no-unused-vars */
import Basic from './basic.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';

export default defineComponent({
  CN,
  US: CN,
  components: {
    Basic
  },
});
</script>
