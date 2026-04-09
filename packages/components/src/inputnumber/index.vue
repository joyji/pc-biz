<template>
    <component :is="_renderInputNumber" />
</template>
<script setup lang="jsx">
import { InputNumber } from 'ant-design-vue'

const COMPONENT_NAME = 'RoInputNumber'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, _prefix } = inject('GLOBAL_CONFIG', {})

const attrs = useAttrs()

const _renderInputNumber = () => {
  return (
        <InputNumber
            {...attrs}
            class={`${attrs?.className} ${_prefix}-input-${layoutSize}`}
            placeholder={attrs?.placeholder || '请输入'}
            disabled={attrs?.readOnly}
        />
  )
}
</script>
