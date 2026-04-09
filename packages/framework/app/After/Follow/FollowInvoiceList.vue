<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';

const props = defineProps({
  contractId: String,
  contractApplyId: String,
  followId: String,
  refreshSelectedtInvoiceList:Function,
  readOnly: Boolean,
  fileRefresh:Function,
  taskName:String,
  taskDefKey:String
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  if(!props.readOnly){
    _this.volist.addButton([{
      name: '添加至已选发票',
      type: 'primary',
      selectBind: true,
      onClick: addSelectedInvoice
    }]);
  }
}

const addSelectedInvoice = () => {
  const rows = _this.volist.getSelectedRows();
  const invoiceIds = rows.map(it=>it.invoiceId);
  _this.$rest.post("/follow/addSelectedInvoice", {
    'invoiceIdList': invoiceIds,
    'contractId': props.contractId,
    'contractApplyId': props.contractApplyId,
    'followId': props.followId,
    'taskName': props.taskName,
    'taskDefKey': props.taskDefKey,
  }, null, 'after').then(result => {
    _this.$Message.success('添加成功');
    _this.volist.refresh();
    props.refreshSelectedtInvoiceList && props.refreshSelectedtInvoiceList();
    props.fileRefresh&&props.fileRefresh()
  }).catch(e => {
    _this.$Message.error('添加失败');
  });
}

const refreshInvoiceList = () => {
  _this.volist.refresh();
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowInvoiceList"
      formReady={formReady}
      contextPath="after"
      selectionType="multiple"
      reading={props.readOnly}
      enableTotal
      params={{contractId: props.contractId,followId: props.followId}}
  />;
}
defineExpose(({
  refreshInvoiceList
}))
</script>
<style lang='less'>

</style>
