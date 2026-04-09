<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeOnhireNoticeList from './RentPlan/ContractAssetChangeOnhireNoticeList';
import ContractAssetChangeBeforeBenefitInfo from './RentPlan/ContractAssetChangeBeforeBenefitInfo';
import ContractAssetChangeAfterBenefitInfo from './RentPlan/ContractAssetChangeAfterBenefitInfo';
import ContractAssetChangeBeforeRentList from './RentPlan/ContractAssetChangeBeforeRentList';
import ContractAssetChangeAfterRentList from './RentPlan/ContractAssetChangeAfterRentList';
import ContractAssetChangeBeforeFundList from './RentPlan/ContractAssetChangeBeforeFundList';
import ContractAssetChangeAfterFundList from './RentPlan/ContractAssetChangeAfterFundList';
import ContractAssetChangeConditionInfo from './RentPlan/ContractAssetChangeConditionInfo';
import ContractAssetChangeStartDateChangeInfo from './RentPlan/ContractAssetChangeStartDateChangeInfo';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'businessId', 'changeContentDetailInfo', 'readOnly', 'baseInfoRef','getSubRegionComponent']);

const _this = getCurrentInstance().proxy;
const attrs = useAttrs();
const contractAssetChangeConditionInfoRef = ref(); // 租赁条件

const contractAssetChangeOnhireNoticeListRef = ref(); // 起租通知书

const contractAssetChangeStartDateChangeInfoRef = ref(); // 起租日信息

const contractAssetChangeAfterBenefitInfoRef = ref(); // 变更后收益指标

const contractAssetChangeAfterRentListRef = ref(); // 变更后租金计划

const contractAssetChangeAfterFundListRef = ref(); // 变更后资金收付计划

// 租金测算
const rentTest = () => {
  // 判断 起租日信息 是否可校验通过
  Promise.all([
    contractAssetChangeStartDateChangeInfoRef.value.voInfoValidate(), // 起租日信息
  ]).then((res) => {
    console.log(res);
    const newRes = [...new Set(res)];
    if (newRes.length === 1 && newRes[0] === 'success') rentTestData();
  }).catch((error) => {
    console.log(error);
  });
}

// 租金测算 数据处理
const rentTestData = () => {
  _this.$openLoading();
  const d = {
    contractApplyId: props.contractApplyId,
    newContractApplyId: props.newContractApplyId,
    quotationInfo: {
      baseInfo: {
        actualStartDate: contractAssetChangeStartDateChangeInfoRef.value._this.voInfo.getValue('actualStartDate'),
      }
    }
  };
  const changeContentDetailD = props.changeContentDetailInfo.getData(); // 变更选项上的数据
  const contentList = props.changeContentDetailInfo.getValue('changeContent'); //  变更选项 变更内容 key
  const conditionInfoData = contractAssetChangeConditionInfoRef.value._this.voInfo.getData(); // 租赁条件数据
  rentTestAjax({ ...d, ...changeContentDetailD, ...{ contentList }, ...conditionInfoData });
}

// 租金测算 接口
const rentTestAjax = (d) => {
  _this.$rest.post('/quot/contractAssetChangeQuot', d, null, 'after').then((res) => {
    if (res.code === '00000000') {
      // 刷新 附件列表
      const contractAssetChangeSimpleDocListItemList = props.getSubRegionComponent('ContractAssetChangeDocList');
      if (contractAssetChangeSimpleDocListItemList) contractAssetChangeSimpleDocListItemList.refresh();
      // 刷新 租赁条件
      contractAssetChangeConditionInfoRef.value._this.voInfo.refresh();
      // 刷新 起租日信息
      contractAssetChangeStartDateChangeInfoRef.value._this.voInfo.refresh();
      // 刷新 变更后收益指标 
      contractAssetChangeAfterBenefitInfoRef.value._this.voInfo.refresh();
      // 刷新 变更后租金计划
      contractAssetChangeAfterRentListRef.value._this.voInfo.refresh();
      // 刷新 变更后资金收付计划
      contractAssetChangeAfterFundListRef.value._this.voInfo.refresh();
      if(res.data.changeRentVerificated){
        const rentList = res.data.rentList.join('、');
        _this.$Message.success('测算成功,但是第'+rentList+'期变更后的计划租金/本金/利息小于已核销的租金/本金/利息，请关注！');
      }else{
        _this.$Message.success('测算成功！');
      }
    } else {
      _this.$Message.error(res.msg);
    }
    _this.$closeLoading();
  }).catch(e => {
    _this.$closeLoading();
    _this.$Message.error(e.message);
  });
}

const render = () => {
  return (
    <div class="contractAssetChangeChangeOption">
      <div style={{paddingTop: '20px', margin: '0 12px', alignItems: 'center', top: 0, display: props.readOnly ? 'none' : 'flex', position:'sticky', background:'#FFFFFF',paddingBottom:'10px',zIndex:15}}>
        <Button type="primary" onClick={rentTest}>租金测算</Button>
      </div>
      <Fieldset legend={'租赁条件'} showArrow={true}>
        <Row>
          <Col span={24}>
            <ContractAssetChangeConditionInfo ref={contractAssetChangeConditionInfoRef} contractApplyId={props.contractApplyId} />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'起租日信息'} showArrow={true}>
        <Row>
          <Col span={24}>
            <ContractAssetChangeStartDateChangeInfo changeContentDetailInfo={props.changeContentDetailInfo} readOnly={props.readOnly} ref={contractAssetChangeStartDateChangeInfoRef} businessId={props.businessId} />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'起租通知书'} showArrow={true}>
        <Row>
          <Col span={24}>
            <ContractAssetChangeOnhireNoticeList ref={contractAssetChangeOnhireNoticeListRef} startDateChangeInfoRef={contractAssetChangeStartDateChangeInfoRef} baseInfoRef={props.baseInfoRef} readOnly={props.readOnly} />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'收益指标'} showArrow={true}>
        <Row>
          <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前收益指标</div>
            <ContractAssetChangeBeforeBenefitInfo contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后收益指标</div>
            <ContractAssetChangeAfterBenefitInfo ref={contractAssetChangeAfterBenefitInfoRef} newContractApplyId={props.newContractApplyId} />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'租金计划'} showArrow={true}>
        <Row>
          <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前租金计划</div>
            <ContractAssetChangeBeforeRentList afterRentListRef={contractAssetChangeAfterRentListRef} contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后租金计划</div>
            <ContractAssetChangeAfterRentList ref={contractAssetChangeAfterRentListRef} newContractApplyId={props.newContractApplyId} />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'资金收付计划'} showArrow={true}>
        <Row>
          <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前资金收付计划</div>
            <ContractAssetChangeBeforeFundList afterFundListRef={contractAssetChangeAfterFundListRef} contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后资金收付计划</div>
            <ContractAssetChangeAfterFundList ref={contractAssetChangeAfterFundListRef} newContractApplyId={props.newContractApplyId} />
          </Col>
        </Row>
      </Fieldset>
    </div>
  )
}

defineExpose({
  contractAssetChangeStartDateChangeInfoRef,
  contractAssetChangeOnhireNoticeListRef
})

</script>

<style lang='less'>
.contractAssetChangeChangeOption {
  .rTitle {
    background: #E8F3FF;
    padding-left: 8px;
    height: 38px;
    display: flex;
    align-items: center;
  }
  .colLeft {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    margin-top: 10px;
  }
  .colRight {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    border-left-color: transparent;
    margin-top: 10px;
  }
  .testIcon {
    font-size: 22px;
    color: #0f56d5;
    margin-left: 10px;
  }
}
</style>
