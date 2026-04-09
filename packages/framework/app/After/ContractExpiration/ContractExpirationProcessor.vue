<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { nextTick } from "vue";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

onMounted(() => {
  console.log("合同到期结束Processor·······")
  console.log(props.param)

})
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {
  console.log("保存")
  const ApplyInfo = _this.processor.getSubRegionComponent("ApplyInfo");
  const contractEndInfo = ApplyInfo.getContractEndInfo();
  const contractEndFile = ApplyInfo.getContractEndFile()[0];
  console.log(contractEndInfo)

  _this.$rest.post('/contractexpiration/save', {
    "data": {
      ...contractEndInfo,
      ...contractEndFile
    }

  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");


  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const detcFilter = (detcList, taskDefKey) => {

  return detcList;
}
const handleSubmit = (processor, param) => {
  console.log("提交")
  const ApplyInfo = _this.processor.getSubRegionComponent("ApplyInfo");
  const contractEndInfo = ApplyInfo.getContractEndInfo();

  ApplyInfo.validate((err) => {
    const contractEndFile = ApplyInfo.getContractEndFile()[0];
    // const contractEndFileId = contractEndFile.fileId;
    // if (contractEndFile === null || contractEndFile === undefined || contractEndFile === '') {
    //   _this.$Message.error('请生成所有权转让书！');
    //   return;
    // }

    if (!err) {
      _this.$rest.post('/contractexpiration/save', {
        "data": {
          ...contractEndInfo,
          ...contractEndFile
        }
      }, null, 'after').then(() => {
        const paramsObj = {
          params: {
            ...contractEndInfo
          },
          code: 'ContractExpirationApply',
          detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
          customEvent: [

          ]
        };
        const detectorModal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param)
          detectorModal.close()
        });
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
    } else {
      _this.$Message.error('请完善信息后提交！');
    }
  })

  // ApplyInfo.validate((i)=>{
  //   console.log(i)
  //   if(i){
  //     _this.$Notify.error("存在必填项未填写")
  //   }else{
  //     const contractEndInfo=ApplyInfo.getContractEndInfo();
  //     _this.$rest.post('/contractexpiration/save', {
  //       "data":{
  //         "contractExpirationId":props.param.record.contractExpirationId,
  //         ...contractEndInfo
  //       }
  //
  //     }, null, 'after').then(() => {
  //
  //
  //
  //     }).catch(e => {
  //       _this.$Notify.error(e.message);
  //     });
  //
  //   }
  // });

}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ContractExpirationProcessor = {
    handleSave,
    handleSubmit
  }
  const comment = _this.processor.getComment()

  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(props.param.__id)
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSave,
  handleSubmit
})
</script>
