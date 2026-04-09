<template>
  <component :is='_renderProdWkflConfig'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import {onUnmounted} from "vue";//引入

let _this  = getCurrentInstance().proxy;
let insThis = {};
const props = defineProps({
  id: String,
  refresh: Function,
  applicationScenario:String,
  readOnly:Boolean
})

insThis.roId = props.id

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  creditWkflChange(props.applicationScenario)
  insThis.voInfo.setValue('id', insThis.roId)

  if(props.readOnly){
    //设置所有表单项的阅读模式
    insThis.voInfo.setAllReadingMode(true);
  }
  insThis.voInfo.setItemNotes(
    "projCreditApplyWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('projCreditApplyWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );

  insThis.voInfo.setItemNotes(
    "custCreditWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('custCreditWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );

  insThis.voInfo.setItemNotes(
    "projCreditUpdateWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('projCreditUpdateWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );

  insThis.voInfo.setItemNotes(
    "contractIssueWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('contractIssueWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );

  insThis.voInfo.setItemNotes(
    "contractUpdateWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('contractUpdateWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );

  insThis.voInfo.setItemNotes(
    "contractSignWkfl",
    () => {
      return (
        <Button onClick={() => queryWorkFlowInfo('contractSignWkfl')} type="thirdly">
          查看详情
        </Button>
      );
    },
    true
  );
}

const queryWorkFlowInfo = (item) => {

  var cb = insThis.voInfo.getValue(item);
  if(cb=== null || cb ===''){
     _this.$Message.error("请选择流程后在查看流程图");
     return;
  }
  _this.$rest.get(`/actReModel/getActReModel/${cb}`, {}, null, 'workflow').then((res) => {
         if (res.code=='00000000' && res.data != null) {
          const title = res.data.name_;
          _this.$flexTabs.openIframe(title, `/relay-modeler.html?modelId=${res.data.id_}`,{},'Workflow');
          // const url ='/relay-modeler.html?modelId='+res.data.id_;
          // _this.$flexTabs.open(title, '/app/Prod/Config/WorkflowLoding', {url});

            // window.open(url);
        }else{
            _this.$Message.error("流程不存在");
        }
      }).catch(error => {
        _this.$Message.error(error.message);
      })
    // _this.$flexTabs.openIframe('查看流程', url);

}


// 保存
const saveProdWkflConfig = (cb) => {
    return new Promise((resolve,reject)=>{
      insThis.voInfo && insThis.voInfo.setValue('productId',cb.productId);
    nextTick(()=>{
      return insThis.voInfo.saveData().then(r=>{
        resolve()
      }).catch(e=>{
        reject(e)
        _this.$Message.error(e.message||'流程配置信息录入不完整!');
      });
    })
  })
 
}

// 暂存
const tempSaveProdWkflConfig = (cb) => {
  insThis.voInfo && insThis.voInfo.setValue('productId',cb.productId);
  nextTick(()=>{
    return insThis.voInfo.saveWithoutValidate()
  })
}

const _renderProdWkflConfig = () => {
  return (
      <DetailInfo
          dataFormId="product-ProdWkflConfig"
          dataReady={dataReady}
          saveMessageEnable={false}
          reading={props.readOnly}
          params={{productId: insThis.roId}}
          //params={{id: insThis.roId}}
          contextPath={'Prod'}
      />
  )
}

const creditWkflChange = (value) => {
  if(value==="PROJ_CREDIT") {
    insThis.voInfo.setItemVisible('custCreditWkfl',false)
    insThis.voInfo.setItemVisible('projCreditApplyWkfl',true)
  }else if(value==="CUST_CREDIT") {
    insThis.voInfo.setItemVisible('projCreditApplyWkfl',false)
    insThis.voInfo.setItemVisible('custCreditWkfl',true)
  }else {
    insThis.voInfo.setItemVisible('custCreditWkfl',true)
    insThis.voInfo.setItemVisible('projCreditApplyWkfl',true)
  }
}

defineExpose({
  // 暴露方法供父组件调用
  saveProdWkflConfig,
  tempSaveProdWkflConfig,
  creditWkflChange
})
//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})
</script>
<style lang='less'>

</style>
