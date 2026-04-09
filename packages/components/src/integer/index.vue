<template>
    <component :is="_renderInteger" />
</template>
<script setup lang="jsx">
import NumberInput from '../numberInput';

const COMPONENT_NAME = 'RoInteger'
defineOptions({
  name: COMPONENT_NAME,
})

const attrs = useAttrs()

const _renderInteger = () => {
  return (
        <NumberInput
            {...attrs}
            decimalDigits={0}
        />
  )
}
</script>
