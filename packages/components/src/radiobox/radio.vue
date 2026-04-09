<template>
    <component :is ="_renderRadio" />
</template>
<script setup lang="jsx">
import { Radio } from 'ant-design-vue'
const props = defineProps({
  enableCancel: {
    type: Boolean
  },
  style: Object,
  readOnly: Boolean,
  disabled: Boolean,
  label: String,
  onChange: Function
})
const attrs = useAttrs()
const state = reactive({
  value: props.value
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      state.value = newValue
    }
  }
)

const handleChange = () => {
  if (props.enableCancel) {
    state.value = !state.value
    props.onChange && props.onChange(!state.value)
  } else {
    state.value = true
    props.onChange && props.onChange(true)
  }
}
const _renderRadio = () => {
  return (
      <Radio
        {...props}
        {...attrs}
        style={props.style || null}
        onClick={handleChange}
        value={state.value}
        disabled={props.readOnly || props.disabled}
      >
        {props.label}
      </Radio>
  )
}
</script>
<style lang="less">

</style>
