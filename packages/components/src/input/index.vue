<template>
    <component :is="_renderInput" />
</template>
<script setup lang="jsx">
import { Input } from 'ant-design-vue'

const COMPONENT_NAME = 'RoInput'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, _prefix } = inject('GLOBAL_CONFIG', {})
const attrs = useAttrs()

const _renderInput = () => {
  return (
        <Input
            {...attrs}
            class={`${attrs?.className} ${_prefix}-input-${layoutSize}`}
            placeholder={attrs?.placeholder || '请输入'}
            autoComplete={false}
        />
  )
}
</script>
