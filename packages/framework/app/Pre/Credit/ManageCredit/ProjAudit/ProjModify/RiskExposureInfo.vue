<template>
  <component :is='_renderRiskExposureInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import HistCoopProjectInfo from '../../../../../Public/Common/HistCoopProjectInfo.vue'

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","setReady","bizTypeOnChange"])

_this.projManageId  = props.param.projManageId ||  props.projManageId

const state = reactive({
    readOnly:props.reading
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('projId',_this.projManageId);
  _this.voInfo.setItemTips('projRiskExposure', '项目风险敞口 = 项目金额 - 首付款 - 保证金 - 期初支付的首期租金本金')
  _this.voInfo.setItemTips('actualSumRiskExposure', '累计项目风险敞口（当前最新）：项目风险敞口-实控人+本项目风险敞口')
  _this.voInfo.setItemTips('creditRiskExposure', '累计项目风险敞口（信审经办提交时）：信审经理提交时的【累计项目风险敞口】')
  _this.voInfo.setItemTips('lesseeRiskExposureRemainingPh', '项目风险敞口（普惠）-承租人：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目承租人】作为承租人的普惠项目)')
  _this.voInfo.setItemTips('lesseeRiskExposureRemainingB', '项目风险敞口（大B）-承租人：【本项目承租人】作为承租人的大B项目、大B客户授信的风险敞口')
  _this.voInfo.setItemTips('actualRiskExposureRemaining', '项目风险敞口-实控人：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目实控人】作为实控人的普惠项目)')
  _this.voInfo.setItemTips('guaranteeRiskExposurePh', '担保项目风险敞口（普惠）：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目的承租人、实控人】作为担保人的普惠项目)')
  _this.voInfo.setItemTips('guaranteeRiskExposureB', '担保项目风险敞口（大B）：【本项目承租人、实控人】作为担保人的大B项目、大B客户授信的风险敞口')
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  
}

const findHistory = () =>{
  _this.voInfo.invoke('getCustIds',{projId:_this.projManageId}).then((res) => {
    let modal = _this.$openModal(<HistCoopProjectInfo custId={res} close={()=>modal.close()}/>, {
      title: '历史合作项目'
    });
  });
}
const refreshRisk = ()=>{
  // Promise.all([_this.voInfo.saveData()]).then(r=>{
    refreshRiskInfo();
    // })
}

const refreshRiskInfo = () =>{
  _this.$openLoading()
  let riskId = _this.voInfo.getValue('id')
  _this.$rest.get(`/pre/projCredit/copyrisk/refresh/${riskId}`)
        .then(res => {
          _this.voInfo.refresh()
          props.param.refreshGuarList &&props.param.refreshGuarList();
          _this.$closeLoading()

        })
        .catch(error => {
            // 处理异常
            _this.$Message.error(error.message||'刷新失败')
          _this.$closeLoading()

        })

}

const pushRisk = (value) => {
  // _this.voInfo.setValue('projRiskExposure',value);
  _this.voInfo?.refresh()
}

const beforeSubmit = () => {
  // 不需要执行任何内容
  return _this.voInfo.refresh()
  // return new Promise((resovle,reject)=>{
  //   Promise.all([_this.voInfo.saveData()]).then(r=>{
  //     _this.voInfo.refresh()
  //     resovle()
  //   }).catch(e=>{
  //     reject(e)
  //   })
  // })
}
const getSave = () => {
  // 不需要执行任何内容
  return _this.voInfo.refresh()
  // return new Promise((resovle,reject)=>{
  //   Promise.all([_this.voInfo.saveData()]).then(r=>{
  //     _this.voInfo.refresh()
  //     resovle()
  //   }).catch(e=>{
  //     reject(e)
  //   })
  // })
}

const _renderRiskExposureInfo = () => {
  return (
    <>
     <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center'}}>
      <Button onClick={findHistory} type='thirdly' icon={'gy-opportunity'}>{'历史合作项目'}</Button> &nbsp;{(props.param?.workflowTask?.taskDefKey)&&(!props.param?.workflowTask?.finishTime)&&(props.param?.workflowTask?.taskDefKey!=='manageCreditFlowXXXX')&&<Button onClick={refreshRisk} type='thirdly' icon={'gy-refresh-2svg'}>{'刷新风险敞口'}</Button>}
    </div>
      <DetailInfo
          dataFormId="credit-CopyRiskExposure"
          dataReady={dataReady}
          saveMessageEnable={false}
          formReady={formReady}
          contextPath={'pre'}
          params={{projId  :_this.projManageId }}
      />
      </>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getSave
  ,beforeSubmit
  ,pushRisk
})
</script>
<style lang='less'>

</style>
