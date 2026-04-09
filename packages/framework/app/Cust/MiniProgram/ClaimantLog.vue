<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {openCustDetailPage} from "@/hooks/useAfterApiHook";
import { utils } from '@amix/tools';

let _this  = getCurrentInstance().proxy
const attrs = useAttrs()
_this.voList = null
const { formatDate } = utils;

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([ {
      name: "导出",
      icon: "Icon-Btn-Download-4",
      onClick: handleExport,
    }]);

  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return (<a onClick={() => fileNameOpen(text, record, i)}>{text}</a>)
  })

  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toDetail(record)}>{text}</a>;
  })

};

const handleExport = () => {
  debugger
  const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  _this.voList.exportExcel(true,'认领记录表'+dateStr);
};

const toDetail = (record)=> {
  openCustDetailPage(_this, record.custId, true);
}

const fileNameOpen =(text, record, i) =>{
  // _this.$previewDocument({fileId:record.fileUrl,fileName:record.oldFileName})
  const oldFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileUrl}`,{},'config');
  _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.oldFileName||record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
    url: oldFileUrl
  });
}

const dataReady = (voList) => {

};

const tableRefresh = () => {
  _this.voList.refresh();
};


const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="miniprogram-MiniCreditAuthorizationRecordLogList"
          formReady={formReady}
          dataReady={dataReady}
          // autoScroll={true}
          pageSize={20}
          contextPath={'cust'}
      />
    </div>
     
  )
}
</script>

<style lang="less">

</style>
