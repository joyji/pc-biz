<!--
 * @Author: xhan4
 * @Date: 2022-05-10 10:54:58
 * @LastEditTime: 2022-05-10 11:09:43
 * @LastEditors: xhan4
 * @Description: RecoverContent
-->
<template>
  <component :is="_renderRecoverContent"/>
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
  dataOptions.push({permission: state.permission})
  dataOptions.push({shareIds: props.params.shareIds})
  cb(true, dataOptions)
}

const _renderRecoverContent = () => {
  const trueOption = []
  if (props.params.perm.indexOf('r') !== -1) {
    trueOption.push({label: '查看', value: 'R'})
  }
  if (props.params.perm.indexOf('u') !== -1) {
    trueOption.push({label: '编辑', value: 'U'})
  }
  if (props.params.perm.indexOf('s') !== -1) {
    trueOption.push({label: '共享', value: 'S'})
  }
  return (
      <div>
        <Checkbox.Group options={trueOption}
                        onChange={onChange}
                        value={state.permission}
        />
      </div>
  )
}
</script>
<style lang="less">

</style>
