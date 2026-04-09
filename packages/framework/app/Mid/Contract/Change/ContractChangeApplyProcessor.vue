<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Button, Notify, rest} from '@amix/components'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
let insThis = {}
onMounted(() => {
})
onBeforeUnmount(()=>{
})
const ready = (processor,param) => {
  insThis.processor = processor;
  let taskDefKey = param.taskDefKey;
  if(taskDefKey!=='ContractChangeFlow_01'){
  let fieldSets = insThis.processor.getFieldSets()
   fieldSets.find(i=>i.id==="contractChangeContent").sortCode='0300'
   insThis.processor.updateFieldSets(fieldSets)
   insThis.processor.setActiveKey('contractChangeContent')
  }

}
const save = (processor,param) => {
/*  let contractChangeInfo = insThis.processor.getSubRegionComponent("businessInfo");
  return contractChangeInfo.saveAll()*/
  return new Promise((resolve,reject)=>{
    _this.$openLoading()
    Promise.all(
        insThis.processor
            .getFieldSets().filter(i=>['businessInfo','creditInfo'].includes(i.id))
            .map((x) => x.id)
            .map((x) => insThis.processor.getSubRegionComponent(x))
            .filter((x) => x && x.saveAll)
            .map((x) => x.saveAll(param))
    ).then((data) => {
        _this.$Message.success("保存成功！");
    _this.$closeLoading()
    //刷新合并变更
    insThis.processor.getSubRegionComponent('contractChangeContent')&&insThis.processor.getSubRegionComponent('contractChangeContent').refresh&&insThis.processor.getSubRegionComponent('contractChangeContent').refresh()
    resolve()
    }).catch((e) => {
      _this.$closeLoading()
      if(e.errorFields){
        _this.$Message.error("保存失败，存在必填校验项！");
      }else{
        _this.$Message.error("保存失败: "+(typeof e==='object'?e.message:e));
      }
      reject(e)
    });
  })

}
const removeBlackList = () =>{
  modal.close();
  _this.$flexTabs.open('黑名单管理', '');
}
const detcFilter = (detcList,taskDefKey) =>{
  if(taskDefKey !== 'ContractChangeFlow_01'){
    detcList = detcList.filter(item => item.itemCode !== 'LicenseStatus' && item.itemCode !== 'OfflineSignSeal' && item.itemCode !== 'SubmitContractChangeApply'  && item.itemCode !== 'EquipStatusDetector' );
  }
  if(taskDefKey !== 'ContractChangeFlow_01' && taskDefKey !== 'ContractChangeFlow_03'){
    detcList = detcList.filter(item => item.itemCode !== 'OnlineSignDocument');
  }
  if(taskDefKey !== 'ContractChangeFlow_01' && taskDefKey !== 'ContractChangeFlow_03' && taskDefKey !== 'ContractChangeFlow_06'){
    detcList = detcList.filter(item => item.itemCode !== 'OfflineSignDocument' && item.itemCode !== 'OtherPayPlanDetector');
  }
  if(taskDefKey !== 'ContractChangeFlow_06'){
    detcList = detcList.filter(item => item.itemCode !== 'SealCodeDetector');
  }
  // 发起岗/商务经办岗位等授信信息可编辑节点
  if (taskDefKey !== 'ContractChangeFlow_01' && taskDefKey !== 'ContractChangeFlow_05') {
    detcList = detcList.filter(item =>
      !(
        item.itemCode === 'QTDataChangedDetector' || item.itemCode === 'DeliveryAddrSettingAddrDetector' || item.itemCode === 'DeliveryAddrBusiAddrDetector' ||
        item.itemCode === 'VirtualScuccessDetector' || item.itemCode === 'PurchaseDetector'
      )
    );
  }
  // 发起岗/信审岗位
  if (taskDefKey !== 'ContractChangeFlow_01' && taskDefKey !== 'ContractChangeFlow_04' && taskDefKey !== 'ContractChangeFlow_04-1') {
    detcList = detcList.filter(item =>
        !(
            item.itemCode === 'IsFIrstCooperationValidate'
        )
    );
  }

  if(taskDefKey !== 'ContractChangeFlow_01' && taskDefKey !== 'ContractChangeFlow_05'){
    detcList = detcList.filter(item => !(item.itemCode === 'SerialNumberInvoiceNoDetector'));
  }
  return detcList;
}
const submit = async (processor, param) => {
  _this.$openLoading()
  const contractApplyId = param.contractApplyId;
  const taskDefKey = param.workflowTask.taskDefKey;
  if (taskDefKey === 'ContractChangeFlow_01' || taskDefKey === 'ContractChangeFlow_05') {

    const ifInitCtrFileSuccess = await rest.get(`/contractIssue/ifInitCtrFileSuccess/${contractApplyId}`);

    if (!ifInitCtrFileSuccess.data) {
      _this.$Message.error("提交失败: 生成合同文件数为0");
      _this.$closeLoading()
      return;
    }

    Promise.all(
        insThis.processor
            .getFieldSets().filter(i => ['businessInfo', 'creditInfo'].includes(i.id))
            .map((x) => x.id)
            .map((x) => insThis.processor.getSubRegionComponent(x))
            .filter((x) => x && x.saveAll)
            .map((x) => x.saveAll(param))
    ).then((data) => {
      _this.$Message.success("保存成功！");
      rest.get(`/contractIssue/checkContractDocParam/${contractApplyId}`)
          .then((res) => {
            if (res.data) {
              _this.$Message.error("合同要素已更新，请重新生成合同文件。");
              _this.$closeLoading();
            } else {
              _this.$closeLoading()
              //刷新合并变更
              insThis.processor.getSubRegionComponent('contractChangeContent') && insThis.processor.getSubRegionComponent('contractChangeContent').refresh && insThis.processor.getSubRegionComponent('contractChangeContent').refresh()

              const paramsObj = {
                params: {
                  contractApplyId: contractApplyId,
                  taskDefKey: taskDefKey,
                },
                code: 'SubmitContractChangeApply',
                detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
                customEvent: [
                  {
                    code: '黑名单校验',
                    element: <Button type="primary" onClick={removeBlackList}>黑名单移除</Button>
                  }
                ]
              };
              let detectorModal = processor.openDetector(paramsObj, () => {
                detectorModal.close()
                TaskResolve.commit(param)
              });

            }
          })
          .catch((res) => {
            Notify.error(res.message)
            _this.$closeLoading();
          })
    }).catch((e) => {
      _this.$closeLoading()
      if (e.errorFields) {
        _this.$Message.error("保存失败，存在必填校验项！");
      } else {
        _this.$Message.error("保存失败: " + (typeof e === 'object' ? e.message : e));
      }
    });
  }
  else {
    Promise.all(
        insThis.processor
            .getFieldSets().filter(i => ['businessInfo', 'creditInfo'].includes(i.id))
            .map((x) => x.id)
            .map((x) => insThis.processor.getSubRegionComponent(x))
            .filter((x) => x && x.saveAll)
            .map((x) => x.saveAll(param))
    ).then((data) => {
      _this.$Message.success("保存成功！");
      _this.$closeLoading()
      //刷新合并变更
      insThis.processor.getSubRegionComponent('contractChangeContent') && insThis.processor.getSubRegionComponent('contractChangeContent').refresh && insThis.processor.getSubRegionComponent('contractChangeContent').refresh()

      const paramsObj = {
        params: {
          contractApplyId: contractApplyId,
          taskDefKey: taskDefKey,
        },
        code: 'SubmitContractChangeApply',
        detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
        customEvent: [
          {
            code: '黑名单校验',
            element: <Button type="primary" onClick={removeBlackList}>黑名单移除</Button>
          }
        ]
      };
      let detectorModal = processor.openDetector(paramsObj, () => {
        detectorModal.close()
        TaskResolve.commit(param)
      });
    }).catch((e) => {
      _this.$closeLoading()
      if (e.errorFields) {
        _this.$Message.error("保存失败，存在必填校验项！");
      } else {
        _this.$Message.error("保存失败: " + (typeof e === 'object' ? e.message : e));
      }
    });
  }
}
const buttonClick = (btn, jsonData, e) => {
  const processor = insThis.processor;
  const ContractChangeApplyProcessor = {
    save,
    submit,
  }
  let comment = insThis.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment: comment,
    common: insThis.processor,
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

const render = () => {
  return (
      <WorkflowTaskProcessor
          buttonClick={buttonClick}
          ready={ready}
          param={props.param}
          forceRenderTabs={[props.param.record.taskDefKey==='ContractChangeFlow_01'?'businessInfo':'contractChangeContent']}
      />
  );
}
defineExpose({
  save,
  submit,
})
</script>
<style lang='less'>

</style>
