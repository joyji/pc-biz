<template>
  <component :is='_renderImportEventConfig'></component>
</template>

<script lang="jsx" setup>
import ImportEventConfigDetail from './ImportEventConfigDetail.vue'
import { Upload } from '@amix/components';

const _this = getCurrentInstance().proxy
const props = defineProps({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '新增',
      onClick: addHFWConfig,
      type: 'primary',
      permissionCode: 'B480'
    },
    {
      name: '修改',
      onClick: updateHFWConfig,
      type: 'primary',
      permissionCode: 'B481'
    },
    {
      name: '删除',
      onClick: deleteImportEventConfig,
      type: 'primary',
      permissionCode: 'B482'
    }, {
      name: '导出清单',
      onClick: () => exportExcel(true),
      permissionCode: 'B484'
    },
    {
      name: '下载模板',
      onClick: downTemplate,
      permissionCode: 'B485'
    },]
  )
  _this.voList.addTemplate([
    <Upload
      name='批量导入'
      action={'/majorIssue/uploadConfigList'}
      onChange={Callback}
      permissionCode='B483'
    />
  ])
}
const Callback = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.voList.refresh()
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
    _this.voList.refresh()
  }
}
const dataReady = (voList) => {
};
const downTemplate = () => {
  _this.$rest.download('/majorIssue/downloadTemplate', 'get', {}, undefined, 'default', 'after')
}
const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll, '重大事项触发配置-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx')
}

const addHFWConfig = () => {
  todetail({ id: null })
}
const updateHFWConfig = () => {
  const row = _this.voList.getSelectedRows()[0]
  todetail(row)
}
const todetail = (record) => {
  _this.$openModal(<ImportEventConfigDetail />, {
    title: '新增修改弹窗',
    defaultButton: true,
    ...props,
    id: record.id,
    onOk: (modal, component) => {
      component.saveImportEventConfigDetail((errors, values) => {
        if (!errors) {
          modal.close()  // 请求成功处理
          tableRefresh()
        }
      })
    },
    refresh: () => {/* 保存后刷新处理 */ }
  })
}

const deleteImportEventConfig = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.sureDeleteData,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderImportEventConfig = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-KeyWordList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{}}
      autoScroll={true}
      pageSize={20}
    />
  )
}
</script>
