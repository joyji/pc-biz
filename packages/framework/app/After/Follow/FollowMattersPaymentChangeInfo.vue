<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {reactive, onUnmounted} from "vue";

const props = defineProps({
  followId: String,
  contractId: String,
  readOnly: Boolean,
  originData:Object,
})
const state = reactive({
  isBusinessFlag:false,
  afterPaymentBuck: {'第三方咨询服务费':'5', '贴息费': '6', '销售服务费': '7'}

})


const _this = getCurrentInstance().proxy;

const insThis = {};

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const scheduleAmtDict = (isBusinessFlag) => {
  _this.$rest.post('/follow/scheduleAmtDict',{contractId: props.contractId}).then(r => {
    if(r.code === '00000000'){
      // 款项应收设置下拉选
      insThis.voinfo.setItemDict('scheduleAmt', r.data);

      console.log(
          '!state.scheduleAmtDict',!r.data,
          'state.scheduleAmtDict?.length', r.data?.length,
          '!state.isBusinessFlag' , !state.isBusinessFlag
      );

      if (!r.data || r.data?.length === 0 ||  !isBusinessFlag) {
        insThis.voinfo.setValueReadonly('scheduleAmt',true);
      }

    }
  }).catch(e=>{
    _this.$Message.error(e.message)
  });
};

const formReady = (voinfo) => {

  const businssRoles = ['R0510','R0511','R0512'];

  const roles = _this.$cache.getUser().roles;
  if  (roles?.length > 0) {
    state.isBusinessFlag = roles.filter(role => businssRoles.includes(role.code))?.length > 0;
  }

  insThis.voinfo = voinfo;
  insThis.paymentTerm = insThis.voinfo.getValue('paymentTerm');
  insThis.noPaymentReason = insThis.voinfo.getValue('noPaymentReason');
  insThis.scheduleAmt = insThis.voinfo.getValue('scheduleAmt');
  insThis.voinfo.setItemLabelStyle('paymentTerm',{color:'red'})
  insThis.voinfo.setItemTemplate('paymentTerm',(text)=>{
  return <div style={{display:'flex',alignItems:'center',whiteSpace:'nowrap'}}><span>起租后</span><NumberInput
      value={text} min={0} onChange={e => insThis.voinfo.setValue('paymentTerm', e)}
      class={text===props.originData['paymentTerm']?'':'ro-inputNumber-diff'}
      readOnly={props.readOnly || !state.isBusinessFlag}/>个自然日</div>
  })

  scheduleAmtDict(state.isBusinessFlag);

}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo
  paymentStatusChangeEvent(insThis.voinfo.getValue('scheduleAmt'),insThis.voinfo.getValue('actualPayamt'))

  onValuesChange(undefined,insThis.voinfo.getData(),undefined)

}

const paymentStatusChangeEvent = (scheduleAmt,actualPayamt)=>{
  if(scheduleAmt !== actualPayamt){
    insThis.voinfo.setItemRequired('paymentTerm', true)
  } else {
    insThis.voinfo.setItemRequired('paymentTerm', false)
  }
}

const isChange = (cb) => {
  if(insThis.paymentTerm !== insThis.voinfo.getValue('paymentTerm')
      || insThis.noPaymentReason !== insThis.voinfo.getValue('noPaymentReason')
      || insThis.scheduleAmt !== insThis.voinfo.getValue('scheduleAmt')){
    return true;
  }
  return false;
}
const validate = (cb) =>{
  insThis.voinfo.validate(cb)
}
const getData = (cb) => {
  return insThis.voinfo.getData();
}

const saveData = (cb) => {
  return insThis.voinfo.saveData(null, {
    contractId: props.contractId,
  })
}
const saveWithoutValidate = (cb) => {
  return insThis.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
  });
}
const onValuesChange = (p,values,allValue) =>{
  const reg = /\((.+?)\)/g;
  Object.keys(values).map(key=>{
    const originData = props.originData[key]||'';
    const value = values[key]||'';
    if(originData !== value){
      if (key === 'scheduleAmt') {
        if (originData === '') {
          insThis.voinfo.setItemClass(key,'ro-item-warn');
        } else {
          const matches = originData.match(reg);
          const contents = matches.map(match => match.replace(/[()]/g, ''));
          if (contents?.length > 0) {
            const dictName = state.afterPaymentBuck[contents[0]];
            if (dictName !== values[key]) {
              insThis.voinfo.setItemClass(key,'ro-item-warn');
            } else {
              insThis.voinfo.setItemClass(key,'') ;
            }
          } else {
            insThis.voinfo.setItemClass(key,'ro-item-warn');
          }
        }
      } else {
        insThis.voinfo.setItemClass(key,'ro-item-warn');
      }
    }else{
      insThis.voinfo.setItemClass(key,'') ;

    }
  })
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowMattersPaymentChangeInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        reading={props.readOnly}
        saveMessageEnable={false}
        onValuesChange={onValuesChange}

        params={{
          followId: props.followId,
          contractId: props.contractId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  saveWithoutValidate,
  isChange,
  getData,
  validate
}))
</script>
<style lang='less'>

</style>
