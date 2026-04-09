<template>
  <component :is="_renderFormGroupTemplate" />
</template>
<script setup lang="jsx">
import { resolveInnerComponent } from '../../utils/resolveComponent';
import { Fieldset } from '../index'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  groups: Object,
  group: String,
  groupTemplates: Object,
  initialValue: Object,
  legend: String
})
const display = computed(() => {
  return props.groups[props.group].filter((item) => item.elementUIHint.visible)
    .length !== 0
    ? ''
    : 'none'
})
const template = computed(() => {
  return (
      props.groupTemplates[props.group] ||
      props.groupTemplates[props.group.split(':')[0]]
  )
})
const _renderFormGroupTemplate = () => {
  const groupData = props.groups[props.group]
  const Com =
    typeof template.value === 'function' ? template.value(groupData, props.initialValue) : template.value
  return (
    <Fieldset
      expanded
      legend={props.legend || props.group.split(':')[1] || props.group}
      id={props.group}
      key={props.group}
      style={{ display: display.value }}
    >
      <div
        class={`${_prefix}-info-container ${_prefix}-info-ctaTable`}
      >
        {/* <Com group={groupData} data={props.initialValue} /> */}
        {
          resolveInnerComponent(Com,{
            group: groupData,
            data: props.initialValue
          })
        }
      </div>
    </Fieldset>
  )
}
</script>
<style lang="less">
</style>
