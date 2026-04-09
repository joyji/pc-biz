<template>
  <component :is="_renderRoEasyTable"/>
</template>

<script setup lang="jsx">
import {Table} from 'ant-design-vue'

const props = defineProps({
  columns: Array,
  dataSource: Object
})
const attrs = useAttrs()
const state = reactive({
  columns: props.columns,
  dataSource: props.dataSource
})

watch(
    () => [props.columns, props.dataSource],
    ([newClumns, newDataSource], [oldClumns, oldDataSource]) => {
      if (newClumns !== oldClumns) {
        state.columns = newClumns
      }
      if (newDataSource !== oldDataSource) {
        state.dataSource = newDataSource
      }
    }
)

const _renderRoEasyTable = () => {
  return (
      <Table
          bordered
          {...props}
          {...attrs}
          columns={state.columns}
          dataSource={state.dataSource}
      />
  )
}
</script>

<style lang="less">

</style>
