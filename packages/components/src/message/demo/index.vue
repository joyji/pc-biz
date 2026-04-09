<template>
  <demo-sort>
    <Hook />
    <info />
    <duration />
    <other />
    <loading />
    <thenable />
    <update />
    <customStyleVue />
  </demo-sort>
</template>
<script lang="ts">
import Info from './info.vue';
import Other from './other.vue';
import Duration from './duration.vue';
import Loading from './loading.vue';
import Thenable from './thenable.vue';
import Update from './update.vue';
import customStyleVue from './custom-style.vue';
import CN from '../index.md';
import { defineComponent } from 'vue';
import Hook from './hook.vue';
export default defineComponent({
  CN,
  components: {
    Info,
    Other,
    Duration,
    Loading,
    Thenable,
    Update,
    customStyleVue,
    Hook,
  },
  setup() {
    return {};
  },
});
</script>
