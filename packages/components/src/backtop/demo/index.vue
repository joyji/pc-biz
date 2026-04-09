<template>
    <demo-sort>
      <back/>
    </demo-sort>
</template>
<script lang="jsx">
import Back from './back.vue'
import CN from '../index.md';
import { defineComponent } from 'vue';
export default defineComponent({
  CN,
  components: {
    Back,
  },
  setup() {
    return {};
  },
});
</script>