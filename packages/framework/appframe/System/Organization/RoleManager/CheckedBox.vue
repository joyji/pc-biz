<!--
 * @Author: xhan4
 * @Date: 2022-05-09 16:23:09
 * @LastEditTime: 2022-05-10 17:16:43
 * @LastEditors: xhan4
 * @Description: CheckedBox
-->
<template>
  <component :is="_renderCheckedBox"/>
</template>

<script lang="jsx" setup>
import {Checkbox} from 'ant-design-vue'

const props = defineProps({
  checkedV: Array,
  indeterminate: [String, Boolean],
  upCheckedValues: Function
})
const _handleCheckChange = (curV, preV) => {
  props.upCheckedValues && props.upCheckedValues(curV, preV)
}
const _renderCheckedBox = () => {
  return (
      <Checkbox.Group
          value={props.checkedV}
          onChange={(cur) => _handleCheckChange(cur, props.checkedV)}
      >
        <Checkbox value="c" indeterminate={props.indeterminate.includes('c')}>新增</Checkbox>
        <Checkbox value="r" indeterminate={props.indeterminate.includes('r')}>查看</Checkbox>
        <Checkbox value="u" indeterminate={props.indeterminate.includes('u')}>修改</Checkbox>
        <Checkbox value="d" indeterminate={props.indeterminate.includes('d')}>删除</Checkbox>
        <Checkbox value="i" indeterminate={props.indeterminate.includes('i')}>invoke</Checkbox>
      </Checkbox.Group>
  )
}
</script>
<style lang="less">

</style>
