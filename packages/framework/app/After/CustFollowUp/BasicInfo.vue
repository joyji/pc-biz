<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import ActualControlList from './ActualControlList';
import SubsistContractList from './SubsistContractList';
import FollowUpBasicInfo from './FollowUpBasicInfo';
import BusinessSituationInfo from './BusinessSituationInfo';
import LeaseEquipInfo from './LeaseEquipInfo';
import GuarantorList from './GuarantorList';
import ImportantMatterInfo from './ImportantMatterInfo';
import { openCustDetailPage } from '@/hooks/useAfterApiHook';

const props = defineProps(["data", "param", 'readOnly']);
const _this = getCurrentInstance().proxy;
const followUpBasicInfoRef = ref(null);
const businessSituationInfoRef = ref(null);
const leaseEquipInfoRef = ref(null);
const guarantorListRef = ref(null);
const importantMatterInfoRef = ref(null);

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  const custId = _this.voinfo.getValue('custId');
  const isPmStart = _this.voinfo.getValue('isPmStart');
  if (props.readOnly || (custId != null && isPmStart !== 'Y')) {
    _this.voinfo.setItemTemplate('custName', (text, record, i) => {
      return (
        <a onClick={() => openCustDetailPage(_this, _this.voinfo.getValue("custId"), true)}>{text}</a>
      )
    });
  }
};

const dataReady = async () => {
  const custId = _this.voinfo.getValue('custId');
  const isPmStart = _this.voinfo.getValue('isPmStart');
  if (!props.readOnly && (custId == null || isPmStart === 'Y')) {
    _this.voinfo.setItemSuffix('custName', () => {
      return <DataTablePicker params={{ pmId: props.param.projectManager }}
        dataFormId="custfollowup-CustFollowUpSelectList"
        pageSize={10}
        contextPath="after"
        title='选择客户'
        onOk={(e, row) => {
          if (row) {
            _this.voinfo.setData({
              custId: row.custId,
              custName: row.custName,
              custCertificateNo: row.custCertificateNo
            })
            nextTick(() => {
              _this.voinfo.saveData().then((res) => {
                _this.$refresh(props.param.__id);
              }).catch((e) => {
                _this.$Message.error(e.message)
              });
            })
          }
        }}
      />
    });
  }
}

const tableRefresh = () => {
  _this.voinfo.refresh();
};

const handleSaveAll = (callback, isNoValidate) => {
  Promise.all([
    followUpBasicInfoRef.value.handleSave(isNoValidate),
    businessSituationInfoRef.value.handleSave(isNoValidate),
    leaseEquipInfoRef.value.handleSave(isNoValidate),
    guarantorListRef.value.handleSave(isNoValidate),
    importantMatterInfoRef.value.handleSave(isNoValidate),
  ]).then((ret) => {
    callback && callback();
    _this.$Message.success("保存成功");
  }).catch((e) => {
    console.log(e)
    // _this.$Message.error("请完善信息后提交！");
  });
}

const handleCheckAllData = (callback) => {
  return new Promise((resolve, reject) => {
    Promise.all([
      followUpBasicInfoRef.value.handleValidate(),
      businessSituationInfoRef.value.handleValidate(),
      leaseEquipInfoRef.value.handleValidate(),
      guarantorListRef.value.handleValidate(),
      importantMatterInfoRef.value.handleValidate(),
    ]).then((ret) => {
      resolve && resolve(ret);
    }).catch((e) => {
      console.log(e)
      reject && reject(e);
    });
  });
}

const viewCust = (record) => {
  _this.$Message.error("查看客户详情，后续调用客户模块页面");
}

const render = () => {
  return (
    <div>
      <div style={{ color: 'red', fontWeight: 'bold', margin: '20px 20px 0px 30px', display: props.param.startType === 'Auto' ? '' : 'none' }}>{'以下敞口为上一年度统计结果。'}</div>
      <DetailInfo dataFormId="custfollowup-CustBasicInfo"
        params={{ id: props.param.id }}
        contextPath="after"
        formReady={formReady}
        dataReady={dataReady} />
      <Fieldset legend={"实控人信息"} showArrow={true}>
        <ActualControlList param={props.param}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"存续合同"} showArrow={true}>
        <SubsistContractList param={props.param}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"回访基本信息"} showArrow={true}>
        <FollowUpBasicInfo param={props.param}
          ref={followUpBasicInfoRef}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"经营情况"} showArrow={true}>
        <BusinessSituationInfo param={props.param}
          ref={businessSituationInfoRef}
          taskKey={_this.param.workflowTask.taskDefKey}
          saveMessageEnable={false}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"租赁物"} showArrow={true}>
        <LeaseEquipInfo param={props.param}
          ref={leaseEquipInfoRef}
          saveMessageEnable={false}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"担保方"} showArrow={true}>
        <GuarantorList param={props.param}
          ref={guarantorListRef}
          saveMessageEnable={false}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
      <Fieldset legend={"重要事项"} showArrow={true}>
        <ImportantMatterInfo param={props.param}
          ref={importantMatterInfoRef}
          taskKey={_this.param.workflowTask.taskDefKey}
          readOnly={props.readOnly} />
      </Fieldset>
    </div>
  );
};
defineExpose({ handleSaveAll, handleCheckAllData });
</script>
