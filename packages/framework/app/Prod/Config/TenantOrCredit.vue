<template>
    <component :is='_renderBrand'></component>
</template>
  
<script lang="jsx" setup>
  
  import { CheckBox, Fieldset, DataTable, Icon , Upload} from '@amix/components';
  import { Button } from 'ant-design-vue';
  import { onMounted, reactive } from 'vue';
  import RegionModal from './RegionModal.vue';
  
const _this = getCurrentInstance().proxy;
  const props = defineProps({
    id:String,
    isEntityLoaned:String,
    isEnabledRenterWhitelist:String,
    readOnly:Boolean
  })
  
  const state=reactive({
    tenantOrCreditInfo:{ 
      selectedAllowValues:[],
      selectedDisableValues:[]
    },
    treeData:[],
    isEntityLoaned:props.isEntityLoaned, // 是否承租人\授信主体有过投放
    whitelist:props.isEnabledRenterWhitelist // 是否启用承租人白名单
  })

  const listOpt = [{code:'Y',name:'启用'}]
  onMounted(()=>{
    _this.$rest.get('/product/provinceCityArea/tree').then(data=>{
      state.treeData = data
      let flatRes = flatData(data);
      _this.$rest.get(`/product/renterAreaLimits/selected/${props.id}`).then(selected=>{
      if(selected&&selected.length>0){
        if(selected[0].accessType==='ALLOW'){
          state.tenantOrCreditInfo.a1='A'
          state.tenantOrCreditInfo.selectedAllowValues = selected.map(item=>{return {code:item.city,value:flatRes.find(i=>i.code===item.city)['value']}});
        }else{
          state.tenantOrCreditInfo.a1='B'
          state.tenantOrCreditInfo.selectedDisableValues = selected.map(item=>{return {code:item.city,value:flatRes.find(i=>i.code===item.city)['value']}});
        }
      }
    })
    })
  })
  const flatData = (data) =>{
    let result = []
    data.forEach(item=>{
      let flatItem = {...item};
      delete flatItem.children;
      result.push(flatItem)
      if(item.children&&item.children.length>0){
        result = result.concat(flatData(item.children))
      }
    })
    return result;
  }
  // 配置准入和配置禁用 待接口处理后对接
  const tempSave = (cb) => {
    let data = []
    if(state.tenantOrCreditInfo.a1==='A'){
      data = state.tenantOrCreditInfo.selectedAllowValues.map(item=>{
        return {city:item.code,accessType:'ALLOW',productId:props.id}
      })
    }
    if(state.tenantOrCreditInfo.a1==='B'){
      data = state.tenantOrCreditInfo.selectedDisableValues.map(item=>{
        return {city:item.code,accessType:'FORBID',productId:props.id}
      })
    }
    return _this.$rest.post(`/product/renterAreaLimits/save/${props.id}`,data)
  }
  // 保存
  const save = () => {
    tempSave();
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
        title:'【准入承租人、授信主体】批量导入失败',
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
        title:'【禁用承租人、授信主体】批量导入失败',
        content:ret.response.message.split(',').map(item=><div>{item}</div>)
      })
    }
  }

  const valueChange = (e,type) => {
    state.tenantOrCreditInfo[type] = e
  }

  const openA1 = (type) => {
    if(type === 'ALLOW'){
      _this.$openModal(<RegionModal treeData={state.treeData} selectedValues={state.tenantOrCreditInfo.selectedAllowValues}/>,{
        title:'请选择区域',
        width:'480px',
        defaultButton:true,
        onOk:(modal, component, button)=> {
          console.log(modal,111,component.getSelectedValues());
          state.tenantOrCreditInfo.selectedAllowValues = component.getSelectedValues();
          modal.close();
        },
        onCancel:(a, b)=> {
            // 处理取消按钮的点击事件
        }
      })
    }else if(type==='DISABLE'){
      _this.$openModal(<RegionModal treeData={state.treeData} selectedValues={state.tenantOrCreditInfo.selectedDisableValues}/>,{
        title:'请选择区域',
        width:'480px',
        defaultButton:true,
        onOk:(modal, component, button)=> {
          //console.log(modal,111,component.getSelectedValues());
          state.tenantOrCreditInfo.selectedDisableValues = component.getSelectedValues();
          modal.close();
        },
        onCancel:(a, b)=> {
            // 处理取消按钮的点击事件
        }
      })
    }
   
  }
  // 删除
  const deleteSelect = (code,type) => {
    if(type==='ALLOW'){
      state.tenantOrCreditInfo.selectedAllowValues = state.tenantOrCreditInfo.selectedAllowValues.filter(item => item.code !== code);
    }else if(type === 'DISABLE'){
      state.tenantOrCreditInfo.selectedDisableValues = state.tenantOrCreditInfo.selectedDisableValues.filter(item => item.code !== code);
    }
  }

  const radioOpt =[{code:'A',name:'配置准入'},{code:'B',name:'配置禁用'}]
  const selectOpt = [{code:'Y',name:'是'},{code:'N',name:'否'}]
  const _renderBrand = () => {
    return (
       <Fieldset legend="承租人\授信主体">
            <div style={{display:'flex',margin:'10px'}}>
                <div style={{marginRight:'12px',paddingTop:'2px'}}>是否有过投放</div>
                <Select readOnly={props.readOnly} allowClear={true} style={{width:'200px'}} value={state.isEntityLoaned} options={selectOpt} onChange={(e)=>state.isEntityLoaned=e}/>
            </div>
            <Fieldset legend="承租人\授信主体区域">
                <div style={{marginLeft:'12px',marginTop:'12px'}}>
                    <div> <RadioBox disabled={props.readOnly} options={radioOpt} value={state.tenantOrCreditInfo.a1} onChange={(e)=>valueChange(e,'a1')}/></div>
                    <div className="product-productTenantOrCredit-title" style={{display:state.tenantOrCreditInfo.a1 === 'A' ? '' : 'none'}}>准入区域

                      <div style={{width:'100%',minHeight:'120px'}}>
                        <div style={{display:'flex',flexWrap:'wrap'}}>
                          {
                            state.tenantOrCreditInfo.selectedAllowValues.map((item,index)=>{
                              return <div className="product-productTenantOrCredit-tag" key={item.code}>{item.value}  <Icon disable={props.readOnly} onClick={()=>deleteSelect(item.code,'ALLOW')} style={{fontSize:'16px'}} type="Icon-Form-Add-Delete-Nomal"/></div>
                            })
                          }
                          <Icon disable={props.readOnly} type="Icon-Card-Fold" style={{width:'60px',fontSize:"20px",paddingLeft:'18px',marginTop: state.tenantOrCreditInfo.selectedAllowValues?.length===0?"14px":"0px"}} onClick={()=>openA1('ALLOW')}/>
                        </div>
                      </div>
                    </div>
                    
                    <div className="product-productTenantOrCredit-title" style={{display:state.tenantOrCreditInfo.a1 === 'B' ? '' : 'none'}}>禁用区域
                      <div style={{width:'100%',minHeight:'120px'}}>
                        <div style={{display:'flex',flexWrap:'wrap'}}>
                          {
                            state.tenantOrCreditInfo.selectedDisableValues.map((item,index)=>{
                              return <div className="product-productTenantOrCredit-tag" key={item.code}>{item.value}  <Icon disable={props.readOnly} onClick={()=>deleteSelect(item.code,'DISABLE')} style={{fontSize:'16px'}} type="Icon-Form-Add-Delete-Nomal"/></div>
                            })
                          }
                          <Icon disable={props.readOnly} type="Icon-Card-Fold" style={{width:'60px',fontSize:"20px",paddingLeft:'18px',marginTop: state.tenantOrCreditInfo.selectedDisableValues?.length===0?"14px":"0px"}} onClick={()=>openA1('DISABLE')}/>
                        </div>
                      </div>
                    </div>
                </div>
            </Fieldset>
            <Fieldset legend="承租人\授信主体">
               <div style={{marginLeft:'12px'}}>
                    <div className="product-productTenantOrCredit-title">准入承租人\授信主体</div>
                    <div className="product-productBrand-type">方式一&nbsp;从系统中选择、导入系统内客户</div>
                    <div className="product-productBrand-table">
                        <DataTable
                            noCard
                            formReady={formReady}
                            dataFormId="product-RenterAccessList"
                            params={{productId:props.id,accessType:'ALLOW'}}
                        />
                        <div style={{display:'flex',alignItems:'center' }}>
                          <Upload
                              disabled={props.readOnly}
                              name='批量导入'
                              action={`/product/uploadRenterTemplate/${props.id}/${'ALLOW'}`}
                              onChange={uploadDataCallback}
                          />
                          <Button disabled={props.readOnly} style={{marginLeft:'12px',height:'30px'}} onClick={downTemplateData}>下载模板</Button>
                        </div>
                        
                    </div>
                    <div className="product-productBrand-type">方式二&nbsp;承租人白名单</div>
                    <div style={{marginLeft:"12px"}}><CheckBox disabled={props.readOnly} options={listOpt} value={state.whitelist} onChange={(e)=>state.whitelist=e}/> </div>
                    <div className="product-productTenantOrCredit-title">禁用承租人\授信主体</div>
                    <div className="product-productBrand-type">方式一&nbsp;从系统中选择、导入系统内客户</div>
                    <div className="product-productBrand-table">
                        <DataTable
                            noCard
                            formReady={formReadyForbid}
                            dataFormId="product-RenterAccessList"
                            params={{productId:props.id,accessType:'FORBID'}}
                        />
                        <div style={{display:'flex',alignItems:'center' }}>
                          <Upload
                              disabled={props.readOnly}
                              name='批量导入'
                              action={`/product/uploadRenterTemplate/${props.id}/${'FORBID'}`}
                              onChange={uploadDataCallbackForbid}
                          />
                          <Button disabled={props.readOnly} style={{marginLeft:'12px',height:'30px'}} onClick={downTemplateData}>下载模板</Button>
                        </div>
                    </div>
               </div>
            </Fieldset>
       </Fieldset>
    )
  }
  // 准入
  const addAllow = () => {
    const modalDataReady = async(modalVolist) => {
      _this.modalVolist = modalVolist;
    // let allData = await _this.volist.getAllData(0)
    //    _this.modalVolist.setSelectedRows(allData.dataList.map(item=>{return {...item,id:item.customerId}}))
    }
    _this.$openModal(
      <DataTable 
      selectionType="multiple"  
      dataReady={modalDataReady}
      params={{productId:props.id,accessType:'ALLOW'}} 
      majorKey={'id'}
      contextPath={'cust'}
      dataFormId="cust-ProdRenterChooseList"
    />, {
    title: '请选择承租人',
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
                customerId:item.id,
                customerName:item.custName,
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
  // 禁用
  const addForbid = () => {
    const modalDataReady = async(modalVolist) => {
        _this.modalForbidVolist = modalVolist;
     
    
    }
    _this.$openModal(
      <DataTable 
      selectionType="multiple"  
      dataReady={modalDataReady}
      params={{productId:props.id,accessType:'FORBID'}} 
      majorKey={'id'} 
      contextPath={'cust'}
      dataFormId="cust-ProdRenterChooseList"
    />, {
    title: '请选择承租人',
    defaultButton: true,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalForbidVolist.getSelectedRows()
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalForbidVolist.getAllSelectedRows().map(item=>{
            return {
                //...item,
                productId:props.id,
                customerId:item.id,
                customerName:item.custName,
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
  const tableRefresh = () => {
    _this.volist.refresh();
    _this.volistForbid.refresh();
  };

  const downTemplateData = () => {
  _this.$rest.download('/product/downloadRenterTemplate')
  }

  defineExpose({
    // 暴露方法供父组件调用
    tempSave,
    save,
    state
  })
  </script>
  <style lang='less'>
  @import url('./style/index.less');
  </style>
  