<!--
 * @Author: rhuang
 * @Date: 2022-04-08 14:43:17
 * @LastEditTime: 2023-12-07 14:46:59
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: TaskSelectForJump
-->
<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { Table, ConfigProvider } from "@amix/components"

const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  procInstId: String,
  autoConfig: Boolean,
  onSelectRow: Function
})
const state = reactive({
  data: [],
  columns: [{
    className: 'ro-data-table-first-td',
    title: '',
    dataIndex: '__i',
    key: '__i',
    width: 40,
    sortCode: '0',
    render: (text, record, index) => (
            <div
                key="__i"
            >
                {index + 1}
            </div>
    )
  }, {
    title: langData.base.appframe.common.StageName,
    dataIndex: 'name'
  }, {
    title: langData.base.appframe.common.handler,
    dataIndex: 'assignee'
  }],
  rowSelection: {
    onSelect: _onSelect,
    type: 'radio'
  },
  selectedRows: []

})
onMounted(() => {
  _this.$rest.get(`/workflow/process/forwardActivityTask/${procInstId}`).then(res => {
    state.data = restructureData(res) || []
  })
})
const restructureData = (data) => {
  const newdata = data.map(item => {
    const assi = item.candidateGroupIdExpressions.reduce((total, cur, index) => {
      return total = total + `${index > 0 ? ', ' : ''}` + cur.expressionText
    }, [])
    return {
      key: item.key,
      name: item.nameExpression.expressionText,
      assignee: assi || item.assigneeExpression.expressionText
    }
  })
  return newdata
}
const _onSelect = (e, record) => {
  state.selectedRows = [record]

  if (props.autoConfig) {
    const selectedRecord = record.children
      ? state.data.filter(item => item.name === record.children[2])
      : record
    props.onSelectRow && props.onSelectRow([].concat(selectedRecord))
  } else {
    props.onSelectRow && props.onSelectRow([], [record])
  }
}
const _renderTableRow = (row) => {
  const children = row.children
  const record = children[0].props.record
  const selected = state.selectedRows.includes(record)
  const className = selected
    ? `ant-table-row  ant-table-row-level-0 ${_prefix}-data-table-row-selected`
    : 'ant-table-row  ant-table-row-level-0'
  return (
            <tr
                {...row}
                style={{ display: record.__hidden ? 'none' : '' }}
                class={className}
                onClick={(e) => _onSelect(e, record)}
            >
                {children}
            </tr>
  )
}
const _renderTableCell = (cell) => {
  const realCell = cell.children[2]
  if (props.autoConfig) {
    return (
                <td {...cell} onClick={(e) => _onSelect(e, cell)}>
                    {realCell}
                </td>
    )
  } else {
    const cellProps = realCell.props
    const record = cellProps && cellProps.record
    return (
                <td {...cell} onClick={(e) => _onSelect(e, record)}>
                    {cell.children}
                </td>
    )
  }
}

const render = () => {
  return (
            <ConfigProvider locale={zhCN}>
                <Table
                    components={{ body: { row: _renderTableRow, cell: _renderTableCell } }}
                    columns={state.columns}
                    dataSource={state.data}
                    rowKey="id"
                />
            </ConfigProvider>)
}

</script>
<style lang="">

</style>
