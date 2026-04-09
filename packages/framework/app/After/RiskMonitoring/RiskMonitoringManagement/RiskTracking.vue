<template>
  <component :is='_renderRiskTracking'></component>
</template>

<script lang="jsx" setup>
import RiskTrackingDetail from './Tracking/RiskTrackingDetail'
import RiskOperationRecord from './OperationRecord/RiskOperationRecord.vue'

const _this = getCurrentInstance().proxy

const props = defineProps({

})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '发起重大事项',
      onClick: () => eventStart('event', '发起重大事项'),
      type: 'primary',
      permissionCode: 'B462'
    }, {
      name: '无需关注',
      onClick: () => changeResult('ignore', '无需关注'),
      type: 'primary',
      permissionCode: 'B463'
    },
    {
      name: '已纳入不良管理',
      onClick: () => changeResult('badness', '纳入不良管理'),
      permissionCode: 'B466'
    }, {
      name: '导出清单',
      onClick: () => exportExcel(true),
      permissionCode: 'B464'
    },
    {
      name: '批量下载',
      onClick: () => bacthDownloadRisk(),
      permissionCode: 'B465'
    }, {
      name: '查看操作记录',
      onClick: () => queryOperationRecord(),
      permissionCode: 'B467'
    }]
  );
  // 事件内容 EventContent
  _this.voList.setColumnWidth('EventContent', '200px');

  _this.voList.setColumnTemplate('opinionLevel', (text, record, i) => {
    if (text === '高风险') {
      return <p style="color:red">{text}</p>
    } else if (text === '中风险') {
      return <p style="color:orange">{text}</p>
    } else if (text === '低风险') {
      return <p style="color:blue">{text}</p>
    } else if (text === '提示类') {
      return <p style="color:green">{text}</p>
    }
    return text
  })
}

const dataReady = (voList) => {
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => toSelectDetail(record)}>查看详情</a>  |
      <a onClick={() => singleDownloadRisk(record)}>下载</a>
    </div>;
  });
};


const toSelectDetail = (record) => {
  // _this.$flexTabs.open('风险详情','After/RiskMonitoring/RiskMonitoringManagement/Tracking/RiskTrackingDetail',{
  //       contractId:record.contractId
  //   })
  // const param = {contractId:record.contractId}
  _this.$openModal(<RiskTrackingDetail param={record} />, {
    record,
    defaultButton: false,
    title: '风险详情',
    width: '70%',
  });

}

const singleDownloadRisk = (record) => {
  const paramData = { 'opinionMoniId': record.opinionMoniId, 'dataSource': record.dataSource }
  _this.$rest.download('/riskTracking/bacthDownloadRisk', 'post', {params: JSON.stringify(paramData)}, undefined, 'default', 'after');
}

const bacthDownloadRisk = () => {
  // 查询条件
  const paramData = {};
  const searchObj = _this.voList.getSearchValues();
  const type = searchObj.type;
  const searchValues = searchObj.values;
  paramData.type = type;
  if (type === 'quick') {
    paramData.quickValue = searchValues;
  } else if (type === 'ad') {
    for (const key in searchValues) {
        paramData[key] = searchValues[key].value;
    }
    const getTime = paramData.getTime;
    if(getTime) {
      paramData.timeStart = getTime['0'];
      paramData.timeEnd = getTime['1'];
    }
  }

  _this.$rest.download('/riskTracking/bacthDownloadRisk', 'post', {params: JSON.stringify(paramData)}, undefined, 'default', 'after');
}

const queryOperationRecord = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.error("请选择一条风险跟踪信息!")
    return;
  }
  if (selectedRows.length > 1) {
    _this.$Message.error("仅支持查看一条风险跟踪信息的操作记录!")
    return;
  }

  _this.$openModal(<RiskOperationRecord param={{opinionMoniId : selectedRows[0].opinionMoniId} }/>, {
    defaultButton: false,
    title: '查看操作记录',
    width: '70%',
  });
  _this.voList.refresh()
}

const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll, '风险信息跟踪-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx')
}

const eventStart = (result, msg) => {
  let checkOk = true;
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.error("请至少选择一条风险跟踪信息!")
    return;
  }
  // 判断选择的数据是否都为一个还款主体 repaymentCustName
  const repaymentCustIdSet = new Set(selectedRows.map(item => item.repaymentCustId));
  console.log(repaymentCustIdSet)
  const moreThanOneRepaymentCust = repaymentCustIdSet.size > 1;
  if (moreThanOneRepaymentCust) {
    _this.$Message.error("仅可针对同一还款主体发起重大事项！")
    return checkOk = false;
  }
  const [repaymentCustId] = repaymentCustIdSet;
  // 判断还款主体不能为空
  if (!repaymentCustId) {
    _this.$Message.error("还款主体不能为空！")
    return checkOk = false;
  }

  if (checkOk) {
    const params = { result, 'rows': selectedRows }
    _this.$rest.post('/riskTracking/eventStart', params, null, 'after')
        .then(res => {
          _this.$flexTabs.open("重大事项审批流程", "After/Major/Detail/Processor/MajorEventApproveFlowProcessor", {
            record: res.data
          });
        })
        .catch(error => {
          /* 处理异常 */
          _this.$Message.error(error.message)
        })
  }
}



const changeResult = (result, msg) => {
  let checkOk = true;
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.error("请至少选择一条风险跟踪信息!")
    return;
  }
  const ids = [];
  var errCustNameArr = [];
  selectedRows.forEach(element => {
    if (element.processStatus !== 'wait') {
      errCustNameArr.push(element.custName);
    }
    ids.push(element.opinionMoniId)
  });

  if (errCustNameArr.length > 0) {
    errCustNameArr = [...new Set(errCustNameArr)];
    _this.$Message.error(errCustNameArr.join("，") + "处理状态为非“待处理”状态，请重新选择！")
    checkOk = false;
    return;
  }

  if (checkOk) {
    _this.$Modal.confirm({
      title: '确认弹窗',
      content: '确认选中数据' + msg + '？',
      onOk: () => {
        const params = { result, ids }
        _this.$rest.post('/riskTracking/changeResult', params, null, 'after')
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

const deleteRiskTracking = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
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

const _renderRiskTracking = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-RiskTracking"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      autoScroll={true}
      pageSize={20}
    />
  )
}
</script>
