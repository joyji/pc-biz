<template>
    <component :is="_renderAddressPicker" />
</template>
<script setup lang="jsx">
import AddressPickerP from './addressparent/AddressPickerP'
import AddressPickerB from './addressbody/AddressPickerB'

const COMPONENT_NAME = 'RoAddressPicker'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  disabledcontainer: [String, Boolean],
  id: String,
  reading: Boolean,
  readOnly: Boolean,
  item: Object,
  isTable: Boolean,
  valuenullholder: String,
  onChange: Function,
  value: String,
  joint:  {
    type: Boolean,
    default: true
  },
  disableSearch: Boolean,
  dictCode: String,
  setFormState: Function,
})
const attrs = useAttrs()
const _renderAddressPicker = () => {
  if (props.disabledcontainer) {
    return <AddressPickerP {...props} {...attrs}/>
  }
  return <AddressPickerB {...props} {...attrs}/>
}
</script>
<style lang="less">

</style>
