
<template>
  
  <component :is="_renderLayout"/>
</template>
<script lang="jsx" setup>
import {Fieldset,Button, Row} from "@amix/components"
import ChangeCalculateInfo from './ChangeCalculateInfo.vue'
import ChangePaymentInfo from './ChangePaymentInfo.vue'
import ChangeReceiptPaymentInfo from './ChangeReceiptPaymentInfo.vue'
import ChangeFundRentPlan from './ChangeFundRentPlan.vue'
import ChangeProfitInfo from './ChangeProfitInfo.vue'

import { nextTick } from "vue"

const {proxy} = getCurrentInstance()
const _this = proxy

const props = defineProps(["param", "reading"])
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
_this.pushProjAmt  = props.param.pushProjAmt 
_this.pushProjRisk  = props.param.pushProjRisk 
_this.bizType  = props.param.bizType
_this.changeCalculateInfoCompareId = Math.uuid()
_this.changePaymentInfoListCompareId = Math.uuid()
_this.changePaymentInfoInfoCompareId = Math.uuid()
_this.changeReceiptPaymentInfoCompareId = Math.uuid()
_this.changeFundRentPlanCompareId = Math.uuid()
_this.changeProfitInfoCompareId= Math.uuid()
const state = reactive({
    readOnly:props.reading,
    leaseTerm:null,
    bizType:props.param.bizType
})

const formReady = (voInfo) => {

}
const totalPeriodChange = (totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod)=>{
  _this.fundList.pushTotalPeriod(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod);
}

const putLeaseTerm = (leaseTerm) => {
  state.leaseTerm = leaseTerm;
  _this.paymentInfo?.leaseTermChange(leaseTerm);
}

const doCal = () => {
  _this.$openLoading()
  Promise.all(beforeSubmit()).then(()=>{

    _this.$rest.get(`/pre/projCredit/copyCalculate/${_this.relationType}/${_this.relationId}`).then((r) => {
      _this.profitInfo.refresh();
      _this.fundList.refresh();
      _this.receiptPaymentInfo.refresh();
      // _this.calInfo.refresh();
      _this.calInfo.setRefresh(true);
      nextTick(()=>{
        _this.calInfo.setRefresh(false);
      })
      _this.$closeLoading()
    }).catch((e)=>{
      _this.$closeLoading()
        _this.$Message.error(e.message||'测算失败');
    });
  }).catch((e)=>{
      _this.$closeLoading()
      let msg = '';
      if("校验不通过"==e||'必输项未填写，请检查！'==e?.message){
        msg = '必输项未维护，请先维护后再进行租金测算！'
      }else{
        msg = e
      }
        _this.$Message.error({
          title: '保存失败',
          content: msg
        });
    });;

  
}
const doSave = () => {
  new Promise((resovle,reject)=>{
        Promise.all(getSave()).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}

const getSave = () => {
  let result = [];
  result.push(_this.calInfo.saveCalculateInfo());
  result.push(_this.paymentInfo.savePaymentInfo());
  result.push(_this.fundList.getSave());
  return result;
}

const beforeSubmit = () => {
  let result = [];
  result.push(_this.calInfo.beforeSubmit());
  result.push(_this.paymentInfo.beforeSubmit());
  result.push(_this.fundList.beforeSubmit());
  return result;
}

//获取租金测算的变更值
const getCalculateInfo = (projAmt,prePaymentBuckle) => {
  _this.paymentInfo.addCalRow(projAmt,prePaymentBuckle)
}

const pushBizType = (value) =>{
  state.bizType = value;
  _this.receiptPaymentInfo?.pushBizType(value)
}

const doImportCal = (handleType,file,obj)=>{
  if(handleType==='uploading'){
    _this.$openLoading()
  }
  if(handleType=='done'){
    _this.$closeLoading()
    //判断是否触发了请求
    if(obj.fileList.triggerCommit===true){
      _this.$Message.success('上传成功')
    }
  }
  if(handleType=='error'){
    _this.$closeLoading()

    //判断是否触发了请求
    if(file&&file.error&&file.error.message){
      _this.$Message.error(file.error.message)
    }else{
      _this.$Message.error("导入失败: 文件校验不通过!")
    }
  }
}

const _renderLayout = () => {
  return (
      <div>
        <Fieldset legend={'测算信息'} >
          <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前</div>
            <ChangeCalculateInfo 
            reading={true}
            param = {{ 
              projManageId : props.param.beforeProjManageId,
              relationType:props.param.relationType,
              relationId:props.param.beforeRelationId,
              pushProjAmt:props.param.pushProjAmt,
              bizType:props.param.bizType,
               }}
              compareL={true}
              compareId={_this.changeCalculateInfoCompareId}
                />
            </Col>
            <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            <ChangeCalculateInfo
            reading={true}
            param = {{ 
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt,
              bizType:props.param.bizType,
               }} 
              compareR={true}
              compareId={_this.changeCalculateInfoCompareId}
              showDiff={true}  
               />
            </Col>
          </Row>
    
        </Fieldset>
        <Fieldset legend={'投放信息'} >
        <Fieldset legend="变更前">
          <ChangePaymentInfo
            reading={true}
            param={{
              projManageId: props.param.beforeProjManageId,
              relationType: props.param.relationType,
              relationId: props.param.beforeRelationId,
              bizType: props.param.bizType
            }}
            compareL={true}
            compareListId={_this.changePaymentInfoListCompareId}
            compareInfoId={_this.changePaymentInfoInfoCompareId}
          />
        </Fieldset>
        <Fieldset legend="变更后">
          <ChangePaymentInfo
            reading={true}
            param={{
              projManageId: props.param.projManageId,
              relationType: props.param.relationType,
              relationId: props.param.relationId,
              bizType: props.param.bizType
            }}
            compareR={true}
            compareListId={_this.changePaymentInfoListCompareId}
            compareInfoId={_this.changePaymentInfoInfoCompareId}

            showDiff={true}
          />
        </Fieldset>
      </Fieldset>
        <Fieldset legend={'收付信息'} >
        <Fieldset legend="变更前">
          <ChangeReceiptPaymentInfo
            reading={true}
            param={{
              projManageId: props.param.beforeProjManageId,
              relationType: props.param.relationType,
              bizType: props.param.bizType,
              relationId: props.param.beforeRelationId,
              pushProjAmt: props.param.pushProjAmt
            }}
            compareL={true}
            compareId={_this.changeReceiptPaymentInfoCompareId}
          />
        </Fieldset>
        <Fieldset legend="变更后">
          <ChangeReceiptPaymentInfo
            reading={true}
            param={{
              projManageId: props.param.projManageId,
              relationType: props.param.relationType,
              bizType: props.param.bizType,
              relationId: props.param.relationId,
              pushProjAmt: props.param.pushProjAmt
            }}
            compareR={true}
            compareId={_this.changeReceiptPaymentInfoCompareId}
            showDiff={true}
          />
        </Fieldset>
      </Fieldset>
        <Fieldset legend={'租金计划'} >
          <Fieldset legend="变更前">
            <ChangeFundRentPlan
            reading={true}
            ref={instance => _this.fundList = instance}
            param = {{ 
              projManageId : props.param.beforeProjManageId,
              relationType:props.param.relationType,
              relationId:props.param.beforeRelationId,
              pushProjAmt:props.param.pushProjAmt }}
              compareL={true}
            compareId={_this.changeFundRentPlanCompareId}
               />
        </Fieldset>
        <Fieldset legend="变更后">
          <ChangeFundRentPlan
            reading={true}
            ref={instance => _this.fundList = instance}
            param = {{ 
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt }} 
              compareR={true}
            compareId={_this.changeFundRentPlanCompareId}
            showDiff={true}
              />
        </Fieldset>

        </Fieldset>
        <Fieldset legend={'收益指标'} >
          <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前</div>
          <ChangeProfitInfo 
          reading={state.readOnly}
          ref={instance => _this.profitInfo = instance}
          param = {{ 
              projManageId : props.param.projManageId,
              pushProjRisk:props.param.pushProjRisk,
              relationType:props.param.relationType,
              relationId:props.param.relationId }} 
              compareL={true}
            compareId={_this.changeProfitInfoCompareId}/>
              </Col>
              <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            <ChangeProfitInfo 
          reading={state.readOnly}
          ref={instance => _this.profitInfo = instance}
          param = {{ 
              projManageId : props.param.projManageId,
              pushProjRisk:props.param.pushProjRisk,
              relationType:props.param.relationType,
              relationId:props.param.relationId }} 
              
              compareR={true}
            compareId={_this.changeProfitInfoCompareId}
            showDiff={true}/>
            </Col>
              </Row>
        </Fieldset>

      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getSave,
  beforeSubmit,
  pushBizType
})
</script>
<style lang="less">

</style>
