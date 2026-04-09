<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import ResourceList from '../../../../../System/Workflow/Resources/ResourceList'

const props = defineProps({
  modelKey: String
})

const render = () => {
  const {modelKey} = props
  return (
      <>
        <ResourceList procDefKey={modelKey} hideOnSinglePage noCard/>
      </>
  )
}

</script>
