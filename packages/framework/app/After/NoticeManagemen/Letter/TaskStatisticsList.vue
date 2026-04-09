<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({
  textVal: "",
  searchVal: "",
  adSearchTerm: { 'actualSendTime': { value: [
    dayjs(new Date()).add(-1, 'month').format('YYYY-MM-DD') + ' 00:00:00', 
    dayjs(new Date()).format('YYYY-MM-DD') + ' 23:59:59'
  ], __opt: 'Range' } },
});

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.setColumnWidth('msgContent', '150px');
  voList.addButton([
    {
      name: "批量下载",
      selectBind: true,
      permissionCode: 'B224',
      onClick: handleDownloadBatch,
    },
    {
      name: "导出Excel",
      permissionCode: 'B225',
      onClick: handleExportExcel,
    },
  ]);
  
  _this.voList.setColFixed(['sendCode', 'repaymentCustName', 'contractNo'], "left");
};


// 导出excel
const handleExportExcel = () => {
  _this.voList.exportExcel(true, "电子发送函件-发送统计.xlsx");
};

// 下载
const handleDownload = (record) => {
  const ids = [record.id];
  _this.$rest.download("/letters/downloadByBasicId", "get", {
    basicIds: ids.join(","),
  }, undefined, 'default', 'after');
};

// 批量下载
const handleDownloadBatch = () => {
  const rows = _this.voList.getSelectedRows();
  const ids = [];
  rows.forEach((element) => {
    ids.push(element.id);
  });
  _this.$rest.download("/letters/downloadByBasicId", "get", {
    basicIds: ids.join(","),
  }, undefined, 'default', 'after');
};

const dataReady = async (voList) => {

  // _this.voList.setColumnTemplate('msgContent', (text, record, i) => {
  //   return (
  //     <AutoTooltip title={text}>
  //       <div style={{ width: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
  //         {text}
  //       </div>
  //     </AutoTooltip>
  //   );
  // });


  // _this.voList.setColumnTemplate('cancelReason', (text, record, i) => {
  //   return (
  //     <AutoTooltip title={text}>
  //       <div style={{ width: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
  //         {text}
  //       </div>
  //     </AutoTooltip>
  //   );
  // });


  // _this.voList.setColumnTemplate('scrapReason', (text, record, i) => {
  //   return (
  //     <AutoTooltip title={text}>
  //       <div style={{ width: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
  //         {text}
  //       </div>
  //     </AutoTooltip>
  //   );
  // });

  _this.voList.setColumnTemplate("operation", (text, record, i) => {
    return (
      <div>
        <a onClick={() => handleDownload(record)}> 下载 </a>
      </div>
    );
  });
};


// 刷新数据
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="letters-TaskStatisticsList"
      adSearchTerm={state.adSearchTerm}
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
      selectionType="multiple"
    />
  );
};

defineExpose({
  tableRefresh
})
</script>
