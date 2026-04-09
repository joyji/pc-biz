<template>
  <component :is='_renderGuarenteeSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps(["param", "reading"])
const state = reactive({
    supList:null
})
_this.projManageId  = props.param.projManageId 
_this.guarId  = props.param.guarId ||  props.guarId
_this.bizType = props.param.bizType
_this.rowCount = props.param.rowCount
_this.projAmt = props.param.projAmt
_this.custType = props.param.custType
_this.relationDict ={}


_this.guarantorId = null;
_this.spouseName  = null;


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(_this.voInfo.getData().id==null  ){
    _this.voInfo.setValue('projManageId',_this.projManageId);
    _this.voInfo.setItemSuffix('guarantorName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_guarantor"
        pageSize={10}
        title = '请选择客户'
        contextPath="cust"
        formReady={(voList)=>{
          voList.addTemplate([
            <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的客户信息！</div>
          ]);
        }}
        openAdSearch={true}
        onOk={(e, row) => {
          if (row) {
            _this.voInfo.invoke('getGuaranteeType', {projManageId:props.param.projManageId,custCertificateNo:row.custCertificateNo}).then((res) => {
              _this.voInfo.setData({
                guarantorName: row.custName,
                guarantorId: row.id,
                idNo:row.custCertificateNo,
                idType:row.custCertificateType,
                custType:row.custType,
                spouseName:row.spouseName,
              });
              _this.guarantorId = row.id;
              _this.spouseName = row.spouseName;

              if ('CUST_INFO_PERSON' === _this.voInfo.getValue('custType')) {
                _this.voInfo.setItemDict('relation',()=>{
                  return _this.relationDict.filter(item => ['01','02','03','04','05','06','08','99'].contains(item.code));
                })
              } else if ('CUST_INFO_COMPANY' === _this.voInfo.getValue('custType')) {
                _this.voInfo.setItemDict('relation',()=>{
                  return _this.relationDict.filter(item => ['02','07','08','99'].contains(item.code));
                })
              } else {
                _this.voInfo.setItemDict('relation',null)
              }

              if (res){
                _this.voInfo.setValue('guaranteeType','09');
                _this.voInfo.setValueReadonly('guaranteeType',true)
              }
              // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
              switchGuarenteeCustType(row, _this.voInfo, "add");
              valiBlackList(row.id,'guarantorName');
            });
          }
        }}
      />
    );
  }); 
  } else {
    switchGuarenteeCustType({custType: _this.custType}, _this.voInfo, "modify");
  }

  showSupplierName();
  showSp();
  _this.voInfo.invoke('getGuaranteeType', {projManageId:props.param.projManageId,custCertificateNo:_this.voInfo.getValue('idNo')}).then((res) => {
    if (res){
      _this.voInfo.setValue('guaranteeType','09');
      _this.voInfo.setValueReadonly('guaranteeType',true)
    }
  });

  _this.relationDict = _this.voInfo.getDictItems('relation');
  if ('CUST_INFO_PERSON' === _this.voInfo.getValue('custType')) {
    _this.voInfo.setItemDict('relation',()=>{
      return _this.relationDict.filter(item => ['01','02','03','04','05','06','08','99'].contains(item.code));
    })
  } else if ('CUST_INFO_COMPANY' === _this.voInfo.getValue('custType')) {
    _this.voInfo.setItemDict('relation',()=>{
      return _this.relationDict.filter(item => ['02','07','08','99'].contains(item.code));
    })
  } else {
    _this.voInfo.setItemDict('relation',null)
  }
}

// 切换担保人客户类型
const switchGuarenteeCustType = (row, info, operType) => {
  if (operType === 'add') {
    // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
    if (row.custType === 'CUST_INFO_PERSON') {
      info.setValueReadonly('resolutionDocument',true);
      info.setItemText('parentCompanyName',() => { return ( null ) });
      info.setItemSuffix('parentCompanyName',() => { return ( null ) });
      info.setValueReadonly('parentCompanyName',true)
      info.setValue('resolutionDocument','1');
      info.setValue('parentCompanyName',null);
      info.setValue('parentCompanyId',null);
      info.setItemBottomTip('parentCompanyName',null);
    } else {
      info.setItemSuffix('parentCompanyName', () => {
        return (
          <DataTablePicker
            dataFormId="cust-custAll_Picker_Select_Company"
            pageSize={10}
            title = '请选择总公司'
            contextPath="cust"
            onOk={(e, row) => {
              if(row){
                _this.voInfo.setData({
                  parentCompanyName: row.custName,
                  parentCompanyId: row.id,
                });
                valiBlackList(row.id,'parentCompanyName');
              }
            }}
          />
        );
      });
      _this.voInfo.setItemText('parentCompanyName',()=>{
        return (<><Button onClick={clearSign}>{'清除'}</Button> </>)
      });
      _this.voInfo.setValueReadonly('resolutionDocument',false);
    }
  } else if (operType === 'modify') {
    // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
    if (_this.custType === 'CUST_INFO_PERSON') {
      _this.voInfo.setValueReadonly('resolutionDocument',true);
      _this.voInfo.setItemText('parentCompanyName',() => { return ( null ) });
      _this.voInfo.setItemSuffix('parentCompanyName',() => { return ( null ) });
      _this.voInfo.setValueReadonly('parentCompanyName',true)
    }
  }

}

const formReady = (voInfo) => {
  _this.voInfo = voInfo

  _this.voInfo.setItemOnChange('custType',(value)=>{
    let isPerson = 'CUST_INFO_PERSON'==value;
    _this.voInfo.setItemVisible('spouseNoticeLetter',isPerson);
  });

  if ('CUST_INFO_PERSON' === _this.voInfo.getValue('custType')) {
    _this.voInfo.setItemVisible('spouseNoticeLetter',true);
  } else {
    _this.voInfo.setItemVisible('spouseNoticeLetter',false);
  }

  _this.voInfo.setItemOnChange('spouseNoticeLetter',(value)=>{
    showSp()
  });

  _this.voInfo.setItemSuffix('parentCompanyName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Company"
        pageSize={10}
        title = '请选择总公司'
        contextPath="cust"
        onOk={(e, row) => {
          if(row){
            _this.voInfo.setData({
              parentCompanyName: row.custName,
              parentCompanyId: row.id,
            });
            valiBlackList(row.id,'parentCompanyName');
          }
        }}
      />
    );
  });

  _this.voInfo.setItemSuffix('spouseName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_ActualController"
        pageSize={10}
        openAdSearch={true}
        contextPath="cust"
        title = '请选择配偶'
        onOk={(e, row) => {
          if(row){
            let guarantorId =  _this.voInfo.getValue('guarantorId');
            if(guarantorId==row.id){
              _this.$Message.error('配偶与担保人不能为同一人')
              return false ;
            }
            _this.voInfo.setData({
              spouseName: row.custName,
              spouseId: row.id,
            });
            _this.guarantorId = row.id;
            _this.spouseName = row.spouseName;
            valiBlackList(row.id,'spouseName');
          }
        }}
      />
    );
  });

  _this.voInfo.setItemOnChange('guaranteeType',(value)=>{
    showSupplierName();
  });

  _this.voInfo.setItemOnChange('supplierId',(value)=>{
    let dict =_this.voInfo.getDictItems('supplierId')
    let supName =dict.find(x=>x.code == value)?.name
    _this.voInfo.setValue('supplierName',supName);
    let projAmtList = props.param.projAmtList;
    if (state.supList) {
      let suppInfoId = state.supList?.find(x=>x.custId == value)?.id
      let amt = projAmtList[('sup' + suppInfoId)]
      _this.voInfo.setValue('guaranteeAmt',amt);
    } else {
      _this.voInfo.setValue('guaranteeAmt',_this.projAmt);
    }
  });

  //若仅有一个担保人，默认为单方担保；若超过一个人，默认更新为多方联保，可更改为多方分保；
  let singleGuar = true;
  if(_this.guarId){//编辑
    if(_this.rowCount&&_this.rowCount>1){
      singleGuar = false;
    }
  }else{//新增
    if(_this.rowCount&&_this.rowCount>=1){
      singleGuar = false;
    }
  }
  if(singleGuar){
    // let dictItems = _this.voInfo.getDictItems('GuarFormSingle');
    // _this.voInfo.setItemDict('guaranteeForm',dictItems)
    if(!_this.guarId){
      _this.voInfo.setValue('guaranteeForm','1');
    }
  }else{
    // let dictItems = _this.voInfo.getDictItems('GuarFormMulti');
    // _this.voInfo.setItemDict('guaranteeForm',dictItems)
    if(!_this.guarId){
      _this.voInfo.setValue('guaranteeForm','2');
    }
  }
  if(_this.projAmt){
    _this.voInfo.setValue('guaranteeAmt',_this.projAmt);
  }
  _this.voInfo.setItemText('parentCompanyName',()=>{
    return (<><Button onClick={clearSign}>{'清除'}</Button> </>)
  })
}

const clearSign = () =>{
  _this.voInfo.setData({
    parentCompanyName: null,
    parentCompanyId: null,
  });
}

const valiBlackList = (custId,inputName) =>{
  _this.$rest.get(`/pre/projCredit/cust/findBlackList/${custId}`)
    .then((data) => {
      let msg = '';
      if(data&&data.length>0){
        if(data.includes('GreyList')){
          msg = msg + '灰名单客户，请关注！';
        }
        if(data.includes('BlackList')){
          msg = msg + '黑名单客户，请关注！';
        }
        
      }
      _this.voInfo.setItemBottomTip(inputName,msg)
    });
}

const showSp = ()=>{
  let spouseNoticeLetter = _this.voInfo.getValue('spouseNoticeLetter');
  let needNotice = 'Y'==spouseNoticeLetter;
  _this.voInfo.setItemVisible('spouseName',needNotice);
  if(!needNotice){
    _this.voInfo.setValue('spouseName',null);
    _this.voInfo.setValue('spouseId',null);
  } else {
    _this.voInfo.setValue('spouseName',_this.spouseName);
    _this.voInfo.setValue('spouseId',_this.guarantorId);
  }
}

const showSupplierName = ()=>{
  _this.voInfo.setItemVisible('supplierId',false);
  //关联供应商 supplierName
  //（1）条件展示，仅【担保类型 guaranteeType =买回担保、逐单保证金后置、保证金池、 逐单保证金前置、回购+逐单保证金后置】且【业务类型为直租/形回】且【存在多个供应商】的情况下，展示该字段；
  // （2）下拉选项值为该项目中的供应商（供应商信息模块的供应商）；
  let shoComm = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(_this.bizType);
  let guaranteeType = _this.voInfo.getValue('guaranteeType');
  if(shoComm&&['01','05','06','07','08'].includes(guaranteeType)){

    _this.$rest.get(`/pre/projCredit/sup/proj/${props.param.projManageId}/${props.param?.workflowTask?.taskDefKey}`, {})
        .then(res => {
        state.supList = res;
        if(res&&res.length>1){
          let dictItem = res.map(sup=>{
            return {"code":sup.custId,"name":sup.custName}
          })
          _this.voInfo.setItemVisible('supplierId',true);
          _this.voInfo.setItemDict('supplierId',dictItem);
        }
    })
    .catch(error => {
        // 处理异常
    })
   
  }else{
    _this.voInfo.setValue('supplierId',null);
  }
}

const saveGuarenteeSingle = (cb) => {
  if (_this.voInfo.getValue('custType') === 'CUST_INFO_COMPANY' && _this.voInfo.getValue('guaranteeType') === '09') {
    _this.$Message.warn("法人客户不能为共同债务人！");
    cb(true)
    return ;
  }
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo
}

const _renderGuarenteeSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-GuarenteeSingle"
          dataReady={dataReady}
          formReady={formReady}
          params={{guarId:props.param.guarId}}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveGuarenteeSingle,
  getData
})
</script>
<style lang='less'>

</style>
