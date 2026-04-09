<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import ParamsList from '../../../../../System/Workflow/Resources/ParamsList'

const props = defineProps({
  modelKey: String
})

const render = () => {
  const {modelKey} = props
  return (
      <>
        <ParamsList procDefKey={modelKey} hideOnSinglePage noCard/>
      </>
  )
}

</script>
