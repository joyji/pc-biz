<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Detector, Spin} from "@amix/components";
import FollowMattersChangeInfo from "./FollowMattersChangeInfo.vue";
import FollowMattersAcceptanceChangeInfo from "./FollowMattersAcceptanceChangeInfo.vue";
import FollowMattersInvoiceChangeInfo from "./FollowMattersInvoiceChangeInfo.vue";
import FollowMattersLicenseChangeInfo from "./FollowMattersLicenseChangeInfo.vue";
import FollowMattersPaymentChangeInfo from "./FollowMattersPaymentChangeInfo.vue";
import FollowMattersOtherChangeInfo from "./FollowMattersOtherChangeInfo.vue";

let _this  = getCurrentInstance().proxy
import { reactive } from "vue";

const props = defineProps(['param','readOnly'])
const state = reactive({
  loading:true,
})

const followMattersChangeInfoRef = ref('')
const followMattersAcceptanceChangeInfoRef = ref('')
const followMattersInvoiceChangeInfoRef = ref('')
const followMattersLicenseChangeInfoRef = ref('')
const followMattersPaymentChangeInfoRef = ref('')
const followMattersOtherChangeInfoRef = ref('')


onMounted(() => {
  getOriginData()
})
const getOriginData = () =>{
  _this.$rest.post('/follow/queryFollowMatters',{
    contractId:props.param.contractId
  },undefined,'after').then(r=>{
    if(r.code=='00000000'){
      state.originData = r.data;
    }
    state.loading = false;
  }).catch(e=>{
    _this.$Message.error(e.message)
    state.loading = false
  })
}
const saveData = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        Promise.allSettled([
          followMattersAcceptanceChangeInfoRef.value.saveData(),
          followMattersInvoiceChangeInfoRef.value.saveData(),
          followMattersLicenseChangeInfoRef.value.saveData(),
          followMattersPaymentChangeInfoRef.value.saveData(),
          followMattersOtherChangeInfoRef.value.saveData()
        ]).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              _this.$Message.success('保存成功');
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}
const saveWithoutValidate = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        Promise.allSettled([
            followMattersAcceptanceChangeInfoRef.value.saveWithoutValidate(),
            followMattersInvoiceChangeInfoRef.value.saveWithoutValidate(),
            followMattersLicenseChangeInfoRef.value.saveWithoutValidate(),
            followMattersPaymentChangeInfoRef.value.saveWithoutValidate(),
            followMattersOtherChangeInfoRef.value.saveWithoutValidate()
        ]).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              _this.$Message.success('保存成功');
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}

const acceptanceChangeIsFlow = (cb) => {
  return followMattersAcceptanceChangeInfoRef.value.isFlow();
}
const invoiceChangeIsFlow = (cb) => {
  return followMattersInvoiceChangeInfoRef.value.isFlow();
}
const licenseChangeIsFlow = (cb) => {
  return followMattersLicenseChangeInfoRef.value.isFlow();
}

const isChange = (cb) => {
  let isAcceptanceChange = followMattersAcceptanceChangeInfoRef.value.isChange();
  let isInvoiceChange = followMattersInvoiceChangeInfoRef.value.isChange();
  let isLicenseChange = followMattersLicenseChangeInfoRef.value.isChange();
  let isPaymentChange = followMattersPaymentChangeInfoRef.value.isChange();
  let isOtherChange = followMattersOtherChangeInfoRef.value.isChange();
  if(isAcceptanceChange === 'warning' || isInvoiceChange === 'warning'  || isLicenseChange === 'warning'
      || isPaymentChange === 'warning'  || isOtherChange === 'warning' ){
    return 'warning';
  } else if (isAcceptanceChange || isInvoiceChange || isLicenseChange || isPaymentChange || isOtherChange){
    return true;
  }
  return false;
}

const isChangeHandoverStatus = () => {
  return new Promise(async(resolve, reject) => {
    const result= await followMattersInvoiceChangeInfoRef.value.isChangeHandoverStatus();
    if(result){
      resolve(result)
    }
    else{
      reject('测试')
    }
  })
}

const getData = (cb) => {
  return {
    ...followMattersAcceptanceChangeInfoRef.value.getData(),
    ...followMattersInvoiceChangeInfoRef.value.getData(),
    ...followMattersLicenseChangeInfoRef.value.getData(),
    ...followMattersPaymentChangeInfoRef.value.getData(),
    ...followMattersOtherChangeInfoRef.value.getData()
  }
}
const validate = async(cb)=>{
  try {

    followMattersAcceptanceChangeInfoRef.value.validate((err)=>{
      if(!err){
        followMattersInvoiceChangeInfoRef.value.validate((err)=>{
          if(!err) {
            followMattersLicenseChangeInfoRef.value.validate((err)=>{
              if(!err) {
                followMattersPaymentChangeInfoRef.value.validate((err)=>{
                  if(!err) {
                    followMattersOtherChangeInfoRef.value.validate((err)=>{
                      if(!err) {
                        cb&&cb()
                      }else{
                        cb(err)
                        _this.$Message.warn('必输项未填写，请检查！')
                      }
                    })
                  }else{
                    cb(err)
                    _this.$Message.warn('必输项未填写，请检查！')
                  }
                })
              }else{
                cb(err)
                _this.$Message.warn('必输项未填写，请检查！')
              }
            })
          }else{
            cb(err)
            _this.$Message.warn('必输项未填写，请检查！')
          }
        })
      }else{
        cb(err)
        _this.$Message.warn('必输项未填写，请检查！')
      }

    })

  }catch(e){
    console.log(e)
  }
}

const render = () => {
  if(state.loading){
    return null
  }
  return (
    <>
      <Fieldset legend="基本信息"  showArrow={false}>
        <FollowMattersChangeInfo  followId={props.param.followId} contractId={props.param.contractId} ref={followMattersChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
      <Fieldset legend="验收信息"  showArrow={false}>
        <FollowMattersAcceptanceChangeInfo originData={state.originData} followId={props.param.followId} contractId={props.param.contractId} ref={followMattersAcceptanceChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
      <Fieldset legend="发票信息"  showArrow={false}>
        <FollowMattersInvoiceChangeInfo originData={state.originData} followId={props.param.followId} contractId={props.param.contractId} ref={followMattersInvoiceChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
      <Fieldset legend="许可证信息"  showArrow={false}>
        <FollowMattersLicenseChangeInfo originData={state.originData} followId={props.param.followId} contractId={props.param.contractId} ref={followMattersLicenseChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
      <Fieldset legend="款项信息"  showArrow={false}>
        <FollowMattersPaymentChangeInfo originData={state.originData} followId={props.param.followId} contractId={props.param.contractId} ref={followMattersPaymentChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
      <Fieldset legend="其他信息"  showArrow={false}>
        <FollowMattersOtherChangeInfo originData={state.originData} followId={props.param.followId} contractId={props.param.contractId} ref={followMattersOtherChangeInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
    </>
  );
}
defineExpose({
  saveData,
  saveWithoutValidate,
  isChangeHandoverStatus,
  acceptanceChangeIsFlow,
  invoiceChangeIsFlow,
  licenseChangeIsFlow,
  isChange,
  getData,
  validate
})
</script>

<style lang="less"> 

</style>
