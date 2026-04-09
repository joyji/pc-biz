<template>
  <component :is='_renderCreditReviewConclusionInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, TextArea} from "@amix/components"
import {onUnmounted} from "vue";

const props = defineProps(["param", "reading","taskDefKey"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId
// const state = reactive({
//   readOnly: props.reading ? true : !["manageCreditFlow1011","manageCreditFlow1022"].contains(props.taskDefKey)
// })
onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  const reviewDate = insThis.voInfo.getValue("reviewDate");
  const creditValidity = insThis.voInfo.getValue("creditValidity");
  const creditMaturityDate = insThis.voInfo.getValue("creditMaturityDate");
  insThis.voInfo.setValue("projManageId", insThis.projManageId)// 项目ID
  insThis.voInfo.setValue("isDeleted", "0")// 项目ID
  if (["manageCreditFlow1011","manageCreditFlow1022","manageCreditFlow2011","manageCreditFlow2022","manageCreditFlow3011","manageCreditFlow3022"].contains(props.taskDefKey)){
    insThis.voInfo.setItemRequired('reviewDate', true);// 评审日期
    insThis.voInfo.setItemRequired('creditValidity', true);// 授信有效期(月)
    insThis.voInfo.setItemRequired('creditMaturityDate', true);// 授信到期日
  }
  if (insThis.voInfo.getValue("creditValidity") !== null && insThis.voInfo.getValue("creditValidity") !== undefined) {
    if (creditMaturityDate === null && insThis.voInfo.getValue("creditValidity") !== undefined) {
      const creditMaturityDate = new Date(reviewDate).setMonth(new Date(reviewDate).getMonth() + creditValidity)
      insThis.voInfo.setValue('creditMaturityDate', creditMaturityDate )
    }
  }
  insThis.voInfo.setItemOnChange('creditValidity', (value) => setCreditValidity(value));
  insThis.voInfo.setItemOnChange('reviewDate', (value) => setCreditValidity1(value));
  if (insThis.voInfo.getValue("reviewDate") === null) {
    insThis.voInfo.setValue("reviewDate", new Date().getTime())// 默认当前日期
  }

  if (!props.reading) {
    insThis.voInfo.setItemTemplate('creditMaturityDate', () => {
      // 授信到期日 限制大于等于当前日期
      return (<DatePicker disabledDate={disabledDate}/>)
    }, false);
  }
  if(props.reading){
    insThis.voInfo.setItemColSpan('signPremise',3)
    insThis.voInfo.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>insThis.voInfo.setValue('signPremise',value)} readOnly={true}value={text} showAll={true}  customLength={2000}/></div>
})
  }else{
    insThis.voInfo.setItemColSpan('signPremise',3)
    insThis.voInfo.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>insThis.voInfo.setValue('signPremise',value)} readOnly={false}value={text} rows={8} customLength={2000}/></div>
})
  }
 
}

const setCreditValidity = (value) => {
  const reviewDate = insThis.voInfo.getValue("reviewDate");
  const creditValidity = insThis.voInfo.getValue("creditValidity");
  if (value !== null && value !== undefined) {
    const creditMaturityDate = new Date(reviewDate).setMonth(new Date(reviewDate).getMonth() + creditValidity)
    insThis.voInfo.setValue('creditMaturityDate',creditMaturityDate )
  }
}

const setCreditValidity1 = (value) => {
  const reviewDate = insThis.voInfo.getValue("reviewDate");
  const creditValidity = insThis.voInfo.getValue("creditValidity");
  if (value !== null && value !== undefined && creditValidity !== null && creditValidity !== undefined ) {
    const creditMaturityDate = new Date(reviewDate).setMonth(new Date(reviewDate).getMonth() + creditValidity)
    insThis.voInfo.setValue('creditMaturityDate',creditMaturityDate )
  }
}

// 设置不可选的日期
const disabledDate = (current) => {
  const start = new Date().getTime() - 24 * 60 * 60 * 1000;
  const end = new Date('2099-12-12').getTime();
  const datastamp = current.toDate();
  if (datastamp > start && datastamp <= end) return false
  return true
}

const tempSaveCreditReviewConclusionInfo = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // insThis.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveData()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // insThis.voInfo.refresh()
      reject(e)
    })
  })
}

const _renderCreditReviewConclusionInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CreditReviewConclusionInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{projManageId  :insThis.projManageId,
            taskDefKey:props.param?.workflowTask?.taskDefKey
          }}
          reading={props.reading}
          contextPath = {'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  beforeSubmit,tempSaveCreditReviewConclusionInfo
})
</script>
<style lang='less'>

</style>
