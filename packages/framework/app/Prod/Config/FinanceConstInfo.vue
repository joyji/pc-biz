<template>
  <component :is='_renderFinanceConst'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Button, NumberRangeInput, Currency, Fieldset, NumberInput,Icon, Tooltip} from "@amix/components"

import {nextTick} from 'vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function,
  readOnly:Boolean
})

_this.roId = props.id

const state = reactive({
  creditLowerLimitSelect:[],
  creditLowerLimitText:0,
  creditUpperLimitSelect:[],
  creditUpperLimitText:[],
  proportionLimitVal:[]
})

const valueChange = (e,type) => {
  console.log(e);
  if(type==='creditLowerLimit'){
    _this.voInfo.setValue('creditLowerLimit',[e,_this.voInfo.getValue('creditLowerLimit')[1]])
  }
  if(type === 'creditUpperLimit'){
    _this.voInfo.setValue('creditUpperLimit',[e,_this.voInfo.getValue('creditUpperLimit')[1]])
  }
}
const textChange = (e,type) => {
  if(type==='creditLowerLimit'){
  _this.voInfo.setValue('creditLowerLimit',[_this.voInfo.getValue('creditLowerLimit')?.[0],e])
  }else if(type === 'creditUpperLimit'){
  _this.voInfo.setValue('creditUpperLimit',[_this.voInfo.getValue('creditUpperLimit')?.[0],e])
  }
  // _this.voInfo.validateItem('creditLowerLimit')
  nextTick(()=>{
  _this.voInfo.validateItem('creditUpperLimit')

  })

}

const setValueChange = (e,type) => {
  _this.voInfo.setValue(type,e)
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo;    
  _this.voInfo.setItemLabelSuffix('repayMethod',
       <Tooltip title={'对应测算信息-利率表现形式、租金计期方式、租金计算方式、计息方式四个字段'} placement={'right'}>
          <Icon type='gy-question' style={{fontSize:'18px',marginLeft:'4px',color:'#C5C5C5'}} />
       </Tooltip>
    )
  // _this.voInfo.setItemBottomTip('repayMethod','对应测算信息-利率表现形式、租金计期方式、租金计算方式、计息方式四个字段')
  //项目风险敞口下限(万元)
  let creditLowerLimit = _this.voInfo.getValue('creditLowerLimit') ||[];
  // state.creditLowerLimitSelect = creditLowerLimit?.[0] || 'greaterThanOrequal';
  // state.creditLowerLimitText = creditLowerLimit?.[1]||0;
  _this.voInfo.setItemTemplate('creditLowerLimit',(text)=>{
    return <div style={{display:'flex'}} >
      <Select readOnly={props.readOnly} showDefault={false} style={{width:'100px'}}  options={[{code:'greaterThanOrequal',name:'>='},{code:'greaterThan',name:'>'}]} onChange={(e)=>valueChange(e,'creditLowerLimit')} value={creditLowerLimit?.[0] || 'greaterThanOrequal'}/>
      <Currency  min={0}placeholder={'0'} decimalDigits={4}multiplier={10000} readOnly={props.readOnly} style={{marginLeft:'12px'}} onChange={(e)=>textChange(e,'creditLowerLimit')} value={creditLowerLimit?.[1]||''}/>
    </div>
  })
  //项目风险敞口上限(万元)
  let creditUpperLimit = _this.voInfo.getValue('creditUpperLimit') || [];
  // state.creditUpperLimitSelect = creditUpperLimit?.[0] || 'LessThanOrequal';
  // state.creditUpperLimitText = creditUpperLimit?.[1];
  _this.voInfo.setItemTemplate('creditUpperLimit',(text)=>{
    return <div style={{display:'flex'}}>
      <Select readOnly={props.readOnly} showDefault={false} style={{width:'100px'}}  options={[{code:'LessThanOrequal',name:'<='},{code:'LessThan',name:'<'}]} onChange={(e)=>valueChange(e,'creditUpperLimit')} value={creditUpperLimit?.[0]|| 'LessThanOrequal'}/>
      <Currency min={0} placeholder={'0'}decimalDigits={4}multiplier={10000}  readOnly={props.readOnly} style={{marginLeft:'12px'}} onChange={(e)=>textChange(e,'creditUpperLimit')} value={creditUpperLimit?.[1]}/>
    </div>
  })

  //融资比例
  _this.voInfo.setItemTemplate('proportionLimit',(text)=>{
    return <div style={{display:'flex'}}>
      <NumberRangeInput max={100} min={0} multiplier={0.01} readOnly={props.readOnly} value={text} onChange={(e)=>setValueChange(e,'proportionLimit')} suffix={'%'} decimalDigits={2}/>
     </div>
  })
   //租赁期限（月）范围
   _this.voInfo.setItemTemplate('leaseTermLimit',(text)=>{
    return <div style={{display:'flex'}}>
      <NumberRangeInput min={0} decimalDigits={0}readOnly={props.readOnly} value={text} onChange={(e)=>setValueChange(e,'leaseTermLimit')} />
     </div>
  })
   //融资比例
   _this.voInfo.setItemTemplate('irrLimit',(text)=>{
    return <div style={{display:'flex'}}>
      <NumberRangeInput max={100}min={0}multiplier={0.01}  readOnly={props.readOnly} value={text} onChange={(e)=>setValueChange(e,'irrLimit')}  suffix={'%'} decimalDigits={2}/>
     </div>
  })
  //租赁期限（月）
  _this.voInfo.setItemTemplate('leaseTermFixed',(text)=>{
    return <NumberInput min={0} decimalDigits={0}readOnly={props.readOnly} value={text} onChange={(e)=>setValueChange(e,'leaseTermFixed')}/>

  })
  // 累计风险敞口上限（元）
  _this.voInfo.setItemTemplate('totalRiskUpperLimit',(text)=>{
    return <Currency min={0}placeholder={'0'}  decimalDigits={4}readOnly={props.readOnly} value={text} onChange={(e)=>setValueChange(e,'totalRiskUpperLimit')}/>
  })

  _this.voInfo.addValidate('checkCreditUpperLimitValue', (value) => {
    return new Promise((resolve, reject) => {
      if(value && value.length>0 && value[1]){
        if(value[1]<0){
          resolve({
          passed: false,
          message: '项目风险敞口上限需大于0'
        })
        }else{
          resolve({ passed: true })

        }
      }else if (value && value.length>0 && _this.voInfo.getValue('creditLowerLimit').length > 0 && value[1] < _this.voInfo.getValue('creditLowerLimit')[1]) {
        resolve({
          passed: false,
          message: '项目风险敞口上限应该大于项目风险敞口下限'
        })
      } else {
        resolve({ passed: true })
      }
    })
  })

 

  // 租赁期限方式change事件
  _this.voInfo.setItemOnChange('leaseTermMethod', value => leaseTermChangeEvent());
  // 初始化
  leaseTermChangeEvent();

  // 年还租次数
  _this.voInfo.setItemOnChange('repayMethod', value => repayMethodChangeEvent());
  // 初始化
  repayMethodChangeEvent();

  if(props.readOnly){
    _this.voInfo.setAllReadingMode(true)
  }
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
  if(!_this.voInfo.getValue('creditLowerLimit')?.[0]){
    _this.voInfo.setValue('creditLowerLimit',['greaterThanOrequal',_this.voInfo.getValue('creditLowerLimit')?.[1]||0])
  }
  if(!_this.voInfo.getValue('creditUpperLimit')?.[0]){
    _this.voInfo.setValue('creditUpperLimit',['LessThanOrequal',_this.voInfo.getValue('creditUpperLimit')?.[1]])
  }

}
// 保存
const saveFinanceConst = async(cb) => {
  await _this.voInfo.setValue('productId',cb.productId);
    return _this.voInfo.saveData()
}
// 暂存
const tempSaveFinanceConst = (cb) => {
  _this.voInfo.setValue('productId',cb.productId);
  nextTick(()=>{
    return _this.voInfo.saveWithoutValidate()
  })
}

const _renderFinanceConst = () => {
  return (
    <Fieldset legend='融资约束' tips='多供应商时：每个供应商都需满足除融资额度之外的约束条件；项目风险敞口：整个项目的(项目金额-首付款-保证金-期初支付的首期租金本金)合计；累计风险敞口：实际控制人的累计风险敞口'>
        <DetailInfo
          dataFormId="product-FinanceConstInfo"
          saveMessageEnable={false}
          formReady={formReady}
          dataReady={dataReady}
          params={{productId: _this.roId}}
          reading={props.readOnly}
      />
    </Fieldset>
  )
}

// 租赁期限方式change事件
const leaseTermChangeEvent = () =>{
  // 租赁期限方式
  let leaseTermMethod = _this.voInfo.getValue('leaseTermMethod');
  // 租赁期限方式-固定
  if(leaseTermMethod === 'FIXED') {
    _this.voInfo.setItemVisible('leaseTermFixed', true);
  } else {
    // 清空
    _this.voInfo.setValue('leaseTermFixed', null);
    _this.voInfo.setItemVisible('leaseTermFixed', false);
  }
  // 租赁期限方式-范围
  if(leaseTermMethod === 'RANGE') {
    _this.voInfo.setItemVisible('leaseTermLimit', true);
  } else {
    // 清空
    _this.voInfo.setValue('leaseTermLimit', null);
    _this.voInfo.setItemVisible('leaseTermLimit', false);
  }
  // 租赁期限方式-选项
  if(leaseTermMethod === 'OPTION') {
    _this.voInfo.setItemVisible('leaseTermOption', true);
  } else {
     // 清空
     _this.voInfo.setValue('leaseTermOption', null);
    _this.voInfo.setItemVisible('leaseTermOption', false);
  }
}

// 还款方式change事件
const repayMethodChangeEvent = () =>{
  // 还款方式
  let repayMethod = _this.voInfo.getValue('repayMethod');
  //const repayMethodArr = repayMethod.split(","); contains
  // 当 【还款方式】=明示利率-不等期-按日计息-自定义本金/隐含利率-不等期-按日计息-自定义租金时，年还租次数不可编辑
  if(repayMethod && (repayMethod.includes('5') || repayMethod.includes('8'))) {
    _this.voInfo.setValueReadonly('annualRepaymentFrequency', true);
    _this.voInfo.setValue('annualRepaymentFrequency', null);
  } else {
    // 清空
    _this.voInfo.setValueReadonly('annualRepaymentFrequency', false);
  }
}

defineExpose({
  // 暴露方法供父组件调用
  saveFinanceConst,
  tempSaveFinanceConst,
})
</script>
<style lang='less'>

</style>
