<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {onUnmounted, nextTick} from "vue";

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  ready:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
  insThis.voinfo.setItemTemplate('leaseTransferPayDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDate}
        value={text}
      />
    )
  });
}

// 设置不可选的日期
const disabledDate = (dateList) => {
  const dateListDate = dateList.toDate(); // 日期列表
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (dateListDate >= start) return false // 可选
  return true // 不可选
}


const dataReady = (voinfo) => {
  insThis.voinfo = voinfo
  _this.$rest.get('/contractIssue/queryOriginalSalesContractInfoRequired', {contractApplyId:props.contractApplyId},undefined,"mid").then(result => {
    if (result.data.contractNameNoSignDateFlag) {
      insThis.voinfo.setItemRequired('salesContractName',true)
      insThis.voinfo.setItemRequired('salesContractNo',true)
      insThis.voinfo.setItemRequired('salesContractSignDate',true)
    }
    if (result.data.supplierOfYiKeFlag) {
      insThis.voinfo.setItemRequired('leaseTransferPayDate',true)
    } else {
      insThis.voinfo.setItemRequired('leaseTransferPayDate',false)
    }
  })
  props.ready&&props.ready()
}

const saveOriginalSalesContractInfo = (cb) => {
  return insThis.voinfo.saveData();
}
const validateOriginalSalesContractInfo = (cb) => {
  return insThis.voinfo.validate();
}
const refreshOriginalSalesContractInfo = async(cb) =>{
   let result = await _this.$rest.get('/contractIssue/queryOriginalSalesContractInfoRequired', {contractApplyId:props.contractApplyId},undefined,"mid")
    if (result.data.contractNameNoSignDateFlag) {
      insThis.voinfo.setItemRequired('salesContractName',true)
      insThis.voinfo.setItemRequired('salesContractNo',true)
      insThis.voinfo.setItemRequired('salesContractSignDate',true)
    }else{
      insThis.voinfo.setItemRequired('salesContractName',false)
      insThis.voinfo.setItemRequired('salesContractNo',false)
      insThis.voinfo.setItemRequired('salesContractSignDate',false)
    }
    if (result.data.supplierOfYiKeFlag) {
      insThis.voinfo.setItemRequired('leaseTransferPayDate',true)
    } else {
      insThis.voinfo.setItemRequired('leaseTransferPayDate',false)
    }
    nextTick(()=>{
      cb && cb()
    })
  return insThis.voinfo.saveWithoutValidate()
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-OriginalSalesContractInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        columnNumber={props.compareId?1:0}
    />
  </div>;
}
defineExpose(({
  saveOriginalSalesContractInfo,
  validateOriginalSalesContractInfo,
  refreshOriginalSalesContractInfo
}))
</script>
<style lang='less'>

</style>
