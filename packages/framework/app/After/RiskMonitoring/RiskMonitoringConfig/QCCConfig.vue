<template>
  <component :is='_renderQCCConfig'></component>
</template>

<script lang="jsx" setup>

import QCCRiskConfigDetail from './QCCRiskConfigDetail.vue'
import { Upload } from '@amix/components';

const _this = getCurrentInstance().proxy
const props = defineProps({
})
// _this.datasouce = 'QCC'
const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '新增',
      onClick: addQCCCongif,
      type: 'primary',
      permissionCode: 'B486'
    },
    {
      name: '修改',
      selectBind: true,
      onClick: updateQCCCongif,
      type: 'primary',
      permissionCode: 'B487'
    },
    {
      name: '删除',
      selectBind: true,
      type: 'primary',
      onClick: deleteQCCCongif,
      permissionCode: 'B488'
    },
    {
      name: '导出清单',
      onClick: () => exportExcel(true),
      permissionCode: 'B490'
    },
    {
      name: '下载模板',
      onClick: downTemplate,
      permissionCode: 'B491'
    },]
  )
  _this.voList.addTemplate([
    <Upload
      name='批量导入'
      action={'/qcc/uploadConfigList'}
      onChange={Callback}
      permissionCode='B489'
    />
  ])
}
const downTemplate = () => {
  _this.$rest.download('/qcc/downloadTemplate', 'get', {}, undefined, 'default', 'after')
}

const dataReady = (voList) => {
};
const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll, '企查查风险配置-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx')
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


const updateQCCCongif = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  toDetail(selectedRows[0])

}
const addQCCCongif = () => {
  toDetail({ id: null })
}

const toDetail = (record) => {
  _this.$openModal(<QCCRiskConfigDetail />, {
    title: '企查查风险配置',
    defaultButton: true,
    ...props,
    id: record.groupId,
    onOk: (modal, component) => {
      component.saveQCCRiskConfigDetail((errors, values) => {
        if (!errors) {
          modal.close()  // 请求成功处理
          tableRefresh()
        }
      })
    },
    refresh: () => {/* 保存后刷新处理 */ }
  })


}
const deleteQCCCongif = () => {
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

const _renderQCCConfig = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-QCCRiskConfig"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      autoScroll={true}
      pageSize={20}
      params={{ datasource: 'qcc' }}

    />
  )
}
</script>
