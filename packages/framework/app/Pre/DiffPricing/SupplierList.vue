<template>
    <component :is='_renderSupplierList'></component>
  </template>
  
  <script lang="jsx" setup>
  
    import SupplierSelectList from './SupplierSelectList' 

  let _this  = getCurrentInstance().proxy
  const props = defineProps(['id','parentId','readOnly','parentId','isChange','compareL','compareR','compareId','showDiff','setSupplierControlMaintenanceInfoRequired','refreshDiffPricingApplyFlowChangeInfo'])
  
  const state = reactive({
  })


  const formReady = (voList) => {
    _this.voList = voList
    if (!props.readOnly){
      _this.voList.addButton([{
        name: '新增',
        type: "primary",
        icon:'Icon-Form-Add-Nomal',
        onClick: newAdd
      },{
        name: '删除',
        type: "primary",
        icon:'gy-delete',
        onClick: deleteProduct
      }]);
    }
  }

  const deleteProduct = () => {
    const rows = _this.voList.getSelectedRows();
    if (rows.length === 0){
      _this.$Message.warn("请选择需要删除的供应商！")
      return;
    }
    const supplierIds = [];
    rows.map(item => {
      supplierIds.push(item.supplierId);
    })

    _this.voList.invoke('deleteSupplier',{supplierIds:supplierIds,id:props.id}).then(() => {
      _this.$Message.success("删除成功！")
      _this.voList.refresh()
      props.refreshDiffPricingApplyFlowChangeInfo()
      validateIsRequired();
    }).catch(e => {
      _this.$Message.error("删除异常！")
    })
  }

  const newAdd = () => {
     _this.$openModal(<SupplierSelectList/>, {
       title: '请选择供应商',
       width: '60%',
       defaultButton: true,
       onOk: (modal, component, btn) => {
         btn.setDisabled(true);
         const rows = component.getSelectRows();
         if (!rows || rows.length <= 0){
          _this.$Message.warn('请至少选择一个供应商！');
          btn.setDisabled(false);
          return;
         }
         const productIds = [];
         rows.map(item => {
          productIds.push(item.id);
         })
         _this.voList.invoke('saveSupplier',{supplierIds:productIds,id:props.id}).then(() => {
           _this.$Message.success("供应商添加成功！")
           _this.voList.refresh();
           props.refreshDiffPricingApplyFlowChangeInfo()
           validateIsRequired();
           modal.close();
         }).catch(e=>{
           _this.voList.refresh()
           _this.$Message.error(e.message)
           btn.setDisabled(false);
         })
       },
       onCancel(a, b) {
       }
     });
  }

  const operation = () => {

  }
  
  const dataReady = (voList) => {
    _this.voList = voList
    if(props.showDiff){
     _this.voList.getData().forEach(record=>{
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.supplierId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.supplierId, 'ro-table-diff-delete')
    })
  }
    validateIsRequired();
  };
  
  const tableRefresh = () => {
    _this.voList.refresh()
  }

   //判断是否将字段置为必填
  const validateIsRequired = () =>{
      //判断如果列表数量大于0就设置字段必填
    if(_this.voList.getData().length>0){
      props.setSupplierControlMaintenanceInfoRequired(true)
    }else{
      props.setSupplierControlMaintenanceInfoRequired(false)
    }
  }
  
  const _renderSupplierList = () => {
    return (
        <DataTable
           dataFormId="diffpricing-SupplierList"
           formReady={formReady}
           dataReady={dataReady}
           selectionType= {props.readOnly ? 'single': "multiple"}
           params={{id: props.id,isChange: props.isChange,parentId: props.parentId}}
           reading={props.readOnly}
           showDiff={props.showDiff}
           majorKey={'supplierId'}
           contextPath={'pre'}
        />
    )
  }
  defineExpose({
    // 暴露方法供父组件调用
    validateIsRequired,
    tableRefresh
  })
  </script>
  <style lang='less'>
  </style>
  
  