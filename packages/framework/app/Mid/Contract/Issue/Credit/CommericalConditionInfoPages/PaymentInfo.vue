<template>
  <component :is="_renderCalculateInfo"></component>
  <component :is="_renderCondition" v-show="state.showExtra"></component>
</template>

<script lang="jsx" setup>
import {DataTable} from "@amix/components"

import {nextTick, onMounted, onUnmounted} from "vue";
import numeral from "numeral";
import { useAppStore } from "@/stores/app";

const props = defineProps(["param","reading",'compareL','compareR','compareInfoId','compareListId','showDiff','compare','originalContractApplyId','isChange','isCompare','contractApplyId','changePaymentListReady','changePaymentInfoReady'])
const _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId
insThis.relationType  = props.param.relationType
insThis.relationId  = props.param.relationId
insThis.bizType  = props.param.bizType
const store = useAppStore()
const state = reactive({
    readOnly:props.reading,
    leaseTerm:null,
    payCount:null,
    payCountDict:[],
    showExtra:['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(insThis.bizType),
    projAmt:null,
    error:false,
    vatInvoiceCopyAmtRequired: false,
    curTaskDefKey: props.param?.workflowTask?.taskDefKey,
    extraReadOnly: props.reading,
})

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})


const savePaymentInfo = (cb) => {
  return new Promise((resolve,reject)=>{
    if(state.showExtra){
      Promise.all([insThis.voList.saveData(),insThis.voInfo.saveData()]).then(r=>{
        insThis.voList.refresh();
        insThis.voInfo.refresh();
        resolve(r)
      }).catch(e=>{
        reject(e)
      })
    }else{
      Promise.all([insThis.voList.saveData()]).then(r=>{
        insThis.voList.refresh();
        resolve()
      }).catch(e=>{
        reject(e)
      })
    }
   
  })
  
}
const refresh = ()=>{
  insThis.voList.refresh();
  insThis.voInfo.refresh();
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
  console.log('props.param', props);

  insThis.voList = voList
  props.changePaymentListReady&&props.changePaymentListReady()
  if(props.showDiff) {
    insThis.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        insThis.voList.setRowClass(record.dropsSequence, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete'){
        insThis.voList.setRowClass(record.dropsSequence, 'ro-table-diff-delete')
      }
    })
  }
  refreshPayCount();
}

const tableFormReady = (voList)=>{
  insThis.voList = voList
  if(state.readOnly || (state.curTaskDefKey !== 'ContractIssueFlow_05' && state.curTaskDefKey !== 'ContractChangeFlow_05')){
    insThis.voList.setColumnsReadOnly('dropsNumber');
    // insThis.voList.addButton([
    //   {
    //   name: '新增',
    //   type: 'primary',
    //   icon: 'Icon-Btn-Add-2',
    //   onClick: addPayment
    // }, {
    //   name: '删除',
    //   type: 'danger',
    //   selectBind: rows => isBtnDisabled(rows),
    //   onClick: deletePayment
    // },]);
  }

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

  // 延期支付月份，仅支持整数录入，可输入范围：0~租赁期限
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

  insThis.voList.addValidate('amtPositive', amtPositive);

}

// 监听table值改变事件
const tableOnChange = (record,code) => {
  refreshPayCount();
}

const amtPositive = (value, object) => {
  return new Promise((resolve, reject) => {
    if(Object.keys(object).includes('vatInvoiceCopyAmt') && !state.vatInvoiceCopyAmtRequired){
      resolve({ passed: true })
      return
    }
    if (value == null || parseFloat(value) > 0) {
      resolve({ passed: true })
    } else {
      resolve({
        passed: false,
        message: '必须为正数'
      })

    }
  })
}

const setFirstRowRealOnly = ()=>{
  if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
    let firstRow = insThis.voList.getData()[0];
    firstRow.deferredMonth = null
    insThis.voList.setCellReadOnly([firstRow.__key],['deferredMonth'])
  }
}

const refreshPayCount = () => {
  if(state.readOnly){return;}
  const rows = insThis.voList.getData();
  if(rows && rows.length > 0) {
    const dictItem = [];
    const temp = rows.map(it=>it.dropsNumber);
    temp.forEach(item=>{
      if(dictItem.length>0) {
        if (dictItem.filter(it => it.code === item).length === 0) {
          dictItem.push({code: item, name: item});
        }
      } else{
        dictItem.push({code: item, name: item});
      }
    })
    state.payCountDict = dictItem;

    const numList = rows.map(item => Number(item.dropsNumber));
    const maxNum = Math.max(...numList);
    if(maxNum ){
      state.payCount = maxNum
    }

    if (insThis.voInfo.getValue('invoiceRequirementLot') && insThis.voInfo.getValue('invoiceRequirementLot') < state.payCount) {
      insThis.voInfo.setValue('invoiceRequirementSeque', '1');
    }

    if (insThis.voInfo.getValue('invoiceRequirementSeque')&&insThis.voInfo.getValue('invoiceRequirementSeque')==='2') {
      insThis.voInfo.setValue('invoiceRequirementScale', '1');
    }

    if (insThis.voInfo.getValue('acceptanceRequirementLot')&&insThis.voInfo.getValue('acceptanceRequirementLot')<state.payCount) {
      insThis.voInfo.setValue('acceptanceRequirementSequence', '1');
    }

  }
  else {
    state.payCountDict = [];
    state.payCount = ref(0);
  }
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const leaseTermChange = (leaseTerm) => {
  state.leaseTerm = leaseTerm
}

const addCalRow = (projAmt,prePaymentBuckle) => {
  // state.projAmt = projAmt
  // let row = insThis.voList.getData();
  // if(row[0]){
  //   if(row.length<1){
  //     row[0]['dropsAmt'] = projAmt
  //   }
  //   // insThis.voList.setData(row)
  // }else{
  //   insThis.voList.addRow({dropsAmt:projAmt,
  //     seatBuckleName:prePaymentBuckle,
  //     dropsSequence:1,isDeleted:0,
  //     relationId:insThis.relationId,
  //     relationType:insThis.relationType},row.length);
  // }
  // refreshPayCount();
}

const addPayment = () => {
  _this.$openLoading()
  let row = insThis.voList.getData();
  insThis.voList.addRow({
      dropsSequence:row.length+1,isDeleted:0,
      dropsNumber:row.length+1,
      relationId:insThis.relationId,
      deferredMonth:'',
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

const invoiceRequirementScaleOnchange = (value) => {
  insThis.voInfo.setValue('invoiceRequire', 1)
  insThis.voInfo.setValue('acceptanceRequirement', 1)
  insThis.voInfo.setValue('invoiceRequirementScale', value)
  if ('2' == value) {
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', true);
    insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', false)
    state.vatInvoiceCopyAmtRequired = true;
  } else {
    insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', true);
    state.vatInvoiceCopyAmtRequired = false;
    insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', true)
  }

  updateVatInvoiceCopyAmt();


  nextTick(() => {
    insThis.voInfo.validateItem('vatInvoiceCopyAmt')
  })
}

const updateVatInvoiceCopyAmt = () => {
  insThis.voInfo.invoke('getLeaseListTotalPrice', {
    contractApplyId: props.contractApplyId ? props.contractApplyId : props?.param?.contractApplyId
  }).then((res) => {
    if (res) {
      insThis.voInfo.setValue('vatInvoiceCopyAmt', res)
    }
  })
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

  const productId = insThis.voInfo.getValue('productId');

  state.extraReadOnly = state.readOnly || productId === 'JRCP2025010019';

  if(state.showExtra){
    // 仅直租\形回展示该字段
    renderExtraInfo();
  }
  state.isReady = true
  // state.tempSave.push()
}

const renderExtraInfo = ()=>{
  let invoiceRequirementSequeDict = insThis.voInfo.getDictItems('invoiceRequirementSeque')
  let invoiceRequirementScaleDict = insThis.voInfo.getDictItems('invoiceRequirementScale')
  let acceptanceRequirementSequenceDict = insThis.voInfo.getDictItems('acceptanceRequirementSequence')
  if(props.showDiff){
    let compareData =  store.getCompareData(props.compareInfoId)
    let oldData = undefined
    if(props.showDiff&&compareData['left']){
    oldData = compareData['left']
    }
    if(!oldData){
      return
    }
    const {invoiceRequirementLot,invoiceRequirementSeque,invoiceRequirementScale,acceptanceRequirementLot,acceptanceRequirementSequence} = oldData;

    if(insThis.bizType !== 'FORMAL_BACK_LEASE_NON_INVOICE'){
      insThis.voInfo.setItemTemplate('invoiceRequire', (text, record, index) => {
        let data = insThis.voInfo.getData();
        return (<div style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' ,width:'100%'}}>
          <span style={{ fontSize: '14px', color: '#ff4d4f' }}>*</span>
          第&nbsp;
          <Select
              style={{ width: '100px',background:invoiceRequirementLot&&invoiceRequirementLot!==data.invoiceRequirementLot?'#FFECE8':'' }}
              options={state.payCountDict}
              value={data.invoiceRequirementLot}
              showDefault={false}
              readOnly={state.extraReadOnly}
              onChange={(value) => changeData('invoiceRequirementLot', value)}
          />&nbsp;<span>笔 付款</span>
          &nbsp;
          {insThis.voInfo.getValue('invoiceRequirementLot') &&insThis.voInfo.getValue('invoiceRequirementLot') < state.payCount ?
              <> &nbsp;
                <div style={{ width: '100px', height: '27px', background: invoiceRequirementSeque!==data.invoiceRequirementSeque?'#FFECE8':'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
                  前</div> &nbsp;取得
              </>
              :
              <>
                <Select
                    style={{ width: '100px',background:invoiceRequirementSeque!==data.invoiceRequirementSeque?'#FFECE8':'' }}
                    options={invoiceRequirementSequeDict}
                    value={data.invoiceRequirementSeque}
                    showDefault={false}
                    readOnly={state.extraReadOnly}
                    onChange={(value) => changeData('invoiceRequirementSeque', value)} />
                &nbsp;&nbsp;取得</>
          }
          &nbsp;
          {insThis.voInfo.getValue('invoiceRequirementSeque')&&insThis.voInfo.getValue('invoiceRequirementSeque')==='2'?
              <div style={{ width: '100px', height: '27px', background: invoiceRequirementScale!==data.invoiceRequirementScale?'#FFECE8':'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
                全部发票</div>
              :
              <Select
                  style={{ width: '100px' , background: invoiceRequirementScale!==data.invoiceRequirementScale?'#FFECE8':'rgb(247,247,247)'}}
                  options={invoiceRequirementScaleDict}
                  value={data.invoiceRequirementScale}
                  showDefault={false}
                  readOnly={state.extraReadOnly}
                  onChange={invoiceRequirementScaleOnchange}
              />}
        </div>)

      })

      let value = insThis.voInfo.getValue('invoiceRequirementScale');
      if ('2' == value) {
        insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', true);
        state.vatInvoiceCopyAmtRequired = true;
        insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', false)
      } else {
        insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', true);
        state.vatInvoiceCopyAmtRequired = false;
        insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', true)
      }
      nextTick(() => {
        insThis.voInfo.validateItem('vatInvoiceCopyAmt')
      })
    } else {
      insThis.voInfo.setItemVisible('invoiceRequire',false)
      insThis.voInfo.setItemVisible('vatInvoiceCopyAmt',false)
    }

    insThis.voInfo.setItemTemplate('acceptanceRequirement',(text,record,index)=>{
      let data = insThis.voInfo.getData();
      return (<div style={{display:'flex',whiteSpace:'nowrap',alignItems:'center',width:'100%'}}>
        <span style={{fontSize:'14px',color:'#ff4d4f'}}>*</span>
        第&nbsp;<Select style={{width:'100px',background:acceptanceRequirementLot!==data.acceptanceRequirementLot?'#FFECE8':''}}options={state.payCountDict} value={data.acceptanceRequirementLot} showDefault={false} readOnly={state.extraReadOnly} onChange={(value)=>changeData('acceptanceRequirementLot',value)}/>&nbsp;<span>笔 付款</span>
        {insThis.voInfo.getValue('acceptanceRequirementLot')&&insThis.voInfo.getValue('acceptanceRequirementLot')<state.payCount?<> &nbsp;<div style={{width:'100px',height:'27px',background:acceptanceRequirementLot!==data.acceptanceRequirementLot?'#FFECE8':'rgb(247,247,247)',border:'1px solid rgb(217,217,217)',padding:'0 4px'}}>前</div> &nbsp;验收</>: <>   &nbsp;<Select style={{width:'100px',background:acceptanceRequirementSequence&&acceptanceRequirementSequence!==data.acceptanceRequirementSequence?'#FFECE8':''}} options={acceptanceRequirementSequenceDict} value={data.acceptanceRequirementSequence}showDefault={false} readOnly={state.extraReadOnly} onChange={acceptanceRequirementSequenceOnchange}/>&nbsp;&nbsp;验收</> }
      </div>)
    })
  }else{
    if(insThis.bizType !== 'FORMAL_BACK_LEASE_NON_INVOICE'){
      insThis.voInfo.setItemTemplate('invoiceRequire', (text, record, index) => {
        let data = insThis.voInfo.getData();

        return (<div style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' ,width:'100%'}}>
          <span style={{ fontSize: '14px', color: '#ff4d4f' }}>*</span>
          第&nbsp;
          <Select
              style={{ width: '100px' }}
              options={state.payCountDict}
              value={data.invoiceRequirementLot}
              showDefault={false}
              readOnly={state.extraReadOnly}
              onChange={(value) => changeData('invoiceRequirementLot', value)}
          />&nbsp;<span>笔 付款</span>
          &nbsp;
          {insThis.voInfo.getValue('invoiceRequirementLot') &&insThis.voInfo.getValue('invoiceRequirementLot') < state.payCount ?
              <> &nbsp;
                <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
                  前</div> &nbsp;取得
              </>
              :
              <>
                <Select
                    style={{ width: '100px' }}
                    options={invoiceRequirementSequeDict}
                    value={data.invoiceRequirementSeque}
                    showDefault={false}
                    readOnly={state.extraReadOnly}
                    onChange={(value) => changeData('invoiceRequirementSeque', value)} />
                &nbsp;&nbsp;取得</>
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
                  readOnly={state.extraReadOnly}
                  onChange={invoiceRequirementScaleOnchange}
              />}
        </div>)
      })

      const value = insThis.voInfo.getValue('invoiceRequirementScale');
      if ('2' == value) {
        insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', true);
        state.vatInvoiceCopyAmtRequired = true;
        insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', false)
      } else {
        insThis.voInfo.setItemRequired('vatInvoiceCopyAmt', false);
        state.vatInvoiceCopyAmtRequired = false;
        insThis.voInfo.setReadingMode('vatInvoiceCopyAmt', true)
      }
      nextTick(() => {
        insThis.voInfo.validateItem('vatInvoiceCopyAmt')
      })
    } else {
      insThis.voInfo.setItemVisible('invoiceRequire',false)
      insThis.voInfo.setItemVisible('vatInvoiceCopyAmt',false)
    }

    insThis.voInfo.setItemTemplate('acceptanceRequirement',(text,record,index)=>{
      let data = insThis.voInfo.getData();

      return (<div style={{display:'flex',whiteSpace:'nowrap',alignItems:'center',width:'100%'}}>
        <span style={{fontSize:'14px',color:'#ff4d4f'}}>*</span>
        第&nbsp;<Select style={{width:'100px'}}options={state.payCountDict} value={data.acceptanceRequirementLot} showDefault={false} readOnly={state.extraReadOnly} onChange={(value)=>changeData('acceptanceRequirementLot',value)}/>&nbsp;<span>笔 付款</span>
        {insThis.voInfo.getValue('acceptanceRequirementLot')&&insThis.voInfo.getValue('acceptanceRequirementLot')<state.payCount?<> &nbsp;<div style={{width:'100px',height:'27px',background:'rgb(247,247,247)',border:'1px solid rgb(217,217,217)',padding:'0 4px'}}>前</div> &nbsp;验收</>: <>   &nbsp;<Select style={{width:'100px'}} options={acceptanceRequirementSequenceDict} value={data.acceptanceRequirementSequence}showDefault={false} readOnly={state.extraReadOnly} onChange={acceptanceRequirementSequenceOnchange}/>&nbsp;&nbsp;验收</> }
      </div>)
    })
  }
}

const infoFormReady = (voInfo) =>{
  insThis.voInfo = voInfo
  props.changePaymentInfoReady&&props.changePaymentInfoReady()
  insThis.voInfo.addValidate('amtPositive', amtPositive);
  insThis.voInfo.setItemOnChange('invoiceRequirementLot',()=>{
    if(insThis.voInfo.getValue('invoiceRequirementLot') &&insThis.voInfo.getValue('invoiceRequirementLot') < state.payCount){
      insThis.voInfo.setValue('invoiceRequirementSeque',"1")
    }
    
    insThis.voInfo.validateItem('invoiceRequire')
  })
  insThis.voInfo.setItemOnChange('invoiceRequirementSeque',()=>{
    insThis.voInfo.validateItem('invoiceRequire')
  })
  insThis.voInfo.setItemOnChange('invoiceRequirementScale',()=>{
    insThis.voInfo.validateItem('invoiceRequire')
  })
  insThis.voInfo.setItemOnChange('acceptanceRequirementLot',()=>{
    if(insThis.voInfo.getValue('acceptanceRequirementLot') &&insThis.voInfo.getValue('acceptanceRequirementLot') < state.payCount){
      insThis.voInfo.setValue('acceptanceRequirementSequence',"1")
    }
    insThis.voInfo.validateItem('acceptanceRequirement')
  })
  insThis.voInfo.setItemOnChange('acceptanceRequirementSequence',()=>{
    insThis.voInfo.validateItem('acceptanceRequirement')
  })
  insThis.voInfo.addValidate('checkInvoiceRequire', (value, record) => {
    return new Promise((resolve, reject) => {
      if (insThis.voInfo.getValue('invoiceRequirementLot')&&insThis.voInfo.getValue('invoiceRequirementSeque')&&insThis.voInfo.getValue('invoiceRequirementScale')) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '此项必输'
        })
        
      }
    })
  });
  insThis.voInfo.addValidate('checkAcceptanceRequirement', (value, record) => {
    console.log(record);

    return new Promise((resolve, reject) => {
      if (insThis.voInfo.getValue('acceptanceRequirementLot')&&insThis.voInfo.getValue('acceptanceRequirementSequence')) {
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
  insThis.voInfo.setValue('invoiceRequire',1)
  insThis.voInfo.setValue('acceptanceRequirement','1')
  insThis.voInfo.setValue(key,value)
  if(key==='invoiceRequirementSeque'){
    if(value==='2'){
      insThis.voInfo.setValue('invoiceRequirementScale','1')
    }else{
      insThis.voInfo.setValue('invoiceRequirementScale','2')
    }
  }

  if (key === 'invoiceRequirementLot'&&'1' === insThis.voInfo.getValue('invoiceRequirementScale')) {
    insThis.voInfo.invoke('getLeaseListTotalPrice',{contractApplyId:props.contractApplyId? props.contractApplyId: props?.param?.contractApplyId
      }).then((res) => {
      if (res) {
        insThis.voInfo.setValue('vatInvoiceCopyAmt',res)
      }
    })
  }
}



const _renderCalculateInfo = () => {
  return (
      <DataTable
          dataFormId="contractissue-PaymentInfo"
          dataReady={tableDataReady}
          selectionType="multiple" 
          editMode={!state.readOnly}
          contextPath="mid"
          hiddenSerial={true}
          formReady={tableFormReady}
          params={{
            isChange: props.isChange,
            originalContractApplyId: props.originalContractApplyId,
            contractApplyId: props.contractApplyId? props.contractApplyId: props?.param?.contractApplyId
          }}
          reading={state.readOnly}
          majorKey="dropsSequence"
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareListId}
          showDiff={props.showDiff}
          pageSize={0}
          enableTotal
          showPagination={false}
          onChange={tableOnChange}
          />
  );
};
const _renderCondition = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-PaymentExtra"
      dataReady={infoDataReady}
      contextPath="mid"
      formReady={infoFormReady}
      params={{
        isChange: props.isChange,
        originalContractApplyId: props.originalContractApplyId,
        contractApplyId: props.contractApplyId? props.contractApplyId: props?.param?.contractApplyId
      }}
      reading={state.readOnly}
      saveMessageEnable={false}

      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareInfoId}
      showDiff={props.showDiff}
      columnNumber={props.compareId?1:0}

    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  savePaymentInfo,
  addCalRow,
  leaseTermChange,
  beforeSubmit,
  updateVatInvoiceCopyAmt,
  refresh,
  isReady:()=>state.isReady
})
</script>
<style lang='less'></style>
