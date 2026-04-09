<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import SupplierQuotaInfo from './SupplierQuotaInfo.vue';
import { cache } from "@amix/tools";
import { onUnmounted } from 'vue';

const attrs = useAttrs();

const props = defineProps(['contractId', 'stage', 'payId', 'taskDefKey', 'readOnly', 'getContractApplyId']);

const user = cache.getUser();

const _this = getCurrentInstance().proxy;
const insThis = {}
const state = reactive({});

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;

  const businessRoles = ['R0512', 'R0511', 'R0510'];

  const hasItem = user?.roles?.filter(item => businessRoles.includes(item.code)).length > 0;


  // 是否有信审放款前提：仅商务A岗必输可编辑。
  if ((props.taskDefKey === 'PayApplyFlow_02' || (props.taskDefKey === 'PayApplyFlow_00' && hasItem)) && !props.readOnly) {
    insThis.voinfo.setValueReadonly('isCreditPremise', false);
    insThis.voinfo.setItemRequired('isCreditPremise', true);
  } else {
    insThis.voinfo.setValueReadonly('isCreditPremise', true);
    insThis.voinfo.setItemRequired('isCreditPremise', false);

  }

  insThis.voinfo.setItemTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => openContract()}>{text}</a>;
  });

  insThis.voinfo.setItemTemplate('projNo', (text, record, i) => {
    return <a onClick={() => openProjectManage()}>{text}</a>;
  });

  insThis.voinfo.setItemNotes('supplierName', () => {
    return <Button onClick={() => openSupplier()}>{'查看详情'}</Button>;
  });
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;

  const supplierName = insThis.voinfo.getValue("supplierName");
  if (supplierName) {
    insThis.voinfo.setItemVisible("supplierName", true);
  } else {
    insThis.voinfo.setItemVisible("supplierName", false);
  }

  props.getContractApplyId && props.getContractApplyId(insThis.voinfo.getValue("contractApplyId"));
}

// 业务合同编号 查看详情
const openContract = () => {

  const data = insThis.voinfo.getData();
  var contractId = data.contractId;

  // 获取合同阶段
  _this.$rest.get(`/fund/payapply/getContractStage?contractId=${contractId}`, {}, undefined, "after").then((res) => {
    if (res.code === '00000000') {
      _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
        contractApplyId: data.contractApplyId,
        contractNo: data.contractNo,
        contractStage: res.data,
        contractId: data.contractId,
        supplierId: data.supplierId,
      });
    }
  }).catch((error) => {
    // 处理异常
    _this.$Message.error(error.message)
  });

  
}

// 项目编号 查看详情
const openProjectManage = () => {
  const data = insThis.voinfo.getData();

  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey: "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${data.projNo}`, {}, undefined, 'pre').then(res => {
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: data.projManageId,
      projNo:data.projNo,
      procId: res,
      workflowTask: workflowTask,
      readOnly: true
    })
  });
}

// 供应商 查看详情
const openSupplier = () => {
  const data = insThis.voinfo.getData();
  if (!data.supplierCustId) {
    _this.$Message.error('供应商为空！');
    return;
  }

  _this.$openModal(<SupplierQuotaInfo supplierCustId={data.supplierCustId} suppAccessId={data.suppAccessId} />, {
    defaultButton: true,
    title: '供应商额度',
    width: '75%',
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel: (a, b) => {
    }
  });


}

const saveData = () => {
  return insThis.voinfo.saveData();
}

const saveWithoutValidate = () => {
  return insThis.voinfo.saveWithoutValidate();
}
/** 承租人编号 */
const getCustId = () => {
  return insThis.voinfo.getValue("custId");
}
/** 实控人编号 */
const getActualControllerId = () => {
  return insThis.voinfo.getValue("actualControllerId");
}

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="payapply-PayApplyBasicInfo"
        params={{
          contractId: props.contractId,
          payId: props.payId,
          stage: props.stage,
        }}
        formReady={formReady}
        dataReady={dataReady}
        reading={props.readOnly}
        saveMessageEnable={false}
        contextPath={"after"}
      />
    </div>
  )
}

defineExpose({
  saveData,
  saveWithoutValidate,
  getCustId,
  getActualControllerId
})
</script>
