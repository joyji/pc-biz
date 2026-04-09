<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import PayApplyFinancingInfo from './PayApplyFinancingInfo.vue';

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(['contractId', 'stage', 'payId', 'taskDefKey', 'readOnly']);

const state = reactive({ loading: false });

const formReadyInfo = (voInfo) => {
  insThis.voInfo = voInfo;
  state.loading = true;
}

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: '编辑',
      type: 'primary',
      disabled: props.readOnly || (props.taskDefKey !== 'PayApplyFlow_02' && props.taskDefKey !== 'PayApplyFlow_00' && props.taskDefKey !== 'PayApplyFlow_01' && props.taskDefKey !== 'PayApplyFlow_01-1' && props.taskDefKey !== 'PayApplyFlow_05'),
      onClick: edit,
    },
  ]);

  //需要换行的特殊字符
  const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  const styleObj={ width: '230px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };
  insThis.voList.setColumnWidth(['paymentTerms'],'230px');
  //处理toolTip换行
  insThis.voList.setColumnTemplate('paymentTerms', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
      <AutoTooltip title={text} overlayStyle={{whiteSpace:'pre-wrap'}}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    );
  });
  
  insThis.voList.setColumnWidth(['seqNo'],'40px')
  insThis.voList.setColumnWidth(['isThisPay','payAmt','actualPayDate','paymentBatchNo','paymentSerialNo','capitalScheduleId'],'90px')
  insThis.voList.setColumnWidth(['capitalScheduleType','scheduleStatus','verificationStatus','scheduleAmt','earlyDeductAmt','settleMode','counterAccountProvince','counterAccountCity','remark'],'70px')

  insThis.voList.setColFixed([ 'isThisPay','seqNo','capitalScheduleType'], 'left')
}

const dataReady = (voList) => {
  insThis.voList = voList;
}

const edit = () => {
  const row = insThis.voList.getSelectedRow();
  if (!row) {
    _this.$Message.warn('请选择一条数据！');
    return;
  }

  if (row.verificationStatus === 'Verificationed') {
    _this.$Message.error('该笔设备款已投放，不可再次投放！');
    return;
  }

  const rows = insThis.voList.getData();
  _this.$openModal(
    <PayApplyFinancingInfo
      capitalScheduleId={row.capitalScheduleId}
      payDetailId={row.payDetailId}
      stage={props.stage}
      payId={props.payId}
      contractId={props.contractId}
      taskDefKey={props.taskDefKey}
      readOnly={props.readOnly}
    />,
    {
      defaultButton: true,
      title: '编辑投放计划',
      width: '80%',
      refresh: tableRefresh,
      onOk: (modal, component, btn) => {
        const editData = component.getData();
        if (editData.isThisPay === 'Y') {
          // 判断前面编号的设备款若为未付款，且“是否本次投放=否”，则此项不能选为是，并弹出提示：请按设备款期项顺序进行投放！
          const before = rows.find((item) => item.seqNo < editData.seqNo && item.verificationStatus !== 'Verificationed' && item.isThisPay === 'N');
          if (before) {
            _this.$Message.error('存在该笔设备款期项前未投放的设备款，请按设备款期项顺序进行投放！');
            btn.setLoading(false);
            return;
          }
        }
        if (editData.isThisPay === 'N') {
          // 当编辑此项为“否“时，判断存在后面编号的设备款中存在为”是“的，则需将后续的设备款都置为否。
          const after = rows.find((item) => item.seqNo > editData.seqNo && item.isThisPay === 'Y');
          if (after) {
            _this.$Message.error('存在该笔设备款期项后标记本次投放的设备款，请按设备款期项顺序进行投放！');
            btn.setLoading(false);
            return;
          }
        }

        component.save().then((data) => {
          tableRefresh();
          insThis.voInfo.refresh();
          modal.close();
        }).catch((e) => {
          btn.setLoading(false);
        });
      },
      onCancel: (a, b) => { },
    }
  );
}

const tableRefresh = () => {
  insThis.voList.refresh();
}

const _render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="payapply-PayApplyFinancingSummary"
        formReady={formReadyInfo}
        params={{
          contractId: props.contractId,
          payId: props.payId,
          stage: props.stage,
        }}
        contextPath={"after"}
      />
      {state.loading && (
        <DataTable
          dataFormId="payapply-PayApplyFinancingList"
          formReady={formReady}
          dataReady={dataReady}
          params={{
            contractId: props.contractId,
            payId: props.payId,
            stage: props.stage,
          }}
          contextPath={"after"}
          pageSize={0}
          enableTotal
          scroll={{y:420}}
        />
      )}
    </div>
  )
}
</script>
