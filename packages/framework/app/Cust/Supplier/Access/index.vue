<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import AddSupplierAccessPicker from './AddSupplierAccessPicker.vue';

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

_this.suppAccessNoTempalte = {
  suppAccessNo: "suppAccessNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickAccessNo(record)}>{text}</a>
    )
  }
}

_this.suppNameTempalte = {
  suppName: "suppName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickSuppName(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '新增准入',
    type: 'primary',
    permissionCode: "B32",
    icon: 'Icon-Btn-Add-2',
    onClick: addSupplierAccess
  },{
    name: '变更',
    type: 'primary',
    permissionCode: "B33",
    icon: 'Icon-Btn-Edit',
    onClick: changeSupplierAccess
  },{
    name: '删除',
    type: 'primary',
    permissionCode: "B34",
    icon: 'gy-delete',
    onClick: deleteSupplierAccess
  }
  ]);
  _this.volist.setColumnTemplate(_this.suppAccessNoTempalte.suppAccessNo, _this.suppAccessNoTempalte.cb);
  _this.volist.setColumnTemplate(_this.suppNameTempalte.suppName, _this.suppNameTempalte.cb);
  _this.volist.setColFixed(['suppAccessNo','suppName'],'left')

}

const dataReady = (dlist) => {
  _this.volist = dlist;
  const data = _this.volist.getData();

  data.forEach(item => {
    if (item.endDate && new Date(currentDate()) > new Date(item.endDate) && item.dataStatus === 'Effective'){
      _this.volist.setRowClass(item.suppAccessId,'ro-datatable-change')
    }
  });
  _this.volist.setColFixed(['suppAccessNo','suppName'], "left");

}

const clickSuppName = (record)=> {
  _this.$flexTabs.open(record.suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    custId:record.suppCode,
    id :record.suppId,
    relationId:record.enterpriseId,
    custName:record.suppName,
    readOnly : true
  })
}

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const deleteSupplierAccess = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // 只能删除自己创建的待提交的记录
  const userId = _this.$cache.getUser().id;
  if (selectedRow === undefined) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  if (!((selectedRow.approvalStatus === '01' && selectedRow.createdBy === userId))) {
    _this.$Message.error('只能删除自己创建的待提交的记录！');
    return;
  }
  const suppAccessId = selectedRow.suppAccessId;
  const taskId = selectedRow.taskId;
  _this.$Modal.confirm({
    title: '确认删除',
    content: '请确认是否删除该记录?',
    onOk: () => {
      _this.volist.invoke('deleteSupplierAccess', {suppAccessId,taskId}).then(() =>{
        tableRefresh();
      })
    },
    onCancel: () => {
    }
  })
}

const clickAccessNo = (row) => {
  // 数据状态为待提交且申请人为当前登录用户-可编辑
  _this.$rest.get(`/supp/access/hasAuthority/${row.suppAccessId}`, {},undefined,null).then(res =>{
    if(row.approvalStatus === '01' && res.data === 'Y' && row.createdBy === _this.$cache.getUser().id){
      const oldSuppAccessId = row.oldSuppAccessId;
      let flowName = '供应商准入';
      if (oldSuppAccessId !== null && oldSuppAccessId.length > 0){
        flowName = '供应商变更';
      }
      _this.$flexTabs.open(flowName, 'Cust/Supplier/Access/SupplierAccessProcessor', {
        record: {
          taskId: row.taskId,
          procInstId: row.procInstId,
          procDefId: row.procDefId,
          pageParam: row.pageParam
        },
        preId: props.param.__id
      });
    }else {
      _this.$flexTabs.open('供应商准入详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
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

const changeSupplierAccess = () => {
  const selectRow = _this.volist.getSelectedRow()
  if (selectRow === undefined) {
    _this.$Message.warn('请至少选择一条！'
    );
    return;
  }

  _this.$rest.get(`/supp/access/hasAuthority/${selectRow.suppAccessId}`, {},undefined,null).then(res =>{
    if (res.data !== 'Y'){
      return _this.$Message.error('只能对归属人或渠道经理为自己的客户进行操作。');
    }else {
      const selectedRow = _this.volist.getSelectedRow();
      const approvalStatus = selectedRow.approvalStatus;
      // 待合作签约、合作签约已作废、合作签约审批已退回、合作签约审批否决的准入记录变更操作,需要二次确认
      if (['04','06','08','10'].includes(approvalStatus)){
        const approvalStatusDesc = _this.volist.getDictItem('approvalStatus',approvalStatus).name;
        _this.$Modal.confirm({
          title: '确认变更',
          content: '该准入客户项下存在' + approvalStatusDesc + '的准入流程,是否作废' + approvalStatusDesc + '的准入流程后继续发起新准入流程?',
          onOk: () => {
            openSupplierAccessChangeTabs(selectedRow);
          },
          onCancel: () => {
          }
        })
      }else {
        openSupplierAccessChangeTabs(selectedRow);
      }
    }
  });
}

const openSupplierAccessChangeTabs = async (selectedRow) => {
  _this.$openLoading()
  accessChange(selectedRow.suppAccessId,selectedRow.approvalStatus).then(async(value)=>{
    await tableRefresh();
  _this.$closeLoading()

    _this.$flexTabs.open('供应商准入变更', 'Cust/Supplier/Access/SupplierAccessProcessor', {
      ...value,
      preId: props.param.__id
    });
  }).catch(err => {
  _this.$closeLoading()

    _this.$Message.error(err.message)
  });
}

const addSupplierAccess = () => {
  _this.$openModal(<AddSupplierAccessPicker {...props} {...attrs}/>, {
    defaultButton: true,
    title: '供应商准入',
    width: '34%',
    onOk: (modal, component, btn) => {
      component.saveInfo(async(err,value) => {
        await tableRefresh()
        if (!err) {
          _this.$flexTabs.open('供应商准入申请', 'Cust/Supplier/Access/SupplierAccessProcessor', {
            ...value,
            preId: props.param.__id
          });
          modal.close();
        } else {
          btn.setLoading(false)
        }
      })
    }
  })
}

const accessChange = (suppAccessId,approvalStatus) => {
  return _this.volist.invoke('accessChange', {suppAccessId,approvalStatus})
}

const tableRefresh = () => {
  return _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-SupplierAccessList"
        formReady={formReady}
        contextPath={'cust'}
        dataReady={dataReady}
        autoScroll={true}
        pageSize={20}
        majorKey="suppAccessId"
    />
  </div>;
}

</script>
<style lang='less'>

</style>
