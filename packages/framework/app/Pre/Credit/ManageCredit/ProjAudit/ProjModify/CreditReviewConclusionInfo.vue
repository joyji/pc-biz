<template>
  <component :is='_renderCreditReviewConclusionInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","taskDefKey"])

_this.projManageId  = props.param.projManageId ||  props.projManageId
// const state = reactive({
//   readOnly: props.reading ? true : !["ManageCreditModify1011","ManageCreditModify1022"].contains(props.taskDefKey)
// })
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  const reviewDate = _this.voInfo.getValue("reviewDate");
  const creditValidity = _this.voInfo.getValue("creditValidity");
  const creditMaturityDate = _this.voInfo.getValue("creditMaturityDate");
  _this.voInfo.setValue("projManageId", _this.projManageId)// 项目ID
  _this.voInfo.setValue("isDeleted", "0")// 项目ID
  if (["ManageCreditModify2011","ManageCreditModify2022","ManageCreditModify1011","ManageCreditModify1022","ManageCreditModify3011","ManageCreditModify3022"].contains(props.taskDefKey)){
    _this.voInfo.setItemRequired('reviewDate', true);// 评审日期
    _this.voInfo.setItemRequired('creditValidity', true);// 授信有效期(月)
    _this.voInfo.setItemRequired('creditMaturityDate', true);// 授信到期日
  }
  if (_this.voInfo.getValue("creditValidity") !== null && _this.voInfo.getValue("creditValidity") !== undefined) {
    if (creditMaturityDate === null && _this.voInfo.getValue("creditValidity") !== undefined) {
      const creditMaturityDate = new Date(reviewDate).setMonth(new Date(reviewDate).getMonth() + creditValidity)
      _this.voInfo.setValue('creditMaturityDate', creditMaturityDate )
    }
  }
  _this.voInfo.setItemOnChange('creditValidity', (value) => setCreditValidity(value));
  if (_this.voInfo.getValue("reviewDate") === null) {
    _this.voInfo.setValue("reviewDate", new Date().getTime())// 默认当前日期
  }

  if (!props.reading) {
    _this.voInfo.setItemTemplate('creditMaturityDate', () => {
      // 授信到期日 限制大于等于当前日期
      return (<DatePicker disabledDate={disabledDate}/>)
    }, false);
  }
  if(props.reading){
    _this.voInfo.setItemColSpan('signPremise',3)
    _this.voInfo.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>_this.voInfo.setValue('signPremise',value)} readOnly={true}value={text} showAll={true}  customLength={2000}/></div>
})
  }else{
    _this.voInfo.setItemColSpan('signPremise',3)
    _this.voInfo.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>_this.voInfo.setValue('signPremise',value)} readOnly={false}value={text} rows={8} customLength={2000}/></div>
})
  }
}

const setCreditValidity = (value) => {
  const reviewDate = _this.voInfo.getValue("reviewDate");
  const creditValidity = _this.voInfo.getValue("creditValidity");
  if (value !== null && value !== undefined) {
    const creditMaturityDate = new Date(reviewDate).setMonth(new Date(reviewDate).getMonth() + creditValidity)
    _this.voInfo.setValue('creditMaturityDate',creditMaturityDate )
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
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // _this.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // _this.voInfo.refresh()
      reject(e)
    })
  })
}

const _renderCreditReviewConclusionInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyCreditReviewConclusionInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{projManageId  :_this.projManageId }}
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
