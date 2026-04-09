<!--
 * @Author: xhan4
 * @Date: 2022-05-10 10:44:14
 * @LastEditTime: 2022-05-10 10:53:39
 * @LastEditors: xhan4
 * @Description: RecoverPermission
-->
<template>
  <component :is="_renderRecoverPermission"/>
</template>

<script lang="jsx" setup>
import {Checkbox} from 'ant-design-vue'

const props = defineProps({
  params: Object
})

const state = reactive({
  permission: []
})

const onChange = (checkedValues) => {
  state.permission = checkedValues
}

const RecoverSave = (cb) => {
  const dataOptions = []
  dataOptions.push({shareId: props.params.shareId})
  dataOptions.push({permission: state.permission})
  cb(true, dataOptions)
}

const _renderRecoverPermission = () => {
  const trueOption = [
    {label: '可读', value: 'R', disabled: true},
    {label: '可编辑', value: 'U', disabled: true},
    {label: '可删除', value: 'D', disabled: true},
    {label: '可共享', value: 'S', disabled: true}
  ]
  const prePermissionArr = props.params.prePermission.split('')
  if (prePermissionArr.length !== 0) {
    for (let i = 0; i < trueOption.length; i++) {
      for (let j = 0; j < prePermissionArr.length; j++) {
        if (trueOption[i].value === prePermissionArr[j].toUpperCase()) {
          trueOption[i].disabled = false
        }
      }
    }
  }
  return (
      <div>
        <Checkbox.Group
            options={trueOption}
            onChange={onChange}
            value={state.permission}
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
