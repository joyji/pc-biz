<template>
  <component :is='_renderHFWConfig'></component>
</template>

<script lang="jsx" setup>
import HFWRiskConfigDetail from './HFWRiskConfigDetail.vue'
import { Upload } from '@amix/components';

const _this = getCurrentInstance().proxy

const props = defineProps({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '新增',
      onClick: addHFWCongif,
      type: 'primary',
      permissionCode: 'B474'
    },
    {
      name: '修改',
      selectBind: true,
      onClick: updateHFWConfig,
      type: 'primary',
      permissionCode: 'B475'
    },
    {
      name: '删除',
      selectBind: true,
      onClick: deleteHFWConfig,
      type: 'primary',
      permissionCode: 'B476'
    }, {
      name: '导出清单',
      onClick: () => exportExcel(true),
      permissionCode: 'B478'
    },
    {
      name: '下载模板',
      onClick: downTemplate,
      permissionCode: 'B479'
    },]

  )
  _this.voList.addTemplate([
    <Upload
      name='批量导入'
      action={'/hfw/uploadConfigList'}
      onChange={Callback}
      permissionCode='B477'
    />
  ])
}
const downTemplate = () => {
  _this.$rest.download('/hfw/downloadTemplate', 'get', {}, undefined, 'default', 'after')
}
const updateHFWConfig = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  toDetail(selectedRows[0])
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
const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll,'汇法网风险配置-'+_this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'.xlsx')
  // _this.$rest.download('/hfw/exportHfwConfig', 'post', {}, undefined, 'default', 'after');
}

const addHFWCongif = () => {
  toDetail({ id: null })
}


const toDetail = (record) => {
  _this.$openModal(<HFWRiskConfigDetail />, {
    title: '汇法网风险配置',
    defaultButton: true,
    ...props,
    id: record.groupId,
    onOk: (modal, component) => {
      component.saveHFWRiskConfigDetail((errors, values) => {
        if (!errors) {
          modal.close()  // 请求成功处理
          tableRefresh()
        }
      })
    },
    refresh: () => {/* 保存后刷新处理 */ }
  })


}

const deleteHFWConfig = () => {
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

const _renderHFWConfig = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-HFWRiskConfig"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      autoScroll={true}
      pageSize={20}
      params={{ datasource: 'hfw' }}
    />
  )
}
</script>
