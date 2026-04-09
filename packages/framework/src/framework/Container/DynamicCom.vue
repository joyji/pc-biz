<template>
  <component :is='com()' :param="props.param" :refresh="props.refresh"/>
</template>
<script setup>
import {defineAsyncComponent, defineProps} from 'vue';
import { Iframe } from "@amix/components"

const props = defineProps({
  comUrl: {
    type: String,
    default: '',
    required: true
  },
  refresh: {
    type: Boolean,
    default: false
  },
  param: {
    type: Object,
    default: () => {}
  }
})

const loading = ref(true)

const com = () => {
  const url = props.comUrl?.replace(/\r\n/g, '')
  if (props?.param?.container === "iframe") {
    return Iframe
  }
  const getCom = () => import(/* @vite-ignore */'../../../app/' + url)
      .catch(() => import(/* @vite-ignore */'../../../appframe/' + url)
          .catch(err => {
            console.log(err);
            throw err;
          })
          .catch(() => import(/* @vite-ignore */'../Container/NotFound')))
  const dynamicComponent = defineAsyncComponent(() => {
    return getCom().then(result => {
      loading.value = false
      return result.default
    }).catch(() => {
      console.error('Failed to load component for URL:', url);
    })
  })
  return dynamicComponent
}
</script>
