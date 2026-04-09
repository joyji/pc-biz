<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

import { Message } from '@amix/components';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
const taskDefKey= attrs.record.taskDefKey

const state = reactive({});
onMounted(() => {
})
const infoSave = (processor,param) => {
  // 保存
  processor.getSubRegionComponent("CreditInquierAdd").save().then(() => {
    //刷新页面
    processor.getSubRegionComponent("CreditInquierAdd").refreshData()
   });
  }

const saveAndCommit = (processor,param) =>{
  const pageParam = JSON.parse(props.param.record.pageParam)
  let taskDefKeyValue= taskDefKey ? taskDefKey : pageParam.taskDefKey;
  const CreditInquierAdd = processor.getSubRegionComponent('CreditInquierAdd');
  CreditInquierAdd.save().then(res=>{
    let data=CreditInquierAdd.getRow()
    if("manager_01"===taskDefKeyValue||"manager_11"===taskDefKeyValue||"manager_21"===taskDefKeyValue){
      invokeDetector(processor, param,data)

    }else if("manager_23"===taskDefKeyValue||"manager_24"===taskDefKeyValue){
      invokeVerifyDetector(processor, param,data)
    }else if ("manager_25"===taskDefKeyValue){
      invokeReortResultDetector(processor, param,data)
    }else{
       //其他岗位调用所有岗的风险探测
       invokeDetectorAll(processor, param,data)
    }
  }).catch(e=>{
    // _this.$Message.error("")
  })
}
const invokeDetector=(processor,param,data)=>{
  const pageParam = JSON.parse(props.param.record.pageParam)
   
  let detectorCode ='CreditInquirerDetector';
  const paramsObj= {
    params: {
      creditInquirerApplyId: pageParam.creditInquirerApplyId,
      inquireData: data.map(item=>item.creditInquirerId).join(',') ,
      creditAuthorizationUrl: data.creditAuthorizationUrl,
      objectId:pageParam.creditInquirerApplyId,
      objectType:'CreditInquirer',
      procId:pageParam.procId
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj,(res)=>{
    console.log(res)
    TaskResolve.commit(param);
    modal.close()
  });
}

const invokeDetectorAll=(processor,param,data)=>{
  const pageParam = JSON.parse(props.param.record.pageParam)
   
  let detectorCode ='CreditInquirerAllDetector';
  const paramsObj= {
    params: {
      creditInquirerApplyId: pageParam.creditInquirerApplyId,
      inquireData: data.map(item=>item.creditInquirerId).join(',') ,
      creditAuthorizationUrl: data.creditAuthorizationUrl,
      objectId:pageParam.creditInquirerApplyId,
      objectType:'CreditInquirer',
      procId:pageParam.procId
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj,(res)=>{
    console.log(res)
    TaskResolve.commit(param);
    modal.close()
  });
}

const invokeVerifyDetector=(processor,param,data)=>{
  const pageParam = JSON.parse(props.param.record.pageParam)
   
  let detectorCode ='CreditVerifyResultDetector';
  const paramsObj= {
    params: {
      creditInquirerApplyId: pageParam.creditInquirerApplyId,
      inquireData: data.map(item=>item.creditInquirerId).join(',') ,
      creditAuthorizationUrl: data.creditAuthorizationUrl
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj,()=>{
    TaskResolve.commit(param);
    modal.close()
  });
}

const invokeReortResultDetector=(processor,param,data)=>{
  const pageParam = JSON.parse(props.param.record.pageParam)
   
  let detectorCode ='CreditReortResultDetector';
  const paramsObj= {
    params: {
      creditInquirerApplyId: pageParam.creditInquirerApplyId,
      inquireData: data.map(item=>item.creditInquirerId).join(',') ,
      creditAuthorizationUrl: data.creditAuthorizationUrl
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj,()=>{
    TaskResolve.commit(param);
    modal.close()
  });
}
const buttonClick = (btn,params) => {
  const processor = _this.processor;
  const CreditInquireProcessor = {
    saveAndCommit,infoSave
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    common: _this.processor,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);

}

const ready = (processor) => {
  _this.processor = processor;
}
const linkClick = (link, pageParam) => {
  return {
    ...link,
    name: `${pageParam.planName}-${link.name}`
  };
}

const render = () => {
  return <WorkflowTaskProcessor ready={ready} buttonClick={buttonClick}
                                linkClick={linkClick} param={props.param} />;
}
defineExpose({
  infoSave,
  saveAndCommit
})
</script>
<style lang='less'>

</style>
