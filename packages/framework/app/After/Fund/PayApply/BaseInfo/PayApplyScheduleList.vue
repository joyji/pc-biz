<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import { DataTable } from "@amix/components";
import OverdueContractList from "./OverdueContractList.vue";
import { useAppStore } from '@/stores/app'
let _this = getCurrentInstance().proxy;
let insThis = {}
let insInfo = {}

const props = defineProps(['contractApplyId', 'contractId', 'stage', 'payId', 'readOnly']);

const store = useAppStore();

const state = reactive({});
const infoReady = (voinfo) => {
  insInfo.voinfo = voinfo;
  voinfo.setItemTemplate('repaymentCustName', (text) => {
    return (<div style={{ height: '44px', marginTop: '5px' }}><span>{text}</span><span style={{ color: 'red', fontWeight: 700 }}>{voinfo.getValue('remark')}</span></div>)
  })
}
const formReady = (voList) => {
  insThis.voList = voList;
  const contractId = props.contractId;

  _this.$rest.get(`/fund/payapply/ifOverdue/${contractId}`,{}, null, 'after').then((res) => {
    if (res.code === '00000000') {
      const result = res.data;
      console.log('result-===', result)
      insThis.voList.addButton([
        {
          name: '资金收付明细',
          type: 'primary',
          onClick: openScheduleDetail
        },
        {
          name: '查看逾期合同',
          type: 'primary',
          style: {display: result === 'Y'? '' : 'none'},
          onClick: viewOverdueContract
        },
      ]);
    } else {
      _this.$Message.error('还款对象逾期信息查询失败');
    }
  }).catch(e=>{
  });

  insThis.voList.setColumnTemplate("warnMessage", (text, record, i) => {
    if (text) {
      return (
        <span style="color: red">
          {text}
        </span>
      )
    }
  })
  

  insThis.voList.setColumnWidth(['seqNo'],'40px')
  insThis.voList.setColumnWidth(['verificationStatus','isEarlyDeduct','deductRemark'],'70px')
  insThis.voList.setColumnWidth(['financingSeqNo'],'110px')
  insThis.voList.setColumnWidth(['scheduleAmt'],'100px')
  insThis.voList.setColumnWidth(['actualPayamt','banlanceAmt'],'80px')
 
  insThis.voList.setColFixed(['capitalScheduleType', 'seqNo'], 'left')
}

const openScheduleDetail = () => {
  _this.$openModal(
    <DataTable
      dataFormId="contractledger-FundFundRecieved"
      contextPath="after"
      enableTotal
      params={{ contractId: props.contractId, contractApplyId: props.contractApplyId, contractStage: props.stage }}
    />, {
    defaultButton: false,
    title: '资金收付明细',
    width: '80%',
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel: (a, b) => {
    }
  });
}

const viewOverdueContract = () => {
  const repaymentCustId = insInfo.voinfo.getValue("repaymentCustId");
  const activeTabId = store.activeTabId;
  _this.$openModal(
      <OverdueContractList repaymentCustId={repaymentCustId} />, {
        defaultButton: false,
        title: '查看逾期合同',
        width: '80%',
        getContainer: () => document.getElementById(activeTabId),
        onOk: (modal, component, btn) => {
          modal.close();
        },
        onCancel: (a, b) => {
        }
      });
}

const _render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="payapply-PayApplyContractInfo"
        formReady={infoReady}
        params={{
          contractId: props.contractId,
          stage: props.stage,
        }}
        contextPath={"after"}
      />
      <DataTable
        dataFormId="payapply-PayApplyScheduleList"
        formReady={formReady}
        closeSelection={true}
        params={{
          contractId: props.contractId,
          stage: props.stage,
        }}
        contextPath={"after"}
        pageSize={0}
        scroll={{y:420}}
        enableTotal
      />
    </div>
  )
}
</script>
