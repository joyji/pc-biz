<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Button } from '@amix/components';


let _this  = getCurrentInstance().proxy
 
const formReady = (voList) => {
  _this.voList = voList
  const roles = _this.$cache.getUser().roles;
  //商务经理	商务专家 展示按钮
  const isShowBtn = roles.some(item=> item.code==='R0512'||item.code==='R0511')
  if(isShowBtn){
    _this.voList.addButton([
    {
      type: 'primary',
      name: '新增保险费付款',
      onClick: () => openInsurancePaymentAdd()
    }]);

  }

  
showOpeartion();

};
 const openInsurancePaymentAdd =()=>{
  
 //保存之后直接发起流程
 _this.voList.invoke('saveAndSubmit').then((data) => {

_this.$flexTabs.open("保险支付流程", 'After/Insurance/Payment/InsurancePaymentProcessor', {
            record: {...data},
            flag:'1'
          });

})
}
const showOpeartion =()=>{
    _this.voList.setColumnTemplate('payBatchNo', (text, record, i) => {
    return <a onClick={() => openDetail(record)}>{text}</a>;
  });

  
}
const openDetail=(row)=> {
  console.log(row);

  if(_this.$cache.getUser().id!==row.createdBy||row.status!=='presubmit'){
    //登陆人不等于创建人  或 审批状态不是待提交 跳转代办
  
      const record = {
        ...row,
        objectKey: "InsurancePayment",
        objectNo: row.taskId,
        objectType: "InsurancePayment"
      };
      _this.$flexTabs.open(`保险支付流程`, "Common/Workflow/TaskProcess/HistTaskPage", {
        record,
        payDetailId:row.payDetailId,
        preId: _this.$param().__id,
        readOnly:true
      });
    
     
  }else{
    _this.$flexTabs.open("保险支付流程", 'After/Insurance/Payment/InsurancePaymentProcessor', {
            payDetailId: row.payDetailId,
            record: row,
            readOnly:false,
          });
  }
  if(_this.$cache.getUser().id===row.createdBy && row.status=='backfront'){
    //登陆人是创建人且退回状态 可以看到
    _this.$flexTabs.open("保险支付流程", 'After/Insurance/Payment/InsurancePaymentProcessor', {
            payDetailId: row.payDetailId,
            record: row,
            readOnly:false,
          });
  }

}
const dataReady = (voList) => {
 
};



const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="insurance-InsurancePaymentList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          autoScroll={true}
          pageSize={20}
      />
    </div>
     
  )
}
</script>

<style lang="less">

</style>
