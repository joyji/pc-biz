<template>
  <component :is="_renderLayout" />
</template>
<script lang="jsx" setup>
import { Fieldset, Button ,Upload } from "@amix/components";

import CalculateInfo from "./CalculateInfo.vue";
import FundRentPlan from "./FundRentPlan.vue";
import ProfitInfo from "./ProfitInfo.vue";
import ReceiptPaymentInfo from "./ReceiptPaymentInfo.vue";
import PaymentInfo from "./PaymentInfo.vue";
import {onMounted, onUnmounted} from "vue";
import {eventBus} from '@amix/tools'
const { proxy } = getCurrentInstance();
const _this = proxy;
let insThis = {}
const props = defineProps(["param", "reading","getSubRegionComponent"]);
insThis.projManageId = props.param.projManageId;
insThis.relationType = props.param.relationType;
insThis.relationId = props.param.relationId;
insThis.pushProjAmt = props.param.pushProjAmt;
insThis.contractApplyId = props?.param?.contractApplyId
const state = reactive({
  readOnly: props.reading,
});

onMounted(()=>{
  let pageParam = JSON.parse(props.param?.workflowTask?.workflowProc?.pageParam||'{}');
  if(pageParam.isFirstCalculate){
    //租金测算
    eventBus.on('ready',()=>{
      //全部加载完成
      if(insThis.calInfo&&insThis.calInfo.isReady&&insThis.calInfo.isReady()
      &&insThis.paymentInfo&&insThis.paymentInfo.isReady&&insThis.paymentInfo.isReady()
    &&insThis.receiptPaymentInfo&&insThis.receiptPaymentInfo.isReady&&insThis.receiptPaymentInfo.isReady()
    &&insThis.fundList&&insThis.fundList.isReady&&insThis.fundList.isReady()
    &&insThis.profitInfo&&insThis.profitInfo.isReady&&insThis.profitInfo.isReady()
      ){
        //20250205 update by ex-changguogen 页面自动首次测算改到后端执行，加快加载速度
        //doCal(true)
        eventBus.off('ready')
      }

    })
  }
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

const formReady = (voInfo) => {};

const putLeaseTerm = (leaseTerm) => {
  state.leaseTerm = leaseTerm;
  insThis.paymentInfo.leaseTermChange(leaseTerm);
}

const doCal = (flag) => {
  return new Promise((resolve, reject) => {
    insThis.calInfo.beforeSubmit().then(() => {
      _this.$rest
        .get(`/contractIssue/calculate`, { contractApplyId: insThis.contractApplyId },undefined,"mid")
        .then((r) => {
          insThis.calInfo.refresh();
          insThis.paymentInfo.refresh();
          insThis.profitInfo.refresh();
          insThis.fundList.refresh();
          insThis.receiptPaymentInfo.refresh();
          console.log(props.getSubRegionComponent('businessInfo'))
          props.getSubRegionComponent&&props.getSubRegionComponent('businessInfo')&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo()
          if (flag) {
            _this.$Message.info('测算成功');
          }
          resolve();
        })
        .catch((e) => {
          if (flag) {
            _this.$Message.error(`测算失败: ${e.message}`);
          }
          reject(e);
        });
    }).catch(err=>{
      reject(err)
    });
  })
};

const doImportCal = (handleType,file,obj)=>{
  if (handleType === 'uploading') {
    _this.$openLoading('导入中...', 2000, { maxHeight: 'unset' })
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

const doSave = () => {
  let result = [];
  result.push(insThis.calInfo.saveCalculateInfo());
  result.push(insThis.paymentInfo.savePaymentInfo());
  return new Promise((resovle, reject) => {
    Promise.all(result)
      .then((r) => {
        resovle();
      })
      .catch((e) => {
        reject(e);
      });
  });
};

const getSave = () => {
  return new Promise((resovle, reject) => {
    insThis.calInfo.beforeSubmit().then(res=>resovle(res)).catch(err=>reject(err))
  });
};

const getValidate = () => {
  return new Promise((resovle, reject) => {
    resovle()
  });
};

const updatePaymentExtra = () =>{
  insThis.paymentInfo.updateVatInvoiceCopyAmt();
}

//获取租金测算的变更值
const getCalculateInfo = (value) => {
  insThis.paymentInfo.addCalRow(value);
};
//获取租金测算的变更值
const savePaymentInfo = () => {
  return new Promise((resolve, reject) => {
    insThis.paymentInfo.savePaymentInfo().then(r => {
      resolve()
    }).catch(e => {
      reject(e);
    });
  })

};
const _renderLayout = () => {
  return (
    <div>
      {/* <Fieldset  legend={'供应商信息'} >
            <SupplierInfo param = {{ projManageId : props.param.projManageId , isZu : true}}/>
          </Fieldset> */}
      {/* <Fieldset legend={'租赁物信息'} >
            <LeaseList param = {{ projManageId : props.param.projManageId , isZu : true}}/>
          </Fieldset> */}
      {state.readOnly ? (
        ""
      ) : (
        <>
          {/* <Button type={'primary'} onClick={doSave} style={{margin:'10px 0 0 10px'}}>暂存</Button> */}
          <div style={{display:'flex',alignItems:'center',background:'#FFFFFF', width:'100%',paddingBottom:'10px',position:'sticky',top:'0px',zIndex:4}}>
              <Button type={"primary"} onClick={() => {
                _this.$openLoading('测算中...', 2000, { maxHeight: 'unset' })
                doCal(true).then(res=>_this.$closeLoading()).catch(err=>_this.$closeLoading())
              }} style={{ margin: "10px 0 0 10px" }}>
            租金测算
          </Button>
          {/*
            //#IIN7 不需要展示
            <div style={{ height: '100%', margin: '10px 0px 0px 10px' }}>
              <Upload
                name='导入测算表'
                action={`/contractIssue/calImport/${insThis.contractApplyId}`}
                onChange={doImportCal}
                contextPath={'mid'}
                customDocumentSuffix={['.xlsx']}
              />
            </div>
          <Button onClick={doSave} style={{ margin: "10px 0 0 10px" }}>
            下载模板
          </Button>
          */}
          </div>
        </>
      )}
      <Fieldset legend={"测算信息"} >
        <CalculateInfo
          ref={(instance) => (insThis.calInfo = instance)}
          reading={state.readOnly}
          formReady={formReady}
          param={{
            ...props.param,
            getCalculateInfo,
            savePaymentInfo,
            putLeaseTerm
          }}
        />
      </Fieldset>
      <Fieldset legend={"投放信息"} >
        <PaymentInfo
          reading={state.readOnly}
          ref={(instance) => (insThis.paymentInfo = instance)}
          param={{
            ...props.param
          }}
        />
      </Fieldset>
      <Fieldset legend={"收付信息"} >
        <ReceiptPaymentInfo
          ref={(instance) => (insThis.receiptPaymentInfo = instance)}
          reading={state.readOnly}
          getSubRegionComponent={props.getSubRegionComponent}
          param={{
            ...props.param
          }}
        />
      </Fieldset>
      <Fieldset legend={"租金计划"} >
        <FundRentPlan
          reading={state.readOnly}
          ref={(instance) => (insThis.fundList = instance)}
          param={{
            ...props.param
          }}
        />
      </Fieldset>
      <Fieldset legend={"收益指标"} >
        <ProfitInfo
          reading={state.readOnly}
          ref={(instance) => (insThis.profitInfo = instance)}
          param={{
            ...props.param
          }}
        />
      </Fieldset>
    </div>
  );
};
defineExpose({
  // 暴露方法供父组件调用
  getSave,
  getValidate,
  updatePaymentExtra
});
</script>
<style lang="less"></style>
