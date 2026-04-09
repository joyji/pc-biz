<!--
 * @Author: rhuang
 * @Date: 2022-03-03 09:43:56
 * @LastEditTime: 2023-12-07 18:31:22
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->

<template>
  <DataTable
      :formReady="formReady"
      :params="{code: 'BeanPersonList'}"
      dataFormId="demo-BeanPersonList"
      majorKey="id"
      sortName="test"
  >
    <template #buttons="{selectedRows}">
      <!-- 这里放置具体的插槽内容 -->
      <Button :disabled="selectedRows.length === 0">条件控制点击</Button>
      <Button v-if="selectedRows.length > 0">条件控制可见</Button>
      <Upload
          name="批量导入"
          buttonType
          action="/workflow/design/fileUploadAdd"
          multiple
          @change="()=>{}"
      />
    </template>
    <template #bodyCell="{text, record, index, column}">
      <template v-if="column.key === 'id'">
        <a>
          {{ record.id }}
        </a>
      </template>
    </template>
    <template #headerCell="{title, column}">
      <template v-if="column.key === 'id'">
        <a>111</a>
      </template>
    </template>
  </DataTable>
</template>
<script lang="jsx" setup>
import { Button } from '@amix/components';
const {proxy} = getCurrentInstance()
const _this = proxy
const formReady = (table) => {
  _this.table = table
  table.setColumnTemplate('name', (text) => <a>{text}</a>)
  // table.setColumnVisible('code', false)
  table.setBtnGroupAlign('right')
  table.addButton([{
    group: 'add',
    onClick: (e, {setLoading}) => setLoading(true),
    show: ({selectedRows}) => selectedRows.length !== 0
  }, {
    group: 'edit'
  }, {
    group: 'info'
  }, {
    group: 'delete',
  }, {
    group: 'import'
  }, {
    group: 'export'
  }])
}
</script>
<style lang="">

</style>
