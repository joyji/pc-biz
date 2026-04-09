<template>
  <component :is='_renderRiskExposureInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import HistCoopProjectInfo from '../../../../Public/Common/HistCoopProjectInfo.vue'
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps(["param", "reading", "setReady", "bizTypeOnChange"])

insThis.projManageId = props.param.projManageId || props.projManageId

const state = reactive({
  readOnly: props.reading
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

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setValue('projId', insThis.projManageId);
  insThis.voInfo.setItemTips('projRiskExposure', '项目风险敞口 = 项目金额 - 首付款 - 保证金 - 期初支付的首期租金本金')
  insThis.voInfo.setItemTips('actualSumRiskExposure', '累计项目风险敞口（当前最新）：项目风险敞口-实控人+本项目风险敞口')
  insThis.voInfo.setItemTips('creditRiskExposure', '累计项目风险敞口（信审经办提交时）：信审经理提交时的【累计项目风险敞口】')
  insThis.voInfo.setItemTips('lesseeRiskExposureRemainingPh', '项目风险敞口（普惠）-承租人：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目承租人】作为承租人的普惠项目)')
  insThis.voInfo.setItemTips('lesseeRiskExposureRemainingB', '项目风险敞口（大B）-承租人：【本项目承租人】作为承租人的大B项目、大B客户授信的风险敞口')
  insThis.voInfo.setItemTips('actualRiskExposureRemaining', '项目风险敞口-实控人：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目实控人】作为实控人的普惠项目)')
  insThis.voInfo.setItemTips('guaranteeRiskExposurePh', '担保项目风险敞口（普惠）：项目风险敞口（含已投放和未起租的）- 已收回租金本金 + 已退还保证金；如计算结果小于0则按0计算。(【本项目的承租人、实控人】作为担保人的普惠项目)')
  insThis.voInfo.setItemTips('guaranteeRiskExposureB', '担保项目风险敞口（大B）：【本项目承租人、实控人】作为担保人的大B项目、大B客户授信的风险敞口')
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo

  // insThis.voInfo.setItemText('actualSumRiskExposure',()=>{
  //   return (<><Button onClick={findHistory}>{'历史合作项目'}</Button> &nbsp;<Button onClick={refreshRisk}>{'刷新风险敞口'}</Button></>)
  // })
}

const findHistory = () => {
  insThis.voInfo.invoke('getCustIds', {contractApplyId: props.param.contractApplyId}).then((res) => {
    let modal = _this.$openModal(<HistCoopProjectInfo custId={res} close={()=>modal.close()}/>, {
      title: '历史合作项目'
    });
  });

}
const refreshRisk = () => {
  Promise.all([insThis.voInfo.saveData()]).then(r => {
    refreshRiskInfo();
    resovle()
  }).catch(e => {
    reject(e)
  })
}

const refreshRiskInfo = () => {
  const contractApplyId = props.param.contractApplyId
  _this.$rest.get(`/contractIssue/risk/refresh/${contractApplyId}`)
      .then(res => {
        insThis.voInfo.refresh()
      })
      .catch(error => {
        // 处理异常
        _this.$Message.error(error.message || '刷新失败')
      })

}

const pushRisk = (value) => {
  insThis.voInfo.setValue('projRiskExposure', value);
}

const beforeSubmit = () => {
  // return new Promise((resovle, reject) => {
  //     Promise.all([insThis.voInfo.saveData()]).then(r => {
  //         insThis.voInfo.refresh()
  //         resovle()
  //     }).catch(e => {
  //         reject(e)
  //     })
  // })
  return new Promise((resovle, reject) => {
    resovle()
  })
}
const getSave = () => {
  // return new Promise((resovle, reject) => {
  //     Promise.all([insThis.voInfo.saveData()]).then(r => {
  //         insThis.voInfo.refresh()
  //         resovle()
  //     }).catch(e => {
  //         reject(e)
  //     })
  // })
  return new Promise((resovle, reject) => {
    resovle()
  })
}


const _renderRiskExposureInfo = () => {
  return (
      <>
        <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center'}}>
          <Button onClick={findHistory} type='thirdly' icon={'gy-opportunity'}>{'历史合作项目'}</Button> &nbsp;{!state.readOnly&&<Button
            onClick={refreshRisk} type='thirdly' icon={'gy-refresh-2svg'}>{'刷新风险敞口'}</Button>}
        </div>
        <DetailInfo
            dataFormId="contractissue-RiskExposure"
            dataReady={dataReady}
            formReady={formReady}
            contextPath="mid"
            params={{
              contractApplyId: props.param.contractApplyId,
            }}
            reading={true}
        />
      </>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getSave
  , beforeSubmit
  , pushRisk
})
</script>
<style lang='less'></style>