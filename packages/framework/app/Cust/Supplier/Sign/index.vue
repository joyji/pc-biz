<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">


const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;

_this.suppAccessNoLinkedTemplate = {
  code: "suppAccessNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickAccessNo(record)}>{text}</a>
    )
  }
}

_this.suppCoopSignNoLinkedTemplate = {
  code: "suppCoopSignNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickCoopSignNo(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '发起合作签约',
    type: 'primary',
    permissionCode: "B39",
    icon: 'Icon-Btn-Add-2',
    onClick: initiateCooperationSign
  }]);
  _this.volist.setColumnTemplate(_this.suppAccessNoLinkedTemplate.code, _this.suppAccessNoLinkedTemplate.cb);
  _this.volist.setColumnTemplate(_this.suppCoopSignNoLinkedTemplate.code, _this.suppCoopSignNoLinkedTemplate.cb);
  _this.volist.setColFixed(['suppAccessNo','suppCoopSignNo','suppName'], "left");
}

const clickCoopSignNo = (row) => {
  if(!row.taskId){
    _this.$Message.warn('迁移数据，不支持查看流程')
    return ;
  }
  // 数据状态为待合同签约且申请人为当前登录用户-可编辑
  _this.$rest.get(`/supp/access/hasAuthority/${row.suppAccessId}`, {},undefined,null).then(res =>{
    if(row.approvalStatus === '04' && res.data === 'Y' && row.createdBy === _this.$cache.getUser().id){
      _this.$flexTabs.open('发起合作签约', 'Cust/Supplier/Sign/CooperationSignProcessor', {
        record: {
          taskId: row.taskId,
          procInstId: row.procInstId,
          procDefId: row.procDefId,
          pageParam: row.pageParam
        },
        preId: props.param.__id
      });
    }else {
      _this.$flexTabs.open('合作签约详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
        record: {
          taskId: row.taskId,
          procInstId: row.procInstId,
          procDefId: row.procDefId,
          pageParam: row.pageParam,
          hfButtonFlag: true
        },
        contextPath: 'Cust',
        preId: props.param.__id
      });
    }
  });
}

const clickAccessNo = (row) => {
  _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
    suppId: row.suppId,
    suppAccessId: row.suppAccessId,
    readOnly: true
  });
}

const initiateCooperationSign = () => {
  const selectRow = _this.volist.getSelectedRow()
  if (selectRow === undefined) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  if(!(['04','06','10'].includes(selectRow.approvalStatus))){
    return _this.$Message.error('只能对归属人为自己或渠道经理为自己的待合作签约/签约作废/签约否决的记录进行合作签约。');
  }else {
    _this.$rest.get(`/supp/access/hasAuthority/${selectRow.suppAccessId}`, {},undefined,null).then(res =>{
      if (res.data !== 'Y'){
        return _this.$Message.error('只能对归属人为自己或渠道经理为自己的待合作签约/签约作废/签约否决的记录进行合作签约。');
      }else {
        const row = _this.volist.getSelectedRow();
        const suppAccessId = row.suppAccessId;
        const suppCoopSignId = row.suppCoopSignId;
        const approvalStatus = row.approvalStatus;
        _this.volist.invoke('initiateCooperationSign', {suppAccessId,suppCoopSignId,approvalStatus}).then((value) => {
          tableRefresh();
          _this.$flexTabs.open('发起合作签约', 'Cust/Supplier/Sign/CooperationSignProcessor', {
            ...value,
            preId: props.param.__id
          });
        }).catch(err => {
          _this.$Message.error(err.message)
        });
      }
    });
  }
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-CooperationSignList"
        formReady={formReady}
        contextPath={'cust'}
        autoScroll={true}
        pageSize={20}
        operationFunction={[_this.suppAccessNoLinkedTemplate,_this.suppCoopSignNoLinkedTemplate]}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
