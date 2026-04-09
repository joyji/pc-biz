<template>
  <component :is='_renderAllRiskInfomation'></component>
</template>

<script lang="jsx" setup>
import RiskTrackingDetail from './Tracking/RiskTrackingDetail'

import RiskOperationRecord from "./OperationRecord/RiskOperationRecord.vue";

const _this = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      name: '导出清单',
      onClick: () => exportExcel(true),
      type: 'primary',
      permissionCode: 'B473'
    },
    {
      name: '批量下载',
      type: 'primary',
      onClick: () => bacthDownloadRisk(),
      permissionCode: 'B472'
    }, {
      name: '查看操作记录',
      onClick: () => queryOperationRecord(),
      permissionCode: 'B467'
    }]
  );
  // 事件内容 EventContent
  _this.voList.setColumnWidth('EventContent', '200px');
}

const dataReady = (voList) => {
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => toSelectDetail(record)}>查看详情</a>  |
      <a onClick={() => singleDownloadRisk(record)}>下载</a>
    </div>;
  });

  opinionLevelCellLowerLight();
};

/**
 * 对于结束监控的数据，风险等级单元格置灰展示
 */
const opinionLevelCellLowerLight = () => {
  const data = _this.voList.getData();
  const endData = data.filter(item => item.processStatus === 'end');
  _this.voList.setCellsStyle(endData, ['opinionLevel'], {background:'#dfe2e2'});
};

const toSelectDetail = (record) => {
  // _this.$flexTabs.open('风险详情','After/RiskMonitoring/RiskMonitoringManagement/Tracking/RiskTrackingDetail',{
  //       contractId:record.contractId
  //   })
  // const param = record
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

const exportExcel = (isAll) => {
  _this.voList.exportExcel(isAll, '风险信息跟踪-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx')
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

const deleteAllRiskInfomation = () => {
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

const _renderAllRiskInfomation = () => {
  return (
    <DataTable
      dataFormId="riskmonitoring-RiskTracking_all"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      autoScroll={true}
      pageSize={20}
      selectionType="multiple"
    />
  )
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
</script>
