<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">


const props = defineProps([])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '特殊事项',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addSupplierAccess
  },{
    name: '导出',
    icon: 'Icon-Btn-Edit',
    onClick: changeSupplierAccess
  }
]);
}

const clickAccessNo = (row) => {
  _this.$flexTabs.open('供应商额度详情', 'Cust/Supplier/Limit/SupplierLimitInfo', {
    suppAccessId: row.suppAccessId,
    flowType: 'apply'
  });
}

const changeSupplierAccess = () => {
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

const openSupplierAccessChangeTabs = async (selectedRow) => {
  const newSuppAccessId = await accessChange(selectedRow.suppAccessId,selectedRow.approvalStatus);
  tableRefresh();
  _this.$flexTabs.open('供应商准入变更', 'Cust/Supplier/Access/SupplierAccessChange', {
    suppAccessId: newSuppAccessId,
    flowType: 'change'
  });
}

// 供应商准入变更数据初始化
const accessChange = (suppAccessId,approvalStatus) => {
  return _this.volist.invoke('accessChange', {suppAccessId,approvalStatus})
}

const addSupplierAccess = () => {
  // _this.$openModal(<AddSupplierAccessPicker {...props} {...attrs}/>, {
  //   defaultButton: true,
  //   title: '供应商准入',
  //   width: '34%',
  //   onOk: (modal, component, btn) => {
  //     component.saveInfo((err, value) => {
  //       if (!err) {
  //         _this.$flexTabs.open('供应商准入申请', 'Cust/Supplier/Access/SupplierAccessApply', {
  //           suppAccessId: value.suppAccessId,
  //           flowType: 'apply'
  //         });
  //         modal.close();
  //         tableRefresh()
  //       } else {
  //         btn.setLoading(false)
  //       }
  //     })
  //   }
  // })
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-SelectSupplierList"
        formReady={formReady}
        contextPath={'cust'}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
