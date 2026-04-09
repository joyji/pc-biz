<template>
  <component :is='_renderRiskCustList'></component>
</template>

<script lang="jsx" setup>
import { Upload } from '@amix/components';

const _this = getCurrentInstance().proxy

const props = defineProps({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addTemplate([
    <Upload
      name='导入(监控名单)'
      classType='primary'
      action={'/riskcustlist/uploadRiskCustList'}
      onChange={Callback}
      permissionCode='B468'
    />
  ])
  _this.voList.addButton(
    [
      {
        name: '结束监控',
        onClick: endTacking,
        type: 'primary',
        permissionCode: 'B469'
      },
      {
        name: '导出清单',
        onClick: () => exportExcel(true),
        type: 'primary',
        permissionCode: 'B471'
      }, {
        name: '下载模板',
        onClick: downTemplate,
        permissionCode: 'B470'
      }]

  )

  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => viewCust(record)}>{record.custName}</a>;
  });

}

const viewCust = (record) => {
  const custType = record.custType;
  const custId = record.custId;
  if (custType === 'CUST_INFO_PERSON' && custId !== null && custId !== undefined) {
    // 自然人
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/Individual/IndividualInfo', {
      id: custId,
      readOnly: true
    });
  } else if (custType === 'CUST_INFO_COMPANY' && custId !== null && custId !== undefined) {
    // 法人
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
      id: custId,
      readOnly: true
    })
  } else {
    _this.$Message.error("非系统内客户！")
  }

}

const dataReady = (voList) => {

};



const Callback = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.voList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error(ret.error.message)
    _this.voList.refresh()
  }
}

const downTemplate = () => {
  _this.$rest.download('/riskcustlist/downloadTemplate', 'get', {}, undefined, 'default', 'after')
}

const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll, '监控客户名单-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx')
}


const endTacking = () => {
  let checkOk = true;
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length === 0) {
    _this.$Message.error("请至少选择一条信息!")
    return;
  }

  selectedRows.forEach(element => {
    if (element.monitorStatus === 'Monitored') {
      _this.$Message.error("选中数据为结束监控状态")
      checkOk = false
    }
  });
  if (checkOk) {
    _this.$Modal.confirm({
      title: '确认弹窗',
      content: '是否确认修改选中数据状态为:结束监控',
      onOk: () => {
        _this.$rest.post('/riskcustlist/changeStatus', selectedRows)
          .then(res => {
            if (res) {
              _this.$Message.success(langData.base.appframe.common.saveSuccess) // 请求成功提示
              _this.voList.refresh()
            } else {
              _this.$Message.error(langData.base.appframe.common.saveFailed) // 请求失败提示
            }
          })
          .catch(error => {
            /* 处理异常 */
            console.log(error)
          })
      },
      onCancel() {

      }
    })
  }

}


const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderRiskCustList = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-RiskCustList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  )
}
</script>
