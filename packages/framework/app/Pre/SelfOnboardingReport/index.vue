<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;

  _this.volist.addButton([{
    name: '下载',
    type:'secondary',
    selectBind: true,
    permissionCode: "B545",
    onClick: downLoadFiles
  },{
    name: '导出',
    permissionCode: 'B544',
    icon: 'Icon-Btn-Download-4',
    onClick: ()=>exportExcel(),
  }]);

  _this.volist.setColumnTemplate('modelReport', (text, record, i) => {
    return (
        <a onClick={() => viewWorkFlow(record)}>{text}</a>
    )
  });

  _this.volist.setColumnTemplate('lesseeName', (text, record, i) => {
    return <a onClick={() => toCustDetail(record)}>{text}</a>;
  })

  _this.volist.setColumnTemplate("projNo", (text, record, index) => {
    return (
        <a onClick={() =>goDetail(record)}>{text}</a>
    )
  });
}


const goDetail=(record)=>{
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask : workflowTask,
      readOnly: true
    })
  });
}

const toCustDetail = (record)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :record.lesseeId,
    readOnly:true
  })
}

const dataReady = (volist) =>{
  _this.volist = volist;
}

const viewWorkFlow = (record) => {
  const oldFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileId}`,{},'config');
  _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.oldFileName||record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
    url: oldFileUrl
  });
  // _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,undefined,undefined,undefined,'config');
}

const downLoadFiles = () =>{
  const row = _this.volist.getSelectedRow();
  if (!row.fileId) {
    _this.$Message.error('下载失败，无文件信息。')
  }else{
    _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,undefined,undefined,undefined,'config');

  }

};

/**
 * 导出Excel
 */
const exportExcel = () => {
  _this.volist.exportExcel(true, '自动进件报表' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
};


const render = () => {
  return <div>
    <DataTable
        dataFormId="credit-SelfOnboardingReportList"
        formReady={formReady}
        dataReady={dataReady}
        nospaces
        // autoScroll={true}
        // shouldGetMeta={false}
        pageSize={20}
        // closeSelection={true}
        contextPath={'pre'}
    />
  </div>;

}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
