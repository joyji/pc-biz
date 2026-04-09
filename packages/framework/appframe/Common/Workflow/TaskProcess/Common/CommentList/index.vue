<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ApprovalProcess from './approvalprocess';

const props = defineProps({
  param: Object,
  header: String
})

const render = () => {
  return (
      <ApprovalProcess
          params={props.param.procId}
          header={props.header}
      />
  )
}
</script>
<style lang="">

</style>
