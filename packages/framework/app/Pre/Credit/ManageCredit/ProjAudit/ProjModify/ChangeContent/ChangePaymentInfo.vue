<template>
  <component :is='_renderCalculateInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from "@amix/components"
import { nextTick, onUnmounted } from "vue";
import numeral from "numeral";

const props = defineProps(["param","reading",'compareL','compareR','showDiff','compareListId','compareInfoId'])
let _this  = getCurrentInstance().proxy
let insThis={}
insThis.projManageId  = props.param.projManageId
insThis.relationType  = props.param.relationType
insThis.relationId  = props.param.relationId
insThis.bizType  = props.param.bizType
const state = reactive({
    readOnly:props.reading,
    leaseTerm:null,
    payCount:null,
    payCountDict:[],
    showExtra:['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(insThis.bizType),
    projAmt:null,
    error:false,
})
const savePaymentInfo = (cb) => {
  return new Promise((resovle,reject)=>{
    if(state.showExtra){
      Promise.all([insThis.voList.saveWithoutValidate(),insThis.voInfo.saveWithoutValidate()]).then(r=>{
        insThis.voList.refresh();
        insThis.voInfo.refresh();
        resovle()
      }).catch(e=>{
        reject(e)
      })
    }else{
      Promise.all([insThis.voList.saveWithoutValidate()]).then(r=>{
        insThis.voList.refresh();
        resovle()
      }).catch(e=>{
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
        reject('投放计划总额≠项目金额，请检查后修改！')

      }else{
        state.error=false;
        resovle()
      }
    }else{
      state.error=true;

      reject('投放计划总额≠项目金额，请检查后修改！')
    }
  });
  return new Promise((resovle,reject)=>{
    if(state.showExtra){
      Promise.all([valiDropCount,insThis.voList.saveData(),insThis.voInfo.saveData()]).then(r=>{
        insThis.voList.refresh();
        insThis.voInfo.refresh();
        resovle()
      }).catch(e=>{
        reject(e)
      })
    }else{
      Promise.all([valiDropCount,insThis.voList.saveData()]).then(r=>{
        insThis.voList.refresh();
        resovle()
      }).catch(e=>{
        reject(e)
      })
    }
   
  })
  
}

const tableDataReady = (voList)=>{
  insThis.voList = voList
  refreshPayCount();
}

//监听table值改变事件
const tableOnChange = (record,code) => {
  refreshPayCount();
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
    }, {
      name: '删除',
      type: 'danger',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deletePayment
    },]);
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
        } else {
          resolve({
            passed: false,
            message: '必须为连续的正数'
          })
        }
      }else{
        resolve({
          passed: false,
          message: '必须为连续的正数'
        })
      }
    })
  });

}

const setFirstRowRealOnly = ()=>{
  if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
    let firstRow = insThis.voList.getData()[0];
    firstRow.deferredMonth = null
    insThis.voList.setCellReadOnly([firstRow.__key],['deferredMonth'])
  }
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
  setFirstRowRealOnly();
  // acceptanceRequirementSequenceOnchange(null);
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const leaseTermChange = (leaseTerm) => {
  state.leaseTerm = leaseTerm
}

const addCalRow = (projAmt,prePaymentBuckle) => {
  state.projAmt = projAmt
  let row = insThis.voList.getData();
  if(row[0]){
    if(row.length==1){
      row[0]['dropsAmt'] = projAmt
    }
    // insThis.voList.setData(row)
  }else{
    if(row.length===0){
      insThis.voList.setData([{
      dropsAmt:projAmt,
      seatBuckleName:prePaymentBuckle,
      dropsSequence:1,isDeleted:0,
      dropsNumber:1,
      relationId:insThis.relationId,
      relationType:insThis.relationType
      }])
    }
  }
  refreshPayCount();
}

const addPayment = () => {
  _this.$openLoading()
  let row = insThis.voList.getData();
  insThis.voList.addRow({
      dropsSequence:row.length+1,isDeleted:0,
      dropsNumber:row.length+1,
      relationId:insThis.relationId,
      relationType:insThis.relationType},row.length);
      
  insThis.voList.saveWithoutValidate().then(res=>{
      insThis.voList.refresh()
      refreshPayCount();
      // insThis.voInfo.refresh()
      _this.$closeLoading()
  }).catch((e)=>{
    _this.$closeLoading()
    });

}

const deletePayment = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除吗',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
      refreshPayCount();
    },
    onCancel() {
    }
  })
}

const invoiceRequirementScaleOnchange = (value)=>{
  insThis.voInfo.setValue('invoiceRequire',1)
  insThis.voInfo.setValue('acceptanceRequirement',1)
  insThis.voInfo.setValue('invoiceRequirementScale',value)
  if('2'==value){
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt',true);
  }else{
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt',false);
    nextTick(()=>{
      insThis.voInfo.validateItem('vatInvoiceCopyAmt')
    })
  }
}

const acceptanceRequirementSequenceOnchange = (value) =>{
  if('2'==value){
    let acceptanceRequirementLot = insThis.voInfo.getValue('acceptanceRequirementLot');
    if(acceptanceRequirementLot < state.payCount){
      _this.$Message.error('仅最后一笔款项可选择“后” !');
      // nextTick(()=>{
        insThis.voInfo.setValue('acceptanceRequirementSequence','1');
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
  
  insThis.voInfo.setValue('relationType',insThis.relationType);
  insThis.voInfo.setValue('relationId',insThis.relationId);

  if(state.showExtra){
    //仅直租\形回展示该字段
    renderExtraInfo();
  }
  // state.tempSave.push()
}

const renderExtraInfo = ()=>{
  let data = insThis.voInfo.getData();
  let invoiceRequirementSequeDict = insThis.voInfo.getDictItems('invoiceRequirementSeque')
  let invoiceRequirementScaleDict = insThis.voInfo.getDictItems('invoiceRequirementScale')
  let acceptanceRequirementSequenceDict = insThis.voInfo.getDictItems('acceptanceRequirementSequence')

  insThis.voInfo.setItemTemplate('invoiceRequire', (text, record, index) => {
    console.log(insThis.voInfo.getValue('invoiceRequirementLot'));
    return (<div style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' ,width:'100%'}}>
      <span style={{ fontSize: '14px', color: '#ff4d4f' }}>*</span>
      第&nbsp;
      <Select
        style={{ width: '100px' }}
        options={state.payCountDict}
        value={data.invoiceRequirementLot}
        showDefault={false}
        readOnly={state.readOnly}
        onChange={(value) => changeData('invoiceRequirementLot', value)}
      />&nbsp;<span>笔 付款</span>
      &nbsp;
      {insThis.voInfo.getValue('invoiceRequirementLot') &&insThis.voInfo.getValue('invoiceRequirementLot') < state.payCount ?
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
            readOnly={state.readOnly}
            onChange={(value) => changeData('invoiceRequirementSeque', value)} />
          &nbsp;&nbsp;收到</>
      }
      &nbsp;
      {insThis.voInfo.getValue('invoiceRequirementSeque')&&insThis.voInfo.getValue('invoiceRequirementSeque')==='2'?
        <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
            全部发票</div>
      :
      <Select
        style={{ width: '100px' }}
        options={invoiceRequirementScaleDict}
        value={data.invoiceRequirementScale}
        showDefault={false}
        readOnly={state.readOnly}
        onChange={invoiceRequirementScaleOnchange}
      />}
      </div>)

  })
  insThis.voInfo.setItemTemplate('acceptanceRequirement',(text,record,index)=>{
    
    return (<div style={{display:'flex',whiteSpace:'nowrap',alignItems:'center',width:'100%'}}>
      <span style={{fontSize:'14px',color:'#ff4d4f'}}>*</span>
      第&nbsp;<Select style={{width:'100px'}}options={state.payCountDict} value={data.acceptanceRequirementLot} showDefault={false} readOnly={state.readOnly} onChange={(value)=>changeData('acceptanceRequirementLot',value)}/>&nbsp;<span>笔 付款</span>
    {insThis.voInfo.getValue('acceptanceRequirementLot')&&insThis.voInfo.getValue('acceptanceRequirementLot')<state.payCount?<> &nbsp;<div style={{width:'100px',height:'27px',background:'rgb(247,247,247)',border:'1px solid rgb(217,217,217)',padding:'0 4px'}}>前</div> &nbsp;验货</>: <>   &nbsp;<Select style={{width:'100px'}} options={acceptanceRequirementSequenceDict} value={data.acceptanceRequirementSequence}showDefault={false} readOnly={state.readOnly} onChange={acceptanceRequirementSequenceOnchange}/>&nbsp;&nbsp;验货</> }
      </div>)

  })

 
  let value = insThis.voInfo.getValue('invoiceRequirementScale');
  if('2'==value){
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt',true);
  }else{
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt',false);
    nextTick(()=>{
      insThis.voInfo.validateItem('vatInvoiceCopyAmt')
    })
  }
}

const infoFormReady = (voInfo) =>{
  insThis.voInfo = voInfo
}

const changeData = (key,value)=>{
  insThis.voInfo.setValue('invoiceRequire',1)
  insThis.voInfo.setValue('acceptanceRequirement','1')

  insThis.voInfo.setValue(key,value)
}



const _renderCalculateInfo = () => {
  return (
    <>
      <div class="pnl-credit-PaymentInfo">
      <DataTable
          dataFormId="credit-CopyPaymentInfo"
          dataReady={tableDataReady}
          editMode={!state.readOnly}
          closeSelection={true}
          formReady={tableFormReady}
          params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
            compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareListId}
          showDiff={props.showDiff}
          contextPath={'pre'}
          reading={state.readOnly}
          hiddenSerial={true}
          onChange={tableOnChange}
      />
          {state.showExtra&&    <DetailInfo
            dataFormId="credit-CopyPaymentExtra"
            dataReady={infoDataReady}
            formReady={infoFormReady}
            params={{
              relationType:props.param.relationType,
              relationId:props.param.relationId}}
              compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareInfoId}
          showDiff={props.showDiff}
          reading={state.readOnly}
          contextPath={'pre'}
        />}
      </div>
          </>
  )
}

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
})
</script>
<style lang='less'>

</style>
