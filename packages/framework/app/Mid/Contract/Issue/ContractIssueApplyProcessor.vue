<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import ContractApplyOptionModal from './ContractApplyOptionModal.vue';
import { Notify, rest} from "@amix/components";
import { onBeforeUnmount } from 'vue';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
let insThis = {}
insThis.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
insThis.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
insThis.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

onBeforeUnmount(()=>{
  insThis = {};
})
const ready = (processor) => {
  insThis.processor = processor;
}
const save = async (param) => {
  _this.$openLoading('保存中...', 2000, { maxHeight: 'unset' })

  return new Promise((resovle,reject)=>{
  Promise.all(
    insThis.processor
      .getFieldSets().filter(i=>['businessInfo','creditInfo'].includes(i.id))
      .map((x) => x.id)
      .map((x) => insThis.processor.getSubRegionComponent(x))
      .filter((x) => x && x.saveAll)
      .map((x) => x.saveAll(param))
  )
    .then((data) => {
      _this.$closeLoading();
      _this.$Message.success("保存成功！");
      resovle();
    })
    .catch((e) => {
      _this.$closeLoading();
      let msg=''
      if(e.errorFields){
        msg=`保存失败，${e.tabName || ''}(${e.sourceName || ''})存在必填校验项！`;
        _this.$Message.error(msg);
      }else{
        msg="保存失败: "+(typeof e==='object'?`${e.tabName || ''}(${e.sourceName || ''})-${e.message}`:e)
        _this.$Message.error(msg);
      }
      reject(msg)
    });
  })
}
const submit = async (param) => {  
  return new Promise((resolve, reject) => {
   save(param).then(() => {
    resolve(); 
    doSubmit(param);   
    }).catch(err=>{
      reject(err)
    });
  }) 
}

const doSubmit= async (param) => {
  _this.$openLoading('提交中...', 2000, {maxHeight: 'unset'})
  if (!insThis.processor.getSubRegionComponent('tabPane').validateRequired()) {
    _this.$Message.error("提交失败: 附件TAB存在必传文件类型未上传！");
    _this.$closeLoading()

    return;
  }
  const taskDefKey = props?.param?.record?.taskDefKey || JSON.parse(props?.param?.record?.pageParam || "{}").taskDefKey
  const procId = props?.param?.record?.procId || JSON.parse(props?.param?.record?.pageParam || "{}").procId
  const contractApplyId = props?.param?.record.contractApplyId || JSON.parse(props?.param?.record?.pageParam || "{}").contractApplyId
  const projManageId = props?.param?.record?.projManageId || JSON.parse(props?.param?.record?.pageParam || "{}").projManageId
  //非发起岗直接提交
  // if (!['ContractIssueFlow_01'].includes(taskDefKey)) {
  //   TaskResolve.commit(param)
  // } else {
  //合同要素变更风险探测移到外面来执行
  if (taskDefKey === 'ContractIssueFlow_01' || taskDefKey === 'ContractIssueFlow_05') {
    try {
      const ifInitCtrFileSuccess = await rest.get(`/contractIssue/ifInitCtrFileSuccess/${contractApplyId}`);

      if (!ifInitCtrFileSuccess.data) {
        _this.$Message.error("提交失败: 生成合同文件数为0");
        _this.$closeLoading()
        return;
      }

      const res = await rest.get(`/contractIssue/checkContractDocParam/${contractApplyId}`);
      if (res.data) {
        _this.$Message.error("合同要素已更新，请重新生成合同文件。");
        _this.$closeLoading()
      } else {
        Promise.all(
            insThis.processor
                .getFieldSets().filter(i => ['businessInfo', 'creditInfo'].includes(i.id))
                .map((x) => x.id)
                .map((x) => insThis.processor.getSubRegionComponent(x))
                .filter((x) => x && x.saveAll)
                .map((x) => x.saveAll(param))
        ).then(res => {
          _this.$closeLoading()
          const paramsObj = {
            params: {
              contractApplyId: contractApplyId,
              taskDefKey: taskDefKey,
              procId: procId,
              projManageId: projManageId
            },
            code: 'SubmitContractIssueApply',
            detcFilter: (detcList) => detcFilter(detcList, taskDefKey),
            customEvent: []
          };
          let detectorModal = insThis.processor.openDetector(paramsObj, () => {
            detectorModal.close();
            TaskResolve.commit(param);
          });
          // TaskResolve.commit(param)
        }).catch(e => {
          _this.$closeLoading()
          if (e.errorFields) {
            _this.$Message.error(`提交失败${e.tabName || ''}(${e.sourceName || ''})存在必填校验项！`);
          } else {
            _this.$Message.error("提交失败: " + (typeof e === 'object' ? `${e.tabName || ''}(${e.sourceName || ''})-${e.message}` : e));
          }
        })
      }
    } catch (res) {
      _this.$closeLoading()

      Notify.error(res.message)
    }
  }
  else {
    Promise.all(
        insThis.processor
            .getFieldSets().filter(i => ['businessInfo', 'creditInfo'].includes(i.id))
            .map((x) => x.id)
            .map((x) => insThis.processor.getSubRegionComponent(x))
            .filter((x) => x && x.saveAll)
            .map((x) => x.saveAll(param))
    ).then(res => {
      _this.$closeLoading()

      const paramsObj = {
        params: {
          contractApplyId: contractApplyId,
          taskDefKey: taskDefKey,
          procId: procId,
          projManageId: projManageId
        },
        code: 'SubmitContractIssueApply',
        detcFilter: (detcList) => detcFilter(detcList, taskDefKey),
        customEvent: []
      };
      let detectorModal = insThis.processor.openDetector(paramsObj, () => {
        detectorModal.close();
        TaskResolve.commit(param);
      });
      // TaskResolve.commit(param)
    }).catch(e => {
      _this.$closeLoading()

      if (e.errorFields) {
        _this.$Message.error("提交失败: 存在必填校验项！");
      } else {
        _this.$Message.error("提交失败: " + (typeof e === 'object' ? e.message : e));
      }
    })
  }
}


const detcFilter = (detcList,taskDefKey) =>{
  if(taskDefKey !== 'ContractIssueFlow_01'){
    detcList = detcList.filter(item =>
        !(item.itemCode === 'IssueEquipNorDetector' ||
        item.itemCode === 'LeeseInfoCheckDetector' ||
        item.itemCode === 'GuaranteeInfoCheckDetector' ||
        item.itemCode === 'JointDebtorInfoCheckDetector' ||
        item.itemCode === 'TenantBankAccountInfoDetector' ||
        item.itemCode === 'MedicalDeviceRegisterNoDetector' ||
        item.itemCode === 'ContractEquipTypeDetector' ||
        item.itemCode === 'SupplierAcctInfoVerifyDetector' ||
        item.itemCode === 'PayeeInspFundReceiptPlanDetector' ||
        item.itemCode === 'PayeeInvChkFundPlanDetector' ||
        item.itemCode === 'LesseeRepayContactDetector' ||
        item.itemCode === 'LesseeRecipientDetector' ||
        item.itemCode === 'LeasedItemEmptyDetector' ||
        item.itemCode === 'IssueDpInfoDetector' ||
        item.itemCode === 'IssueLesTickInfoDetector' ||
        item.itemCode === 'FinProdDocDetector' ||
        item.itemCode === 'IssueConChDetector' ||
        item.itemCode === 'PayeeInfoVerificationDetector' ||
        item.itemCode === 'EquipDiscOzPriceDetector' ||
        item.itemCode === 'AgencyContGenDetector' ||
        item.itemCode === 'ModifiedLeasedItemDetector' ||
        item.itemCode === 'InsAmtVsContAmtDetector' ||
        item.itemCode === 'IssueALSDetector' ||
        item.itemCode === 'IssueLSamDetector' ||
        item.itemCode === 'SignSeqContinuityDetector' ||
       // item.itemCode === 'SignEntLocationDetector' ||
        item.itemCode === 'SignatoryInfoDetector' ||
        item.itemCode === 'SignatoryCfgDetector' ||
        item.itemCode === 'ProdConstraintDetector' ||
        item.itemCode === 'FinProdStatusDetector' ||
        item.itemCode === 'EquipStatusDetector')
    );
  }
  // 发起岗/商务经办岗位等授信信息可编辑节点
  if (taskDefKey !== 'ContractIssueFlow_01' && taskDefKey !== 'ContractIssueFlow_05') {
    detcList = detcList.filter(item =>
      !(
        item.itemCode === 'QTDataChangedDetector' || item.itemCode === 'OtherPayPlanDetector' ||
        item.itemCode === 'DeliveryAddrSettingAddrDetector' || item.itemCode === 'DeliveryAddrBusiAddrDetector' ||
        item.itemCode === 'VirtualScuccessDetector' || item.itemCode === 'PurchaseDetector' || item.itemCode === 'SignEntLocationDetector'
      )
    );
  }
  // 发起岗/信审岗位
  if (taskDefKey !== 'ContractIssueFlow_01' && taskDefKey !== 'ContractIssueFlow_04' && taskDefKey !== 'ContractIssueFlow_04-1') {
    detcList = detcList.filter(item =>
        !(
            item.itemCode === 'IsFIrstCooperationValidate'
        )
    );
  }

  if(taskDefKey !== 'ContractIssueFlow_01' && taskDefKey !== 'ContractIssueFlow_05'){
    detcList = detcList.filter(item => !(item.itemCode === 'SerialNumberInvoiceNoDetector'));
  }
  return detcList;
}


const commit = async (param) => {
  submit(param)
}
const showOptionMarkModal = (param,cb) => {
  const that=this;
  const taskDefKey = props?.param?.record?.taskDefKey
  if (taskDefKey === 'ContractIssueFlow_04') {
    //弹框输入操作标记信息
    _this.$openModal(<ContractApplyOptionModal />, {
      title,
      defaultButton: true,
      onOk: (modal, component, but) => {
        const {applyResult, applyOptionMark, applyComment} = component.data
        const comment=`${applyResult}:${applyOptionMark}:${applyComment}`
        param.comment= comment
        cb()
        modal.close()
      },
      onCancel: (modal, component) => {
      },
    });
  }else{
    cb()
  }
}
const buttonClick = (btn, jsonData, e) => {
  const processor = insThis.processor;
  const ContractIssueApplyProcessor = {
    save,
    commit,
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
          resourceUrl={insThis.resourceUrl}
          forceRenderTabs={['businessInfo','tabPane']}
          summaryUrl={insThis.summaryUrl}
          feedbackStatusUrl={insThis.feedbackStatusUrl}
          ready={ready}
          param={props.param}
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
