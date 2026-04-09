<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;

_this.fileNameFunction = {
  code: "fileName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickFileName(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '上传发票',
    type: 'primary',
    permissionCode:'B505',
    onClick: addInvoice
  },{
      name: '下载发票文件',
      type: 'primary',
      selectBind: true,
      permissionCode:'B124',
      onClick: downloadInvoice
  }]);
  _this.volist.setColumnTemplate(_this.fileNameFunction.code, _this.fileNameFunction.cb);
}

const clickFileName = (row) => {
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config');
}

const addInvoice = () => {
  _this.$rest.post(`/invoice/getInvoiceServiceAddress`,{},undefined,"mid").then(res=>{
    if(res.code='00000000' && res.data){
      window.open(res.data);
    } else {
      _this.$Message.error('系统异常，请稍后重试！')
    }
  }).catch(e=>{
    _this.$Message.error('系统异常，请稍后重试！')
  })
}

const downloadInvoice = () => {
  const selectedRows = _this.volist.getSelectedRows();
  if (selectedRows.length > 1) {
    var fileIds = [];
    for (let index = 0; index < selectedRows.length; index++) {
      const row = selectedRows[index];
      if (row.fileId == null) {
        _this.$Message.error('发票号'+ row.invoiceNo+'发票文件不存在！');
      }
      fileIds.push(row.fileId)
    }
    const params = {
      'fileIds':fileIds,
      'downloadName':`发票文件_${dayjs().format('YYYY_MM_DD_HH_mm_ss')}.zip`
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    return;
  } else {
    if(selectedRows[0].fileId == null){
      _this.$Message.error('发票号'+ selectedRows[0].invoiceNo+'发票文件不存在！');
      return;
    }
    _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].fileId}`, 'get' ,{},{},{},'config');
  }
}

const render = () => {
  return <DataTable
      dataFormId="invoice-InvoiceInfoList"
      formReady={formReady}
      autoScroll={true}
      pageSize={20}
      contextPath="mid"
      selectionType="multiple"
      enableTotal
  />;
}

</script>
<style lang='less'>

</style>
