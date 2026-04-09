<template>
    <component :is="_renderCheckBoxGroup" />
</template>

<script setup lang="jsx">
import { Checkbox } from 'ant-design-vue'
const CheckboxGroup = Checkbox.Group

const props = defineProps({
  optionField: {
    type: String,
    default: 'code'
  },
  optionName: {
    type: String,
    default: 'name'
  },
  value: String,
  reading: Boolean,
  optionDisabled: Boolean,
  onChange: Function
})
const attrs = useAttrs()
const state = reactive({
  value: props.value
})

const dataFormat = (data) => {
  let newData = []
  if (data && data[0] instanceof Object) {
    data.forEach((item) => {
      const newItem = {
        label: item[props.optionName],
        value: item[props.optionField]
      }
      if (props.optionDisabled && props.optionDisabled.includes(item[props.optionField])) {
        newItem.disabled = true
      }
      newData.push(newItem)
    })
  } else {
    newData = [...(data || [])]
  }
  return newData
}

let checkboxGroupThis = {}
checkboxGroupThis.options = dataFormat(props.options)

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) { state.value = newValue }
  }
)

const handleGroupChange = (value) => {
  state.value = value
  props.onChange && props.onChange(value)
}
const _renderCheckBoxGroup = () => {
  if (props.reading) {
    return (
        <div>{state.value && state.value.toString()}</div>
    )
  }
  return (
      <CheckboxGroup
        {...props}
        {...attrs}
        value={state.value}
        options={checkboxGroupThis.options}
        onChange={handleGroupChange}
      />
  )
}
</script>

<style lang="less">

</style>
