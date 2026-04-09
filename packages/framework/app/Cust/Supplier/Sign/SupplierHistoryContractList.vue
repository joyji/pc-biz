<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">


const props = defineProps(['preId','suppCoopSignId','closeModal'])
const _this = getCurrentInstance().proxy;

_this.LinkedTemplate = {
  code: "custId",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickName(record)}>{text}</a>
    )
  }
}


const formReady = (volist) => {
  _this.volist = volist;
}

const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const dataReady = (volist) => {
  _this.volist = volist;
  _this.voList.setColumnWidth(['suppAccessNo','fileName','lastFileName'],'200px');
  _this.volist.setColumnTemplate('suppAccessNo', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => {
            _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
              suppAccessId: record.suppAccessId,
              readOnly: true
            });
          }}>{text}</a>
        </AutoTooltip>
    );
  });

  //原始文件
  _this.volist.setColumnTemplate('fileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF('在线查看', record.fileId) }}>{text}</a>
        </AutoTooltip>
    );
  });

  //最新文件
  _this.volist.setColumnTemplate('lastFileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF('在线查看', record.lastFileId) }}>
            {text}
          </a>
        </AutoTooltip>
    );
  });
}

/** 附件预览 */
const previewPDF = (title, baseFileId) => {
  //框架的预览方式
  const pdfUrl = _this.$rest.getRequestURL(`/esign/download/${baseFileId}`, false, 'mid');
  _this.$flexTabs.open(title, "ShowCase/Office/PDFViewerCase", { url: pdfUrl })
}

const suppNameOpen =(text, record, i) =>{
  _this.$flexTabs.open(record.suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    custId:record.suppCode,
    id :props.suppId,
    relationId:record.enterpriseId,
    custName:record.suppName,
    readOnly : true
  })
  props.closeModal&&props.closeModal()
}

const suppAccessNoOpen =(text, record, i) =>{
  if (record.flowName === '合作签约'){
    _this.$flexTabs.open('发起合作签约', 'Cust/Supplier/Sign/CooperationSignProcessor', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam
      },
      preId: props.preId
    });
  }else{
    _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessProcessor', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam,
        hfButtonFlag: true
      },
      preId: props.preId
    });
  }
  props.closeModal&&props.closeModal()
}

const clickName = (row) => {
  const custName = row.custName ? row.custName : langData.base.app.customer.corporateCustomers;
    _this.$flexTabs.open(langData.base.app.customer.black.customerName.replace('{name}', custName), 'System/Test/LinkEditCustInfo', {
      custId: row.custId,
    });
}



const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-SupplierHistoryContractList"
        formReady={formReady}
        dataReady={dataReady}
        params={{suppCoopSignId: props.suppCoopSignId}}
        contextPath={'cust'}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
