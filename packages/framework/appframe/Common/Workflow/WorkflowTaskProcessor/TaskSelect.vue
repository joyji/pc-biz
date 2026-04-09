<!--
 * @Author: rhuang
 * @Date: 2022-04-08 09:28:19
 * @LastEditTime: 2023-12-07 14:44:53
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: TaskSelect
-->
<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">

import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { Table, ConfigProvider, DataTable } from "@amix/components"

const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  procInstId: String,
  taskId: String,
  autoConfig: Boolean,
  onSelectRow: Function
})


const state = reactive({
  columns: [{
    className: 'ro-data-table-first-td',
    title: '序号',
    dataIndex: '__i',
    key: '__i',
    width: 60,
    sortCode: '0',
    customRender: ({text, record, index}) => (
            <div
                key="__i"
            >
                {index + 1}
            </div>
    )
  }, {
    title:'姓名',
    dataIndex: 'assigneeStr'
  }, {
    title:'节点',
    dataIndex: 'activityName'
  }],
  selectedRow: []
})

onMounted(() => {
  _this.$rest.get(`/workflow/process/allowBackActivitys/${props.procInstId}/${props.taskId}`,undefined,undefined,'workflow').then(res => {
    state.data = res || []
  })
})

const _onSelect = (keys,record) => {
  state.selectedRow = record[0]
  props.onSelectRow&&props.onSelectRow(record[0])
}
const render = () => {
  return (
    <DataTable
    dataFormId={'workflow-WorkFlowBackActivityList'}
    majorKey={'taskKey'}
    params={{taskId:props.taskId}}
    isModal={true}
    contextPath={'workflow'}
    pageSize={0}
    onSelectRow={_onSelect}
    />
    //   <ConfigProvider locale={zhCN}>
    //     <Table
    //       columns={state.columns}
    //       dataSource={state.data}
    //       rowSelection={{
    //         type:'radio',
    //         onSelect:_onSelect
    //       }}
    //       rowKey={'activityId'}
    //       pagination={false}
          
    //     />
    // </ConfigProvider>
    )
}
defineExpose({
  getSelectedRow:()=>state.selectedRow
})
</script>
<style lang="">

</style>
