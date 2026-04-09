<template>
    <component :is='_renderProductList'></component>
  </template>
  
  <script lang="jsx" setup>
  
  import ProductSelectList from './ProductSelectList'

  let _this  = getCurrentInstance().proxy
  const props = defineProps(['id','parentId','readOnly','isChange','showDiff','refreshDiffPricingApplyFlowChangeInfo'])
  const styleObj = {display:'block', maxWidth:'250px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'};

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
    _this.voList.setColumnTemplate('bizType', (text, record, i) => {
    return (
        <AutoTooltip title={text} style={styleObj}>
          {text}
        </AutoTooltip>
    );
  });  
  }

  const deleteProduct = () => {
    const rows = _this.voList.getSelectedRows();
    if (rows.length === 0){
      _this.$Message.warn("请选择需要删除的产品！")
      return;
    }
    const productIds = [];
    rows.map(item => {
      productIds.push(item.productId);
    })

    _this.voList.invoke('deleteProduct',{productIds:productIds,id:props.id}).then(() => {
      _this.$Message.success("删除成功！")
      _this.voList.refresh()
      props.refreshDiffPricingApplyFlowChangeInfo();
    }).catch(e => {
      _this.$Message.error("删除异常！")
    })
  }

  const newAdd = () => {
    _this.$openModal(<ProductSelectList/>, {
      title: '请选择金融产品',
      width: '60%',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        btn.setDisabled(true);
        const rows = component.getSelectRows();
        if (!rows || rows.length <= 0){
         _this.$Message.warn('请至少选择一个产品！');
         btn.setDisabled(false);
         return;
        }
        const productIds = [];
        rows.map(item => {
         productIds.push(item.productCode);
        })
        _this.voList.invoke('saveProduct',{productIds:productIds,id:props.id}).then(() => {
          _this.$Message.success("金融产品添加成功！")
          _this.voList.refresh();
          props.refreshDiffPricingApplyFlowChangeInfo();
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
        _this.voList.setRowClass(record.productId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.productId, 'ro-table-diff-delete')
    })
    }    
  };
  
  const tableRefresh = () => {
    _this.voList.refresh()
  }
  
  const _renderProductList = () => {
    return (
        <DataTable
           dataFormId="diffpricing-ProductList"
           formReady={formReady}
           dataReady={dataReady}
           selectionType= {props.readOnly ? 'single': "multiple"}
           params={{id: props.id,isChange: props.isChange,parentId: props.parentId}}
           reading={props.readOnly}
           showDiff={props.showDiff}
           majorKey={'productId'}
           contextPath={'pre'}
        />
    )
  }
  defineExpose({
    // 暴露方法供父组件调用
    tableRefresh
  })
  </script>
  <style lang='less'>
  </style>
  
  