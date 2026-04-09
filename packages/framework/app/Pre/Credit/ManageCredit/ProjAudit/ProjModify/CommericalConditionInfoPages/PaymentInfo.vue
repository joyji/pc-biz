<template>
  <component :is='_renderCalculateInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from "@amix/components"
import useBase from '@/hooks/useBase'
import { nextTick, onBeforeUnmount, onMounted , onUnmounted} from "vue";
import numeral from "numeral";
import PaymentCopyCount from './PaymentCopyCount.vue'
import {eventBus} from "@amix/tools";


const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
let insThis = {};
insThis.projManageId  = props.param.projManageId
insThis.relationType  = props.param.relationType
insThis.relationId  = props.param.relationId
insThis.bizType  = props.param.bizType
const state = reactive({
    readOnly:props.reading,
    extraReadOnly:false,
    leaseTerm:null,
    payCount:null,
    payCountDict:[],
    showExtra:['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(insThis.bizType),
    projAmt:null,
    error:false,
    bizType:props.param.bizType,
    hasValidateList:false,//是否已校验过列表
    refreshId:'',  //此参数用于参数不变时刷新dataReady和formReady
    evt:'',
})

const savePaymentInfo = (cb) => {
  return new Promise((resovle,reject)=>{
    if(state.showExtra){
      Promise.all([insThis.voList.saveWithoutValidate(),insThis?.voInfo?.saveWithoutValidate()]).then(r=>{
        insThis.voList.refresh();
        insThis?.voInfo?.refresh();
        resovle()
      }).catch(e=>{
        insThis.voList.refresh();
        insThis?.voInfo?.refresh();
        reject(e)
      })
    }else{
      Promise.all([insThis.voList.saveWithoutValidate()]).then(r=>{
        insThis.voList.refresh();
        resovle()
      }).catch(e=>{
        insThis.voList.refresh();
        reject(e)
      })
    }
   
  })
  
}
const beforeSubmit = (cb) => {
  let valiDropCount = new Promise((resovle,reject)=>{
    let data = insThis.voList.getData();
    if(data&&data.length>0){
      let totalAmt = data.map(x=>{return x.dropsAmt==null?0:x.dropsAmt}).reduce((a,b)=>{return numeral(a).add(b).value()},0);
      if(totalAmt!=state.projAmt){
        state.error=true;
        return reject('投放计划总额≠项目金额，请检查后修改！')

      }else{
        state.error=false;
        resovle()
      }
    }else{
      state.error=true;

      return reject('投放计划总额≠项目金额，请检查后修改！')
    }
  });
  return new Promise(async (resovle,reject)=>{
    if(state.showExtra){
      try {
        await insThis.voList.saveData()
        await insThis.voList.refresh()
        await insThis?.voInfo?.saveData();//依赖模板中的校验配置
        await valiDropCount
        resovle()
      } catch (e) {
        reject('投放信息校验不通过，请填写完整.')
      }
    }else{
      try {
        await insThis.voList.saveData()
        await insThis.voList.refresh()
        await valiDropCount
        resovle()
      } catch (e) {
        reject('投放信息校验不通过，请填写完整')
      }
    }
   
  })
  
}

const pushBizType = (value) =>{
  state.bizType = value
  if ('FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType) {
    insThis?.voInfo?.setValue('invoiceRequirementLot',null);
    insThis?.voInfo?.setValue('invoiceRequirementSeque',null);
    insThis?.voInfo?.setValue('invoiceRequirementScale',null);
    insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',false);
    nextTick(()=>{
      insThis?.voInfo?.setValue('vatInvoiceCopyAmt',null);
      nextTick(()=>{
        insThis?.voInfo?.saveWithoutValidate()
      })
    })
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
  } else {
    insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true);
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',false);
  }
}

const tableDataReady = (voList)=>{
  insThis.voList = voList
  refreshPayCount();
  insThis.seatBuckleNameDictItems = insThis.voList.getColumnDict('seatBuckleName')

  let row = insThis.voList.getData();
  if (!state.readOnly) {
    if(row[0]){
      if(row.length==1 && !state.readOnly){
        row[0]['dropsAmt'] = state.projAmt
      }
    }else{
      insThis.voList.setData([{dropsAmt:state.projAmt,
        seatBuckleName:state.prePaymentBuckle,
        dropsSequence:1,isDeleted:0,
        dropsNumber:1,
        relationId:insThis.relationId,
        relationType:insThis.relationType}]);
    }
  }
}

const tableFormReady = (voList)=>{
  insThis.voList = voList
  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: addPayment
    },{
      name: '复制',
      type: 'primary',
      onClick: copyPayment
    }, {
      name: '删除',
      type: 'danger',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deletePayment
    },]);
    // insThis.voList.addTemplate([<div style={{color:'red'}}>请注意，非第1笔投放款的延期支付月份需要大于等于1。</div>])
  }

  //延期支付月份，仅支持整数录入，可输入范围：0~租赁期限
  insThis.voList.addValidate('deferredMonthVal', (value, object) => {
    return new Promise((resolve, reject) => {
      if(state.leaseTerm==null){
        resolve({
          passed: false,
          message: '请先输入租赁期限'
        })
      }
      if (value==""||value==null||(parseInt(value) >= 0 && parseInt(value)<=state.leaseTerm) ) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '只可输入0~租赁期限'
        })
        
      }
    })
  });

  insThis.voList.addValidate('amtPositive', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) > 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为正数'
        })
        
      }
    })
  });

  insThis.voList.addValidate('dropsNumberCheck', (value, object) => {
    let flag = true;
    return new Promise((resolve, reject) => {
      if (value && parseFloat(value) > 0) {
        const numList = insThis.voList.getData().map(item => Number(item.dropsNumber));
        const maxNum = Math.max(...numList);
        for (let i = 1; i <= maxNum; i++) {
          if (!numList.includes(i)) {
            flag = false;
            break;
          }
        }
        if (flag) {
          resolve({passed:true})

           //每次校验成功的时候，把列表其他行都校验一遍，解决连续数校验成功，但仍显示红框问题。
           if(!state.hasValidateList){
            state.hasValidateList=true;
            validateList()
          }

        } else {
          state.hasValidateList=false;
          resolve({
            passed: false,
            message: '必须为连续的正数'
          })
        }
      }else{
        state.hasValidateList=false;
        resolve({
          passed: false,
          message: '必须为连续的正数'
        })
      }
    })
  });

}
const validateList = () => {
  let dataList=insThis.voList.getData();//当前页的数据
  const currentColumn = insThis.voList.getColumns().find(item => item.key === 'dropsNumber').colSource;
  dataList.forEach((item,idx)=>{
    insThis.voList.validateColumn(item.dropsNumber,item,idx,currentColumn);
  })
}
const setFirstRowRealOnly = ()=>{
  // if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
  //   let firstRow = insThis.voList.getData()[0];
  //   firstRow.deferredMonth = null
  //   insThis.voList.setCellReadOnly([firstRow.__key],['deferredMonth'])
  // }
}

const refreshPayCount = ()=>{
  if(state.readOnly){return;}
  let row = insThis.voList.getData();
  const numList = insThis.voList.getData().map(item => Number(item.dropsNumber));
  const maxNum = Math.max(...numList);
  if(maxNum){
    state.payCount = maxNum
  }
  let dictItem = [];
  let temp=row.map(it=>it.dropsNumber);
  temp.forEach(item=>{
    if(dictItem.length>0) {
      if (dictItem.filter(it => it.code === item).length === 0) {
        dictItem.push({code: item, name: item});
      }
    } else{
      dictItem.push({code: item, name: item});
    }
  })
  state.payCountDict = dictItem
  if(_this?.voInfo?.getValue('invoiceRequirementLot') &&_this?.voInfo?.getValue('invoiceRequirementLot') < state.payCount){
    insThis?.voInfo?.setValue('invoiceRequirementSeque',"1")
  // } else if (_this?.voInfo?.getValue('invoiceRequirementLot') &&_this?.voInfo?.getValue('invoiceRequirementLot') > state.payCount) {
  //   insThis?.voInfo?.setValue('invoiceRequirementLot',null)
  //   insThis?.voInfo?.setValue('invoiceRequirementSeque',null)
  //   insThis?.voInfo?.setValue('invoiceRequirementScale',null)
  }
  if(_this?.voInfo?.getValue('acceptanceRequirementLot') &&_this?.voInfo?.getValue('acceptanceRequirementLot') < state.payCount){
    _this?.voInfo.setValue('acceptanceRequirementSequence',"1")
  // } else if (_this?.voInfo?.getValue('acceptanceRequirementLot') &&_this?.voInfo?.getValue('acceptanceRequirementLot') > state.payCount) {
  //   insThis?.voInfo?.setValue('acceptanceRequirementLot',null)
  //   insThis?.voInfo?.setValue('acceptanceRequirementSequence',null)
  }
  setFirstRowRealOnly();
  // acceptanceRequirementSequenceOnchange(null);
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const leaseTermChange = (leaseTerm) => {
  state.leaseTerm = leaseTerm
}

const addCalRow = (projAmt,prePaymentBuckle,flag) => {
  if(flag){
  state.projAmt = projAmt
    return
  }
  state.projAmt = projAmt

  let row = insThis.voList.getData();
  if(row[0]){
    if(row.length==1){
      row[0]['dropsAmt'] = projAmt
    }
    // insThis.voList.setData(row)
  }else{
    insThis.voList.addRow({dropsAmt:projAmt,
      seatBuckleName:prePaymentBuckle,
      dropsSequence:1,isDeleted:0,
      dropsNumber:1,
      relationId:insThis.relationId,
      relationType:insThis.relationType},row.length);
  }
  // 取消关联测算的前期款
  // if (prePaymentBuckle !== null && prePaymentBuckle !== ''){
  //   const seatBuckleNameDictItems1 = insThis.seatBuckleNameDictItems.filter(item => prePaymentBuckle.indexOf(item.code)!=-1)
  //   insThis.voList.setColumnDict('seatBuckleName', seatBuckleNameDictItems1)
  //   let rows = insThis.voList.getData();
  //   let flag = false
  //   for (let i =1 ;i<rows.length;i++){
  //     if (rows[i]['seatBuckleName']!==null && rows[i]['seatBuckleName']!==''){flag=true}
  //   }
  //   if (rows.length>1 && !flag){
  //     rows[0]['seatBuckleName'] = prePaymentBuckle
  //   }
  // } else {
  //   insThis.voList.setColumnDict('seatBuckleName', null)
  // }

  refreshPayCount();
}


const copyPayment = ()=>{
  let count = insThis.voList.getSelectedRows().size();
  if(count > 10 || count === 0){
    _this.$Message.warn("请选中10条以内！")
    return
  }
  _this.$openModal(<PaymentCopyCount/>, {
    title:"复制",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if (component.getData().count>100 || component.getData().count==0) {
        _this.$Message.warn("请填写100以内的数值！")
        return
      }
      const selectedRows = insThis.voList.getSelectedRows()
      insThis.voList.saveWithoutValidate().then(() => {
        insThis.voList.invoke('copyPayment',{dataList:selectedRows,"count":component.getData().count}).then(()=>{
        modal.close();
        refreshPayCount();
        refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
        })
      });
    }
  })
}


// const addPayment = () => {
//   _this.$openLoading()
//   setTimeout(() => {
//     let row = insThis.voList.getData();
//     insThis.voList.addRow({
//       dropsSequence:row.length+1,
//       isDeleted:0,
//       relationId:insThis.relationId,
//       relationType:insThis.relationType});

//    nextTick(()=>{
//     insThis.voList.saveWithoutValidate().then(res=>{
//       insThis.voList.refresh()
//       refreshPayCount();
//       _this.$closeLoading()
//     }).catch((e)=>{
//       _this.$closeLoading()
//     });
//   })
//   },801)
// }

const addPayment = () => {
  _this.$openLoading()
  let row = insThis.voList.getData();
  let flag = false;
  if (row.length === 1){
    flag = true;
  }
  setTimeout(() => {
    insThis.voList.getAllData().then((data) => {
      var dataList = data.dataList;
      length = dataList.length;
      if (flag){
        length = 1
      }
      insThis.voList.addRow({
        dropsSequence:length+1,
        dropsNumber:length+1,
        isDeleted:0,
        relationId:insThis.relationId,
        relationType:insThis.relationType});

      nextTick(()=>{
        insThis.voList.saveWithoutValidate().then(res=>{
          insThis.voList.refresh()
          refreshPayCount();
          refresh();
          _this.$closeLoading()
      }).catch((e)=>{
        _this.$closeLoading()
        });
      })
    });
  },801)
}


const deletePayment = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除吗',
    onOk: () => {
      insThis.voList.saveWithoutValidate().then(() => {
        insThis.voList.deleteRows(selectedRows).then(r=>{
          refreshPayCount();
          refresh();
            })
          }
      )
    },
    onCancel() {
    }
  })
}

const invoiceRequirementScaleOnchange = (value)=>{
  insThis?.voInfo?.setValue('invoiceRequire',1)
  insThis?.voInfo?.setValue('acceptanceRequirement',1)
  insThis?.voInfo?.setValue('invoiceRequirementScale',value)
  if ('FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType) {
    insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',false);
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
  } else {
    if('2'==value){
      insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true);
      insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',false);
    }else{
      insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true);
      insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
      nextTick(()=>{
        insThis?.voInfo?.validateItem('vatInvoiceCopyAmt')
      })
    }
  }
  // if('1'==value&&'FORMAL_BACK_LEASE_NON_INVOICE'!==state.bizType){
  if('FORMAL_BACK_LEASE_NON_INVOICE'!==state.bizType){
    insThis?.voInfo?.invoke('getLeaseListTotalPrice',{relationId:insThis.relationId,
      relationType:insThis.relationType}).then((res) => {
      if (res) {
        insThis?.voInfo?.setValue('vatInvoiceCopyAmt',res)
      }
    })
  }
}

const acceptanceRequirementSequenceOnchange = (value) =>{
  if('2'==value){
    let acceptanceRequirementLot = insThis?.voInfo?.getValue('acceptanceRequirementLot');
    if(acceptanceRequirementLot < state.payCount){
      _this.$Message.error('仅最后一笔款项可选择“后” !');
      // nextTick(()=>{
        insThis?.voInfo?.setValue('acceptanceRequirementSequence','1');
      // });
      // return ;
    }
    
  }
  nextTick(()=>{
    changeData('acceptanceRequirementSequence',value);
      });
  
}

const infoDataReady = (voInfo) => {
  insThis.voInfo = voInfo
  
  insThis?.voInfo?.setValue('relationType',insThis.relationType);
  insThis?.voInfo?.setValue('relationId',insThis.relationId);

  if(state.showExtra){
     insThis?.voInfo?.invoke("checkProduct", {
      projManageId: insThis.projManageId,
      relationType: insThis.relationType,
      relationId: insThis.relationId,
       productId: ''
  }).then((res) => {
    if (res) {
      state.extraReadOnly = true;
      insThis?.voInfo?.setValue("invoiceRequirementLot", 1);
      insThis?.voInfo?.setValue("invoiceRequirementSeque", '1');
      insThis?.voInfo?.setValue("invoiceRequirementScale", '1');
      insThis?.voInfo?.setValue("acceptanceRequirementLot", res);
      insThis?.voInfo?.setValue("acceptanceRequirementSequence", '2');
      changeVatInvoiceCopyAmt();
      }
  }).catch((e) => {
    console.log("message:" + e.message);
    _this.$Message.error(e.message);
  });
    //仅直租\形回展示该字段
    renderExtraInfo();
  }
  // state.tempSave.push()
  if ('1' == insThis?.voInfo?.getValue("invoiceRequirementScale")){
    changeVatInvoiceCopyAmt();
  }
}
//发票要求、验收要求
const renderExtraInfo = ()=>{
  let invoiceRequirementSequeDict = insThis?.voInfo?.getDictItems('invoiceRequirementSeque')
  let invoiceRequirementScaleDict = insThis?.voInfo?.getDictItems('invoiceRequirementScale')
  let acceptanceRequirementSequenceDict = insThis?.voInfo?.getDictItems('acceptanceRequirementSequence')

  insThis?.voInfo?.setItemTemplate('invoiceRequire', (text, record, index) => {
    let data = insThis?.voInfo?.getData();
    console.log(insThis?.voInfo?.getValue('invoiceRequirementLot'));
    return (<div style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' ,width:'100%'}}>
      {'FORMAL_BACK_LEASE_NON_INVOICE'!==state.bizType &&<span style={{ fontSize: '14px', color: '#ff4d4f' }}>*</span>}
      第&nbsp;
      <Select
        style={{ width: '100px' }}
        options={state.payCountDict}
        value={data.invoiceRequirementLot}
        showDefault={false}
        readOnly={state.readOnly||'FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType || state.extraReadOnly}
        onChange={(value) => changeData('invoiceRequirementLot', value)}
      />&nbsp;<span>笔 付款</span>
      &nbsp;
      {insThis?.voInfo?.getValue('invoiceRequirementLot') &&insThis?.voInfo?.getValue('invoiceRequirementLot') < state.payCount ?
        <> &nbsp;
          <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
            前</div> &nbsp;收到
        </>
        :
        <>
          <Select
            style={{ width: '100px' }}
            options={invoiceRequirementSequeDict}
            value={data.invoiceRequirementSeque}
            showDefault={false}
            readOnly={state.readOnly||'FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType || state.extraReadOnly}
            onChange={(value) => changeData('invoiceRequirementSeque', value)} />
          &nbsp;&nbsp;收到</>
      }
      &nbsp;
      {insThis?.voInfo?.getValue('invoiceRequirementSeque')&&insThis?.voInfo?.getValue('invoiceRequirementSeque')==='2'?
        <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
            全部发票</div>
      :
      <Select
        style={{ width: '100px' }}
        options={invoiceRequirementScaleDict}
        value={data.invoiceRequirementScale}
        showDefault={false}
        readOnly={state.readOnly||'FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType || state.extraReadOnly}
        onChange={invoiceRequirementScaleOnchange}
      />}
      </div>)

  })
  insThis?.voInfo?.setItemTemplate('acceptanceRequirement',(text,record,index)=>{
    let data = insThis?.voInfo?.getData();
    return (<div style={{display:'flex',whiteSpace:'nowrap',alignItems:'center',width:'100%'}}>
      <span style={{fontSize:'14px',color:'#ff4d4f'}}>*</span>
      第&nbsp;<Select style={{width:'100px'}}options={state.payCountDict} value={data.acceptanceRequirementLot} showDefault={false} readOnly={state.readOnly || state.extraReadOnly} onChange={(value)=>changeData('acceptanceRequirementLot',value)}/>&nbsp;<span>笔 付款</span>
    {insThis?.voInfo?.getValue('acceptanceRequirementLot')&&insThis?.voInfo?.getValue('acceptanceRequirementLot')<state.payCount?<> &nbsp;<div style={{width:'100px',height:'27px',background:'rgb(247,247,247)',border:'1px solid rgb(217,217,217)',padding:'0 4px'}}>前</div> &nbsp;验货</>: <>   &nbsp;<Select style={{width:'100px'}} options={acceptanceRequirementSequenceDict} value={data.acceptanceRequirementSequence}showDefault={false} readOnly={state.readOnly || state.extraReadOnly} onChange={acceptanceRequirementSequenceOnchange}/>&nbsp;&nbsp;验货</> }
      </div>)

  })

 
  let value = insThis?.voInfo?.getValue('invoiceRequirementScale');
  if ('FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType) {
    insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',false);
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
  } else {
    if('2'==value){
      insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true);
      insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',false);
    }else{
      insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true);
      insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
      nextTick(()=>{
        insThis?.voInfo?.validateItem('vatInvoiceCopyAmt')
      })
    }
  }
}

const infoFormReady = (voInfo) =>{
  insThis.voInfo = voInfo

  insThis?.voInfo?.setItemOnChange('invoiceRequirementLot',()=>{
    if(_this?.voInfo?.getValue('invoiceRequirementLot') &&_this?.voInfo?.getValue('invoiceRequirementLot') < state.payCount){
      insThis?.voInfo?.setValue('invoiceRequirementSeque',"1")
    }
    // insThis?.voInfo?.validateItem('invoiceRequire')
  })
  // insThis?.voInfo?.setItemOnChange('invoiceRequirementSeque',()=>{
  //   insThis?.voInfo?.validateItem('invoiceRequire')
  // })
  insThis?.voInfo?.setItemOnChange('invoiceRequirementScale',(value)=>{
    console.log(value,'invoiceRequirementScale');
    if ('FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType) {
      insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',false);
      insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
    } else {
      if(value==='2'){
        insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true)
      }else{
        insThis?.voInfo?.setItemRequired('vatInvoiceCopyAmt',true)
      }
    }
    // insThis?.voInfo?.validateItem('invoiceRequire')
  })
  insThis?.voInfo?.setItemOnChange('acceptanceRequirementLot',()=>{
    if(insThis?.voInfo?.getValue('acceptanceRequirementLot') &&insThis?.voInfo?.getValue('acceptanceRequirementLot') < state.payCount){
      insThis?.voInfo?.setValue('acceptanceRequirementSequence',"1")
    }
    // insThis?.voInfo?.validateItem('acceptanceRequirement')
  })
  // insThis?.voInfo?.setItemOnChange('acceptanceRequirementSequence',()=>{
  //   insThis?.voInfo?.validateItem('acceptanceRequirement')
  // })
  insThis?.voInfo?.addValidate('checkInvoiceRequire', (value, record) => {
    return new Promise((resolve, reject) => {
      if ('FORMAL_BACK_LEASE_NON_INVOICE'===state.bizType) {
        resolve({passed:true})
      } else {
        if (insThis?.voInfo?.getValue('invoiceRequirementLot')&&insThis?.voInfo?.getValue('invoiceRequirementSeque')&&insThis?.voInfo?.getValue('invoiceRequirementScale')) {
          resolve({passed:true})
        }else{
          resolve({
            passed: false,
            message: '此项必输'
          })
        }
      }
    })
  });
  insThis?.voInfo?.addValidate('checkAcceptanceRequirement', (value, record) => {

    return new Promise((resolve, reject) => {
      if (insThis?.voInfo?.getValue('acceptanceRequirementLot')&&insThis?.voInfo?.getValue('acceptanceRequirementSequence')) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '此项必输'
        })
        
      }
    })
  });


}

const changeData = (key,value)=>{
  insThis?.voInfo?.setValue('invoiceRequire',1)
  insThis?.voInfo?.setValue('acceptanceRequirement','1')
  insThis?.voInfo?.setValue(key,value)
  if(key==='invoiceRequirementSeque'){
    if(value==='2'){
      insThis?.voInfo?.setValue('invoiceRequirementScale','2')
    }else{
      insThis?.voInfo?.setValue('invoiceRequirementScale','1')
    }
  }
  // if ('1'===insThis?.voInfo?.getValue('invoiceRequirementScale')&&'FORMAL_BACK_LEASE_NON_INVOICE'!==state.bizType) {
  if ('FORMAL_BACK_LEASE_NON_INVOICE'!==state.bizType) {
  // if (key === 'invoiceRequirementLot'&&'1'===insThis?.voInfo?.getValue('invoiceRequirementScale')) {
    insThis?.voInfo?.invoke('getLeaseListTotalPrice',{relationId:insThis.relationId,
      relationType:insThis.relationType}).then((res) => {
      if (res) {
        insThis?.voInfo?.setValue('vatInvoiceCopyAmt',res)
      }
    })
  }
  if ('1'===insThis?.voInfo?.getValue('invoiceRequirementScale')){
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',true);
  } else {
    insThis?.voInfo?.setValueReadonly('vatInvoiceCopyAmt',false);
  }
}

const changeInfo= (properties, values, allValues)=>{
  state.hasValidateList=false;
  if (values === 'seatBuckleName'){
    let seatBuckleName_c = properties.seatBuckleName;
    let dropsSequence_c = properties.dropsSequence;
    let rows = insThis.voList.getData();
    if (rows.length !== 1 && seatBuckleName_c !== null && seatBuckleName_c !== '') {
      rows.forEach(row => {
        if (row.dropsSequence !== dropsSequence_c && row.seatBuckleName !== null && row.seatBuckleName !== '') {
          seatBuckleName_c.split(',').forEach(item=>{
            if (row.seatBuckleName.indexOf(item) !==-1) {
              _this.$Modal.confirm({
                title: '确认',
                content: '第'+row.dropsSequence+'笔投放记录中已关联该前期款进行坐扣，是否修改？',
                onOk: () => {
                  row.seatBuckleName = row.seatBuckleName.split(',').filter(i=>i!==item)
                },
                onCancel: () => {
                  let currentRow = rows.find(i=>i.dropsSequence===properties.dropsSequence)
                  currentRow.seatBuckleName=currentRow.seatBuckleName.split(',').filter(i=>i!==item)||[]
                }
              })
            }
          })
        }
      })
    }
  }
  refreshPayCount();
}

const refresh = ()=>{
  insThis.voList?.refresh&&insThis.voList?.refresh();
  state.refreshId=Math.uuid();
  state.extraReadOnly = false;
  if(state.showExtra){
    insThis.voInfo?.refresh&&insThis.voInfo?.refresh();
  }
}

const changeVatInvoiceCopyAmt = ()=>{
  insThis?.voInfo?.invoke('getLeaseListTotalPrice',{relationId:insThis.relationId,
    relationType:insThis.relationType}).then((res) => {
    if (res) {
      insThis?.voInfo?.setValue('vatInvoiceCopyAmt',res)
    }
  })
}

const _renderCalculateInfo = () => {
  return (
    <>{state.error?<div style={{color:'red',position:'absolute',top:'65px',left:'300px',zIndex:3}}>投放计划总额≠项目金额，请检查后修改！</div>:undefined}
      <DataTable
          dataFormId="credit-CopyPaymentInfo"
          dataReady={tableDataReady}
          selectionType='multiple'   
          editMode={!state.readOnly}
          formReady={tableFormReady}
          onChange={changeInfo}
          contextPath={'pre'}
          params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
          scroll={{
            x:2000,
            y:700
          }}
          pageSize={0}
          enableTotal
          //hiddenSerial={true}
          reading={state.readOnly}     />
          {state.showExtra&&    <DetailInfo
            dataFormId="credit-CopyPaymentExtra"
            dataReady={infoDataReady}
            saveMessageEnable={false}
            formReady={infoFormReady}
            params={{
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              refreshId:state.refreshId
              }}
          reading={state.readOnly}
          contextPath={'pre'}
        />}
          </>
  )
}

const autoCopyPaymentRefresh = (evt) => {
  console.log(evt);
  state.evt = evt;
  if(state.showExtra){
    insThis?.voInfo?.invoke("checkProduct", {
      projManageId: insThis.projManageId,
      relationType: insThis.relationType,
      relationId: insThis.relationId,
      productId: state.evt
    }).then((res) => {
      if (res) {
        state.extraReadOnly = true;
        insThis?.voInfo?.setValue("invoiceRequirementLot", 1);
        insThis?.voInfo?.setValue("invoiceRequirementSeque", '1');
        insThis?.voInfo?.setValue("invoiceRequirementScale", '1');
        insThis?.voInfo?.setValue("acceptanceRequirementLot", res);
        insThis?.voInfo?.setValue("acceptanceRequirementSequence", '2');
        changeVatInvoiceCopyAmt();
      }else {
        state.extraReadOnly = false;
      }
      //仅直租\形回展示该字段
      renderExtraInfo();
    }).catch((e) => {
      console.log("message:" + e.message);
      _this.$Message.error(e.message);
    });
  }
}


// onMounted(() => {
//   nextTick(()=>{
//     eventBus.on('copyPaymentRefresh', autoCopyPaymentRefresh)
//   });
// })
//
// onBeforeUnmount(()=>{
//   eventBus.off('copyPaymentRefresh', autoCopyPaymentRefresh)
// })

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})


defineExpose({
  // 暴露方法供父组件调用
  savePaymentInfo,
  addCalRow,
  leaseTermChange,
  beforeSubmit,
  pushBizType,
  refresh,
  changeVatInvoiceCopyAmt,
  autoCopyPaymentRefresh,
})
</script>
<style lang='less'>

</style>
