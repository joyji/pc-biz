<template>
    <component :is='_renderBrand'></component>
</template>
  
  <script lang="jsx" setup>
  
  import { CheckBox, DataTable, Fieldset, Upload } from '@amix/components';
  import { Button } from 'ant-design-vue';
  import { reactive } from 'vue';
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps({
    id:String,
    supplierId:String,
    supplierName:String,
    isEnabledSupplierBlacklist:String,
    readOnly:Boolean
  })
  
  const state=reactive({
    SupplierRating:[],
    supplierRatingAllow:[],
    supplierRatingForbid:[],
    blacklist:props.isEnabledSupplierBlacklist
  })

  onMounted(()=>{
    _this.$rest.get('/dict/getDictByCode/SupplierRating',{}, null, 'config') .then(res => {
      if(res.code==='00000000'){
        state.SupplierRating = res.data.items;
      }
    }).catch(err1 => {
    });
    let param = {
        productId:props.id,
        accessType:'ALLOW'
    }
    _this.$rest.post('/product/access/supplierRating',param) .then(res => {
      console.log(res,12);
        state.supplierRatingAllow = res ? res.map(item=>item.supplierRating) : [];
    }).catch(err1 => {
    });

    let param2 = {
        productId:props.id,
        accessType:'FORBID'
    }
    _this.$rest.post('/product/access/supplierRating',param2).then(res => {
        state.supplierRatingForbid = res ? res.map(item=>item.supplierRating) : [];
    }).catch(err1 => {
    });

  })
  // 暂存
  const tempSave = (cb) => {
    let param = {
        productId:props.id,
        accessType:'ALLOW',
        supplierRatings:state.supplierRatingAllow,
    }
    let param2 = {
        productId:props.id,
        accessType:'FORBID',
        supplierRatings:state.supplierRatingForbid,
    }
    return new Promise((resolve)=>{
        Promise.all([_this.$rest.post('/product/access/supplierRating/save',param),
        _this.$rest.post('/product/access/supplierRating/save',param2)]).then(res=>{
          resolve(true)
        }).catch(err=>{
          _this.$Message.error('供应商模块数据保存失败')})
          resolve(false)
        })
  }
  // 保存
  const save = () => {
    tempSave();
  }

  const deleteBtn = (record) => {
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        _this.volist.deleteRows([record]).then((res) => {
          if (!res) {
            _this.$Message.error("删除失败");
          }
        });
        _this.volist.refresh();
      }
    });
  }
  const deleteBtnForbid = (record) => {
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        _this.volistForbid.deleteRows([record]).then((res) => {
          if (!res) {
            _this.$Message.error("删除失败");
          }
        });
        _this.volistForbid.refresh();
      }
    });
  }

  const formReady = (volist) =>{
    _this.volist = volist;
    if(!props.readOnly){
      _this.volist.setColumnTemplate('operation', (text, record, i) => {
      return <div>
          <a onClick={() => deleteBtn(record)}>删除</a><br/>
      </div>;
      });
      _this.volist.addButton([{
        name: '添加',
        type: "primary",
        onClick: addAllow
      }])
    }
  }
  const formReadyForbid = (volist) =>{
    _this.volistForbid = volist;
    if(!props.readOnly){
      _this.volistForbid.setColumnTemplate('operation', (text, record, i) => {
      return <div>
          <a onClick={() => deleteBtnForbid(record)}>删除</a><br/>
      </div>;
      });
      _this.volistForbid.addButton([{
        name: '添加',
        type: "primary",
        onClick: addForbid
      }])
    }
  }

  const uploadDataCallback = (status, ret) => {
    if (status === 'done') {
      const count = ret.response.rightRows
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}[${count}]${langData.base.appframe.showCase.item}`)
      _this.volist.refresh()
    }
    if(status ==='error'){
      _this.$Modal.error({
        title:'【准入供应商】批量导入失败',
        content:ret.response.message.split(',').map(item=><div>{item}</div>)
      })
    }
  }

  const uploadDataCallbackForbid = (status, ret) => {
    if (status === 'done') {
      const count = ret.response.rightRows
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}[${count}]${langData.base.appframe.showCase.item}`)
      _this.volistForbid.refresh()
    }
    if(status ==='error') {
      _this.$Modal.error({
        title:'【禁用供应商】批量导入失败',
        content:ret.response.message.split(',').map(item=><div>{item}</div>)
      })
    }
  }

  const valueChange = (e,type) => {
    console.log(e,type);
    if(type === 'ALLOW'){
        state.supplierRatingAllow = e;
    }else if(type==='FORBID'){
        state.supplierRatingForbid = e;
    }else if (type='blacklist'){
      state.blacklist = e;
    }
  } 
  const listOpt = [{code:'BLACK_LIST',name:'启用黑名单'},{code:'GREY_LIST',name:'启用灰名单'}]
  const _renderBrand = () => {
    return (
       <Fieldset legend="供应商" tips={'准入供应商的范围为通过方式一和方式二添加的并集，若两种方式都未配置，则准入供应商范围为系统内所有客户类型包含供应商的法人客户；禁用供应商的范围为通过方式一、方式二和方式三添加的并集，若三种方式都未配置，则禁用供应商范围为空；*校验时禁用范围优先于准入范围'}>
            <div className="product-productBrand">
                <div>
                    <div className="product-productBrand-title">准入供应商</div>
                    <div className="product-productBrand-type">
                        方式一&nbsp;&nbsp;从系统中选择、导入系统内/非系统内供应商名单
                    </div>
                    <div className="product-productBrand-table">
                        <DataTable
                            noCard
                            formReady={formReady}
                            dataFormId="product-SupplierAccessList"
                            params={{productId:props.id,accessType:'ALLOW'}}
                        />
                        <div style={{display:'flex',alignItems:'center' }}>
                          <Upload
                              disabled={props.readOnly}
                              name='批量导入'
                              action={`/product/uploadSupplierTemplate/${props.id}/${'ALLOW'}`}
                              onChange={uploadDataCallback}
                          />
                              
                          <Button disabled={props.readOnly} style={{marginLeft:'6px',height:'30px'}} onClick={downTemplateData}>下载模板</Button>
                        </div>
                    </div>
                    <div className="product-productBrand-type">
                        方式二&nbsp;&nbsp;启用供应商评级
                    </div>
                    <div className="product-productBrand-select">
                        <SelectMulti readOnly={props.readOnly} style={{width:'250px'}} options={state.SupplierRating} value={state.supplierRatingAllow} onChange={(str,e)=>valueChange(e,'ALLOW')}/>
                    </div>
                </div>
                <div>
                    <div className="product-productBrand-title">禁用供应商</div>
                    <div className="product-productBrand-type">
                        方式一&nbsp;&nbsp;从系统中选择、导入系统内/非系统内供应商名单
                    </div>
                    <div className="product-productBrand-table">
                        <DataTable
                            noCard
                            formReady={formReadyForbid}
                            dataFormId="product-SupplierAccessList"
                            params={{productId:props.id,accessType:'FORBID'}}
                        />
                        <div style={{display:'flex',alignItems:'center' }}>
                          <Upload
                              disabled={props.readOnly}
                              name='批量导入'
                              action={`/product/uploadSupplierTemplate/${props.id}/${'FORBID'}`}
                              onChange={uploadDataCallbackForbid}
                          />
                          <Button disabled={props.readOnly} style={{marginLeft:'6px',height:'30px'}} onClick={downTemplateData}>下载模板</Button>
                        </div>
                    </div>
                    <div className="product-productBrand-type">
                        方式二&nbsp;&nbsp;启用供应商评级
                    </div>
                    <div className="product-productBrand-select">
                        <SelectMulti readOnly={props.readOnly} style={{width:'250px'}} options={state.SupplierRating} value={state.supplierRatingForbid} onChange={(str,e)=>valueChange(e,'FORBID')}/>
                    </div>
                    <div className="product-productBrand-type">
                        方式三&nbsp;&nbsp;供应商黑灰名单
                    </div>
                    <div className="product-productBrand-checkbox">
                       <CheckBox disabled={props.readOnly} options={listOpt} value={state.blacklist} onChange={(e)=>valueChange(e,'blacklist')}/>
                    </div>
                </div>
            </div>
       </Fieldset>
    )
  }
  // 添加准入供应商
  const addAllow = () => {
    const modalDataReady = (modalVolist) => {
      _this.modalVolist = modalVolist;
    }
    _this.$openModal(
      <DataTable 
      selectionType="multiple"  
      params={{productId:props.id,accessType:'ALLOW'}} 
      dataReady={modalDataReady} 
      contextPath={'cust'}
      majorKey={'id'} 
      dataFormId="cust-ProdSupplierChooseList"
    />, {
    title: '请选择供应商',
    defaultButton: true,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalVolist.getAllSelectedRows().length
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalVolist.getAllSelectedRows().map(item=>{
          return {
                //...item,
                productId:props.id,
                supplierId:item.id,
                supplierName:item.custName,
                idType:item.custCertificateType,
                idNo:item.custCertificateNo,
                accessType:'ALLOW'
            }
        });
        _this.volist.saveData(data).then(res=>{
            modal.close();
            tableRefresh();
        });
    },
    onCancel(a, b) {
    }
  });
  }
  // 添加禁用供应商
  const addForbid = () => {
    const modalDataReady = (modalVolist) => {
        _this.modalVolist = modalVolist;
    }
    _this.$openModal(
      <DataTable 
      selectionType="multiple"  
      params={{productId:props.id,accessType:'FORBID'}} 
      dataReady={modalDataReady}
      majorKey={'id'} 
      contextPath={'cust'}
      dataFormId="cust-ProdSupplierChooseList"
    />, {
    title: '请选择供应商',
    defaultButton: true,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalVolist.getAllSelectedRows()
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalVolist.getAllSelectedRows().map(item=>{
            return {
                //...item,
                productId:props.id,
                supplierId:item.id,
                supplierName:item.custName,
                idType:item.custCertificateType,
                idNo:item.custCertificateNo,
                accessType:'FORBID'
            }
        });
        _this.volist.saveData(data).then(res=>{
            //console.log(res);
            modal.close();
            tableRefresh();
        });
    },
    onCancel(a, b) {
    }
  });
  }
  const tableRefresh = () => {
    _this.volist.refresh();
    _this.volistForbid.refresh();
  };

  const downTemplateData = () => {
  _this.$rest.download('/product/downloadSupplierTemplate')
  }

  defineExpose({
    // 暴露方法供父组件调用
    tempSave,
    save,
    state
  })
  </script>
  <style lang='less' scoped>
  @import url('./style/index.less');
  </style>
  