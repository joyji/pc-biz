<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Upload } from '@amix/components';
import ContractAssetChangeBeforeConditionInfo from './RentPlan/ContractAssetChangeBeforeConditionInfo';
import ContractAssetChangeAfterConditionInfo from './RentPlan/ContractAssetChangeAfterConditionInfo';
import ContractAssetTermChangeInfo from './RentPlan/ContractAssetTermChangeInfo';
import ContractAssetChangeOnhireNoticeList from './RentPlan/ContractAssetChangeOnhireNoticeList';
import ContractAssetChangeBeforeBenefitInfo from './RentPlan/ContractAssetChangeBeforeBenefitInfo';
import ContractAssetChangeAfterBenefitInfo from './RentPlan/ContractAssetChangeAfterBenefitInfo';
import ContractAssetChangeBeforeRentList from './RentPlan/ContractAssetChangeBeforeRentList';
import ContractAssetChangeAfterRentList from './RentPlan/ContractAssetChangeAfterRentList';
import ContractAssetChangeBeforeFundList from './RentPlan/ContractAssetChangeBeforeFundList';
import ContractAssetChangeAfterFundList from './RentPlan/ContractAssetChangeAfterFundList';
import ContractAssetChangeAfterFundListEdit from './RentPlan/ContractAssetChangeAfterFundListEdit';
import ContractAssetOperationInfo from './RentPlan/ContractAssetOperationInfo';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'businessId', 'setStartDateV', 'changeContentDetailInfo', 'readOnly', 'baseInfoRef','getSubRegionComponent']);

const _this = getCurrentInstance().proxy;
const attrs = useAttrs();
const state = reactive({
  isShowNoticeList: false,
  importD: {},
});

const contractAssetChangeBeforeConditionInfoRef = ref(); // 变更前租赁条件

const contractAssetChangeAfterConditionInfoRef = ref(); // 变更后租赁条件

const contractAssetTermChangeInfoRef = ref(); // 变更信息

const contractAssetChangeAfterBenefitInfoRef = ref(); // 变更后收益指标

const contractAssetChangeBeforeRentListRef = ref(); // 变更前租金计划

const contractAssetChangeAfterRentListRef = ref(); // 变更后租金计划

const contractAssetChangeBeforeFundListRef = ref(); // 变更前资金收付计划

const contractAssetChangeAfterFundListRef = ref(); // 变更后资金收付计划

const contractAssetChangeOnhireNoticeListRef = ref(); // 起租通知书

// 变更后资金收付计划 修改
const afterFundListEdit = () => {
  const afterFundVoInfo = contractAssetChangeAfterFundListRef.value._this.voInfo;
  const row = afterFundVoInfo.getSelectedRows();
  if (!row.length) {
    _this.$Message.warn('请选择一条数据！');
  } else {
    // 款项名称为“承租人保证金返还 feetype17”、“第三方保证金返还 feetype19”
    // 未发生核销/部分核销 即 已收付金额:actualPayamt 为0
    const names = ['feetype17', 'feetype19'];
    if (names.includes(row[0].capitalScheduleType) && row[0].actualPayamt === 0) {
      openFundInfoEdit(row[0])
    } else {
      _this.$Message.error('仅可修改保证金返还款项的收付款人及其银行账号信息！')
    }
  }
}

// 打开变更后资金收付计划 修改弹窗
const openFundInfoEdit = (row) => {
  _this.$openModal(<ContractAssetChangeAfterFundListEdit baseInfoRef={props.baseInfoRef} newContractApplyId={props.newContractApplyId} row={row} />, {
    defaultButton: true,
    title: '修改-变更后资金收付计划',
    width: '800px',
    onOk: (modal, component, btn) => {
      component.save().then(data => {
        const afterFundVoInfo = contractAssetChangeAfterFundListRef.value._this.voInfo;
        afterFundVoInfo && afterFundVoInfo.refresh();
        modal.close();
      }).catch(e => {
        btn.setLoading(false);
      });
    },
    onCancel: (a, b) => {
    }
  });
}

const operationInfo = () => {
  _this.$openModal(<ContractAssetOperationInfo />, {
    defaultButton: false,
    title: '操作说明',
    width: '980px',
  });
}

// 是否显示 起租通知书 
const noticeListChange = (t) => {
  state.isShowNoticeList = t;
  contractAssetChangeOnhireNoticeListRef.value && contractAssetChangeOnhireNoticeListRef.value.setIsShow();
}

// 租金测算
const rentTest = () => {
  let isNeedAfterRentValid = false;
  // 变更后租赁条件 voInfo
  const afterConditionInfoVoInfo = contractAssetChangeAfterConditionInfoRef.value._this.voInfo;
  // 变更后租赁条件 是否标准测算的值
  const standardCalculateV = afterConditionInfoVoInfo.getValue('standardCalculate');
  // 变更后租赁条件 租金计期方式的值
  const whetherEqualPeriodV = afterConditionInfoVoInfo.getValue('whetherEqualPeriod');
  // 租金计算方式 interestCalcMethod 等额本金：rent_calc_type.1 等额租金：rent_calc_type.2 确定租金：rent_calc_type.3 确定本金：rent_calc_type.4
  const interestCalcMethodV = afterConditionInfoVoInfo.getValue('interestCalcMethod');
  // 标准+等额与租金计划表无需联动，反之联动
  if (!(
    standardCalculateV === 'quotation_type.1' && 
    (['rent_calc_type.1', 'rent_calc_type.2'].indexOf(interestCalcMethodV) > -1)
  ))  isNeedAfterRentValid = true;
  const funcs = [
    contractAssetChangeAfterConditionInfoRef.value.voInfoValidate(), // 变更后租赁条件
    contractAssetTermChangeInfoRef.value.voInfoValidate(), // 变更信息
  ];
  // 判断 变更后租赁条件 变更信息是否可校验通过
  if (isNeedAfterRentValid) funcs.push(contractAssetChangeAfterRentListRef.value.voInfoValidate())
  const changeStartDateTextV = props.changeContentDetailInfo.getValue('changeStartDateText');
  // 变更起始日 changeStartDateText
  if (!changeStartDateTextV) props.changeContentDetailInfo.validateItem('changeStartDateText');
  // console.log(isNeedAfterRentValid, funcs, 'isNeedAfterRentValid')
  changeStartDateTextV && Promise.all(funcs).then((res) => {
    const newRes = [...new Set(res)];
    // console.log(newRes, res, 'wee')
    if (newRes.length === 1 && newRes[0] === 'success') rentTestData();
  }).catch((error) => {
    console.log(error);
  });
}

// 进行四舍五入 有小数保留小数
const roundedNum = (v, i) => {
  const nv = Number(v)
  if (nv < 0) return Number('-' + Math.round(-nv * Math.pow(10, i)) / Math.pow(10, i))
  return Math.round(nv * Math.pow(10, i)) / Math.pow(10, i)
}

// 租金测算 数据处理
const rentTestData = () => {
  _this.$openLoading();
  const afterConditionData = contractAssetChangeAfterConditionInfoRef.value._this.voInfo.getData(); // 变更后租赁条件 数据
  const termChangeData = contractAssetTermChangeInfoRef.value._this.voInfo.getData(); // 变更信息 数据
  const afterRentData = contractAssetChangeAfterRentListRef.value._this.voInfo.getData(); // 变更后租金计划 数据
  const d = {
    contractApplyId: props.contractApplyId,
    newContractApplyId: props.newContractApplyId,
    isStandardCalculate: contractAssetChangeAfterConditionInfoRef.value._this.voInfo.getValue('standardCalculate'),
    quotationInfo: {
      baseInfo: {},
      rentPlan: [],
      silverPaymentList: [],
    },
    assetChangeFeeList: [],
  };
  d.quotationInfo.baseInfo.interestRateType = afterConditionData.interestRateType || null; // 利率表现方式
  d.quotationInfo.baseInfo.whetherEqualPeriod = afterConditionData.whetherEqualPeriod === 'equal_period.0'; // 租金计期方式 等期：equal_period.0 不等期：equal_period.1
  d.quotationInfo.baseInfo.interestCalcMethod = afterConditionData.interestCalcMethod || null; // 租金计算方式
  d.quotationInfo.baseInfo.interestCalcUnit = afterConditionData.interestCalcUnit || null; // 计息方式
  if (afterConditionData.equalRent) d.quotationInfo.baseInfo.equalRent = afterConditionData.equalRent; // 每期租金
  if (afterConditionData.yearRate) d.quotationInfo.baseInfo.yearRateList = [{ rentList: 0, yearRate: afterConditionData.yearRate * 100 }];
  // 21结尾的都放到afterConditionData里
  // 筛选出21结尾的
  const afterConditionDataFeeType = Object.keys(afterConditionData).filter(item => item.slice(0, 7) === 'feetype');
  afterConditionDataFeeType && afterConditionDataFeeType.forEach(item => {
    const arr = {};
    arr.feeType = item;
    arr.planMoney = afterConditionData[item];
    arr.planDate = '';
    d.assetChangeFeeList.push(arr);
  });
  // 租金计划
  let ATValid = false;
  let ATValidK = 1;
  let ATValidName = '';
  afterRentData.forEach(item => {
    const arr1 = {};
    const arr2 = {};
    if (item.equalRent) arr1.equalRent = item.equalRent; // 每期租金
    if (item.rentList) {
      arr1.rentList = item.rentList; // 期项
      if(item.receivedSilverAmt && item.remainingTerm){
          arr2.rentList = item.rentList; // 银票期项
          arr2.receivedSilverAmount = item.receivedSilverAmt; // 收到银票金额
          arr2.remainingTerm = item.remainingTerm; // 剩余期限(月)
      }
      if (!ATValid && !item.receivedSilverAmt && item.remainingTerm > 0) ATValidName = '收到银票金额';
      if (!ATValid && item.receivedSilverAmt && !item.remainingTerm) ATValidName = '剩余期限(月)';
      if (!ATValid && (!item.receivedSilverAmt && item.remainingTerm > 0) || (item.receivedSilverAmt && !item.remainingTerm)) {
        ATValid = true;
        ATValidK = item.rentList;
      }
    }
    if (item.planDate) arr1.planDate = item.planDate; // 计划日期
    if (
      afterConditionData.standardCalculate === 'quotation_type.2' || 
      afterConditionData.interestCalcMethod === 'rent_calc_type.3'
    ) arr1.rent = roundedNum(item.rent || 0, 2); // 租金 非标或者标准自定义租金才需要这个
    if (
      afterConditionData.standardCalculate === 'quotation_type.2' || 
      afterConditionData.interestCalcMethod === 'rent_calc_type.4'
    ) arr1.corpus =  roundedNum(item.corpus || 0, 2); // 本金 非标或者标准自定义本金才需要这个
    if (afterConditionData.standardCalculate === 'quotation_type.2') arr1.interest =  roundedNum(item.interest || 0, 2); // 利息 非标才需要这个
    if (Object.keys(arr1).length) d.quotationInfo.rentPlan.push(arr1);
    if (Object.keys(arr2).length) d.quotationInfo.silverPaymentList.push(arr2);
  });
  const changeContentDetailD = props.changeContentDetailInfo.getData(); // 变更选项上的数据
  const contentList = props.changeContentDetailInfo.getValue('changeContent'); //  变更选项 变更内容 key
  const endD = { ...d, ...afterConditionData, ...termChangeData, ...changeContentDetailD, ...{ contentList } };
  if (ATValid) {
    _this.$closeLoading();
    _this.$Message.error('第' + ATValidK + '期租金的【' + ATValidName + '】未录入，请检查!');
    ATValid = false;
  } else {
    rentTestAjax(endD);
  }
}

// 租金测算 接口
const rentTestAjax = (d) => {
  _this.$rest.post('/quot/contractAssetChangeQuot', d, null, 'after').then((res) => {
    if (res.code === '00000000') {
      // 刷新 附件列表
      const contractAssetChangeSimpleDocListItemList = props.getSubRegionComponent('ContractAssetChangeDocList');
      if (contractAssetChangeSimpleDocListItemList) contractAssetChangeSimpleDocListItemList.refresh();
      // 刷新 变更后租赁条件
      contractAssetChangeAfterConditionInfoRef.value._this.voInfo.refresh();
      // 刷新 变更信息
      contractAssetTermChangeInfoRef.value._this.voInfo.refresh();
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

// 导入租金计划
const importRentList = () => {
  // 变更起始日 changeStartDateText
  const changeStartDateTextV = props.changeContentDetailInfo.getValue('changeStartDateText');
  if (!changeStartDateTextV) {
    props.changeContentDetailInfo.validateItem('changeStartDateText');
    _this.$Message.error('请输入变更起始日！')
  }
  changeStartDateTextV && contractAssetChangeAfterConditionInfoRef.value._this?.voInfo.validate(error => {
    if (error?.errorFields?.length) {
      _this.$Message.error('请检查变更后租赁条件的填写是否正确！')
    } else {
      const afterConditionData = contractAssetChangeAfterConditionInfoRef.value._this.voInfo.getData(); // 变更后租赁条件 数据
      const termChangeData = contractAssetTermChangeInfoRef.value._this.voInfo.getData(); // 变更信息 数据
      const d = {
        contractApplyId: props.contractApplyId,
        newContractApplyId: props.newContractApplyId,
        isStandardCalculate: contractAssetChangeAfterConditionInfoRef.value._this.voInfo.getValue('standardCalculate'),
        quotationInfo: {
          baseInfo: {},
        },
        assetChangeFeeList: [],
      };
      d.quotationInfo.baseInfo.interestRateType = afterConditionData.interestRateType || null; // 利率表现方式
      d.quotationInfo.baseInfo.whetherEqualPeriod = afterConditionData.whetherEqualPeriod === 'equal_period.0'; // 租金计期方式 等期：equal_period.0 不等期：equal_period.1
      d.quotationInfo.baseInfo.interestCalcMethod = afterConditionData.interestCalcMethod || null; // 租金计算方式
      d.quotationInfo.baseInfo.interestCalcUnit = afterConditionData.interestCalcUnit || null; // 计息方式
      if (afterConditionData.equalRent) d.quotationInfo.baseInfo.equalRent = afterConditionData.equalRent; // 每期租金
      if (afterConditionData.yearRate) d.quotationInfo.baseInfo.yearRateList = [{ rentList: 0, yearRate: afterConditionData.yearRate * 100 }];
      // 21结尾的都放到afterConditionData里
      // 筛选出21结尾的
      const afterConditionDataFeeType = Object.keys(afterConditionData).filter(item => item.slice(0, 7) === 'feetype');
      afterConditionDataFeeType && afterConditionDataFeeType.forEach(item => {
        const arr = {};
        arr.feeType = item;
        arr.planMoney = afterConditionData[item];
        arr.planDate = '';
        d.assetChangeFeeList.push(arr);
      });
      const changeContentDetailD = props.changeContentDetailInfo.getData(); // 变更选项上的数据
      const contentList = props.changeContentDetailInfo.getValue('changeContent'); //  变更选项 变更内容 key
      const endD = { ...d, ...afterConditionData, ...termChangeData, ...changeContentDetailD, ...{ contentList } };
      state.importD = {
        contractAssetChangeQuotationDTO: JSON.stringify(endD),
      }
      _this.getInstance().$el.children[0].children[0].children[0].children[0].click()
    }
  });
}

// 租金计划导入回调
const importCallback = (status, res) => {
  _this.$openLoading('导入中...');
}

const onSuccess = (d) => {
  _this.$closeLoading();
  if (d.code === '00000000') {
    if(d.data.changeRentVerificated){
        const rentList = d.data.rentList.join('、');
        _this.$Message.success('租金计划表导入成功,但是第'+rentList+'期的租金/本金/利息小于已核销的租金/本金/利息，请关注！');
      }else{
        _this.$Message.success('租金计划表导入成功！');
      }
    
    // 刷新 附件列表
    const contractAssetChangeSimpleDocListItemList = props.getSubRegionComponent('ContractAssetChangeDocList');
    if (contractAssetChangeSimpleDocListItemList) contractAssetChangeSimpleDocListItemList.refresh();
    // 刷新 变更后租赁条件
    contractAssetChangeAfterConditionInfoRef.value._this.voInfo.refresh();
    // 刷新 变更信息
    contractAssetTermChangeInfoRef.value._this.voInfo.refresh();
    // 刷新 变更后收益指标
    contractAssetChangeAfterBenefitInfoRef.value._this.voInfo.refresh();
    // 刷新 变更后租金计划
    contractAssetChangeAfterRentListRef.value._this.voInfo.refresh();
    // 刷新 变更后资金收付计划
    contractAssetChangeAfterFundListRef.value._this.voInfo.refresh();
  } else {
    _this.$Message.error(d.msg);
  }
}

const didMount = ({getInstance}) => {
  _this.getInstance = getInstance
}

// 下载模版
const downModel = () => {
  _this.$openLoading();
  _this.$rest.download(`/assetchange/downloadQuotTemplate`, 'get', {}, undefined, 'default', 'after').then(res => {
    _this.$closeLoading()
  });
}

const render = () => {
  return (
    <div class="contractAssetChangeChangeOption">
      <div style={{paddingTop: '20px', margin: '0 12px', alignItems: 'center', top: 0, display: props.readOnly ? 'none' : 'flex', position:'sticky', background:'#FFFFFF',paddingBottom:'10px',zIndex:15}}>
        <Button type="primary" onClick={rentTest}>租金测算</Button>
        <Button type="primary" onClick={importRentList} style={{margin: '0 10px'}}>导入租金计划</Button>
        <Upload
          didMount={didMount}
          name='导入租金计划'
          action={'/quot/quotImport'}
          data={state.importD}
          style={{display:'none'}}
          classType={'primary'}
          customDocumentSuffix={['.xlsx']}
          onSuccess={onSuccess}
          onChange={importCallback}
        />
        <Button type="default" onClick={downModel}>下载模版</Button>
        {/* <Icon type="Icon-Message-Doubt-2-Medium2" class={'testIcon'} onClick={operationInfo} /> */}
      </div>
      <Fieldset legend={'租金测算'} showArrow={true}>
        <Row>
          <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前租赁条件</div>
            <ContractAssetChangeBeforeConditionInfo afterConditionInfoRef={contractAssetChangeAfterConditionInfoRef} ref={contractAssetChangeBeforeConditionInfoRef} contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后租赁条件</div>
            <ContractAssetChangeAfterConditionInfo
              ref={contractAssetChangeAfterConditionInfoRef}
              readOnly={props.readOnly}
              beforeConditionInfoRef={contractAssetChangeBeforeConditionInfoRef}
              afterRentListRef={contractAssetChangeAfterRentListRef}
              beforeRentListRef={contractAssetChangeBeforeRentListRef}
              termChangeInfoRef={contractAssetTermChangeInfoRef}
              afterFundListRef={contractAssetChangeAfterFundListRef}
              afterBenefitInfoRef={contractAssetChangeAfterBenefitInfoRef}
              newContractApplyId={props.newContractApplyId}
              noticeListChange={noticeListChange}
            />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'变更信息'} showArrow={true}>
        <Row>
          <Col span={24}>
            <ContractAssetTermChangeInfo
              readOnly={props.readOnly}
              afterRentListRef={contractAssetChangeAfterRentListRef}
              beforeRentListRef={contractAssetChangeBeforeRentListRef}
              afterConditionInfoRef={contractAssetChangeAfterConditionInfoRef}
              businessId={props.businessId}
              setStartDateV={props.setStartDateV}
              ref={contractAssetTermChangeInfoRef}
            />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'起租通知书'} showArrow={true} style={{display: state.isShowNoticeList ? 'inherit' : 'none',}}>
        <Row>
          <Col span={24}>
            <ContractAssetChangeOnhireNoticeList ref={contractAssetChangeOnhireNoticeListRef} baseInfoRef={props.baseInfoRef} readOnly={props.readOnly} />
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
            <ContractAssetChangeBeforeRentList
              afterRentListRef={contractAssetChangeAfterRentListRef}
              ref={contractAssetChangeBeforeRentListRef}
              contractApplyId={props.contractApplyId}
              readOnly={props.readOnly}
              termChangeInfoRef={contractAssetTermChangeInfoRef}
              afterConditionInfoRef={contractAssetChangeAfterConditionInfoRef} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后租金计划</div>
            <ContractAssetChangeAfterRentList 
              ref={contractAssetChangeAfterRentListRef}
              readOnly={props.readOnly}
              afterConditionInfoRef={contractAssetChangeAfterConditionInfoRef}
              beforeRentListRef={contractAssetChangeBeforeRentListRef}
              newContractApplyId={props.newContractApplyId}
              termChangeInfoRef={contractAssetTermChangeInfoRef}
              from={'rentplan'}
            />
          </Col>
        </Row>
      </Fieldset>
      <Fieldset legend={'资金收付计划'} showArrow={true}>
        <Row>
          <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前资金收付计划</div>
            <ContractAssetChangeBeforeFundList ref={contractAssetChangeBeforeFundListRef} afterFundListRef={contractAssetChangeAfterFundListRef} contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">
              变更后资金收付计划
              <Button onClick={afterFundListEdit} style={{display: props.readOnly ? 'none' : 'block'}}>{'修改'}</Button>
            </div>
            <ContractAssetChangeAfterFundList
              ref={contractAssetChangeAfterFundListRef}
              newContractApplyId={props.newContractApplyId}
              afterConditionInfoRef={contractAssetChangeAfterConditionInfoRef}
              beforeFundListRef={contractAssetChangeBeforeFundListRef}
            />
          </Col>
        </Row>
      </Fieldset>
    </div>
  )
}

defineExpose({
  contractAssetChangeAfterConditionInfoRef,
  contractAssetTermChangeInfoRef,
  contractAssetChangeAfterRentListRef,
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
    button {
      margin-left: 10px;
    }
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
