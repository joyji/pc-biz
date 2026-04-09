<template>
    <component :is='_renderBrandList'></component>
  </template>
  
  <script lang="jsx" setup>
  
  import BrandSelectList from './BrandSelectList'

  let _this  = getCurrentInstance().proxy
  const props = defineProps(['id','parentId','readOnly','dataReady','isChange','compareL','compareR','compareId','showDiff','setBrandControlMaintenanceInfoRequired','refreshDiffPricingApplyFlowChangeInfo'])
  const styleObj = {display:'block', maxWidth:'200px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'};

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
    _this.voList.setColumnTemplate('equipmentType', (text, record, i) => {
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
      _this.$Message.warn("请选择需要删除的品牌！")
      return;
    }
    const brandIds = [];
    rows.map(item => {
      brandIds.push(item.brandId);
    })

    _this.voList.invoke('deleteBrand',{brandIds:brandIds,id:props.id}).then(() => {
      _this.$Message.success("删除成功！")
      _this.voList.refresh()
      props.refreshDiffPricingApplyFlowChangeInfo();
      validateIsRequired();
    }).catch(e => {
      _this.$Message.error("删除异常！")
    })
  }

  const newAdd = () => {
    _this.$openModal(<BrandSelectList/>, {
      title: '请选择品牌',
      width: '60%',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        btn.setDisabled(true);
        const rows = component.getSelectRows();
        if (!rows || rows.length <= 0){
         _this.$Message.warn('请至少选择一个品牌！');
         btn.setDisabled(false);
         return;
        }
        const brandIds = [];
        rows.map(item => {
          brandIds.push(item.brandId);
        })
        _this.voList.invoke('saveBrand',{brandIds:brandIds,id:props.id}).then(() => {
          _this.$Message.success("品牌添加成功！")
          _this.voList.refresh()
          props.refreshDiffPricingApplyFlowChangeInfo();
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
    props.dataReady&&props.dataReady(voList)
    if(props.showDiff){
     _this.voList.getData().forEach(record=>{
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.brandId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.brandId, 'ro-table-diff-delete')
    })
  }
    validateIsRequired();


  };
  //判断是否将字段置为必填
  const validateIsRequired = () =>{
      //判断如果列表数量大于0就设置字段必填
    if(_this.voList.getData().length>0){
      props.setBrandControlMaintenanceInfoRequired(true)
    }else{
      props.setBrandControlMaintenanceInfoRequired(false)
    }
  }

  const tableRefresh = () => {
    _this.voList.refresh()
  }


  const _renderBrandList = () => {
    return (
        <DataTable
           dataFormId="diffpricing-BrandList"
           formReady={formReady}
           dataReady={dataReady}
           selectionType= {props.readOnly ? 'single': "multiple"}
           params={{id: props.id,isChange: props.isChange,parentId: props.parentId}}
           reading={props.readOnly}
           contextPath={'pre'}
           compareL={props.compareL}
           compareR={props.compareR}
           compareId={props.compareId}
           showDiff={props.showDiff}
           majorKey={'brandId'}
           enableTotal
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
  
  