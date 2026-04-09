<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeEquipListInfo from './ChangeOption/ContractAssetChangeEquipListInfo';
import ContractAssetChangeGuaranteeMethodListInfo from './ChangeOption/ContractAssetChangeGuaranteeMethodListInfo';
import ContractAssetChangeCollateralListInfo from './ChangeOption/ContractAssetChangeCollateralListInfo';
import ContractAssetChangeOtherInfo from './ChangeOption/ContractAssetChangeOtherInfo';
import ContractAssetChangeDetailInfo from './ChangeOption/ContractAssetChangeDetailInfo';
import ContractAssetRentPlanChange from './ChangeOption/ContractAssetRentPlanChange';
import ContractAssetChangeRelation from './ChangeOption/ContractAssetChangeRelation';
import ContractAssetChangeAgreementInfo from './ChangeOption/ContractAssetChangeAgreementInfo';
import ContractAssetLeaseDateChange from './ChangeOption/ContractAssetLeaseDateChange';
import ContractAssetChangeConInfo from './ChangeOption/ContractAssetChangeConInfo';

import { reactive } from 'vue';
import { Fieldset } from '@amix/components';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'baseInfoRef', 'contractApplyId', 'newContractApplyId', 'businessId', 'readOnly', 'saveWithoutValidate','getSubRegionComponent', 'isHistTaskPage']);

const contractAssetChangeOtherInfoRef = ref(); // 其他变更

const contractAssetChangeConInfoRef = ref(); // 商务条款变更

const contractAssetLeaseDateChangeRef = ref(); // 起租日变更

const contractAssetRentPlanChangeRef = ref(); // 租金计划变更

const contractAssetChangeAgreementInfoRef = ref(); // 合同变更协议

const contractAssetChangeEquipListInfoRef = ref(); // 租赁物变更


const state = reactive({
  tabsOptions: [],
  activeTabKey: 'contractModificationAgreement', // 当前激活 tab 面板的 key
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  state.tabsOptions = [
    {
      tab: '合同变更协议',
      key: 'contractModificationAgreement',
      index: 8,
      content: (
        <Fieldset legend="合同变更协议">
        <ContractAssetChangeAgreementInfo ref={contractAssetChangeAgreementInfoRef} 
          contractApplyId={props.contractApplyId} readOnly={props.readOnly} isHistTaskPage={props.isHistTaskPage}
          saveWithoutValidate={props.saveWithoutValidate} changeContentDetailInfoVoInfo={voInfo}
          baseInfoRef={props.baseInfoRef} param={props.param} businessId={props.businessId} />
        </Fieldset>
      ),
    },
  ]
  // 【03资产经理】、【03-2资产经理】、【03-3资产经理】限制不可编辑变更类型与变更内容
  const taskDefKey = props.param.workflowTask.taskDefKey;
  const isReadonlyTask = ['ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'];
  if (isReadonlyTask.includes(taskDefKey)) {
    _this.voInfo.setValueReadonly('changeType',  true); // 变更类型
    _this.voInfo.setItemSuffix('changeContentName', () => {
      return (
        <Icon type="Icon-Form-SelectPopup-Nomal" onClick={showChangeContent} />
      )
    });
  } else {
    // 变更内容 后缀
    !props.readOnly && _this.voInfo.setItemSuffix('changeContentName', () => {
      return (
        <Icon type="Icon-Form-SelectPopup-Nomal" onClick={showChangeContent} />
      )
    });
  }
  // 根据变更内容的值显示tab
  changeTabs(_this.voInfo.getValue('changeContent'), true);
  // 是否变更关联合同 备注说明
  _this.voInfo.setItemNotes('isBatchChange', '注：“是否变更关联合同=是”，可选择同一承租人名下其他已起租合同，通过当前流程同步变更选中合同的承租人/实控人！');
  // 是否变更关联合同 值更新时
  _this.voInfo.setItemOnChange('isBatchChange', (value) => isBatchChange(value))
  // 变更起始日 changeStartDateText
  _this.voInfo.setItemOnChange('changeStartDateText', (v) => {
    // 更新租金计划变更 变更信息中的 变更起始日
    const termChangeRef = contractAssetRentPlanChangeRef?.value?.contractAssetTermChangeInfoRef;
    const termChangeVoInfo = termChangeRef && termChangeRef?._this?.voInfo;
    if (termChangeVoInfo) {
      termChangeVoInfo.setValue('changeStartDate', v);
      // termChangeRef.limitRentDay();
    }
    // 起租日变更中 变更后起租日
    contractAssetLeaseDateChangeRef?.value?.contractAssetChangeStartDateChangeInfoRef.setDisableActualStartDate();
  });
}

const dataReady = () => {
  const changeContentV = _this?.voInfo?.getValue('changeContent');
  // 判断是否显示 承租人【现】
  changeContentV && props?.baseInfoRef?.value && props?.baseInfoRef?.value?.isShowCustName(changeContentV.indexOf('asset_change_content.03') > -1, true);
  // 判断是否显示 实控人【现】
  changeContentV && props?.baseInfoRef?.value && props?.baseInfoRef?.value?.isShowActualController(changeContentV.indexOf('asset_change_content.04') > -1, true);
  // 判断是否显示 关联合同信息
  isBatchChange(_this.voInfo.getValue('isBatchChange'));
  // 起租日变更中 变更后起租日
  contractAssetLeaseDateChangeRef?.value?.contractAssetChangeStartDateChangeInfoRef?.setDisableActualStartDate();
  // 合同变更协议 中的 getContractList 函数
  contractAssetChangeAgreementInfoRef?.value && contractAssetChangeAgreementInfoRef?.value?.getContractList();
}

// 更新租金计划变更 变更信息中的 变更起始日
const setStartDateV = () => {
  const termChangeVoInfo = contractAssetRentPlanChangeRef?.value?.contractAssetTermChangeInfoRef?._this?.voInfo;
  if (termChangeVoInfo) termChangeVoInfo.setValue('changeStartDate', _this.voInfo.getValue('changeStartDateText'));
}

// 是否变更关联合同 Y 显示对应tabs N 删除对应tabs
const isBatchChange = (value) => {
  const { tabsOptions } = state;
  // tabs标签页有显示关联合同
  const hasBatch = tabsOptions.findIndex(item => item.key === 'isBatchChange') > -1;
  const codes = _this.voInfo.getValue('changeContent'); // 变更内容
  // 选择了承租人变更 、实控人变 是否变更关联合同 显示 否则不显示
  if (value === 'Y' && !hasBatch && (codes && (codes.includes('asset_change_content.03') || codes.includes('asset_change_content.04')))) {
    addTab({
      tab: '关联合同信息',
      key: 'isBatchChange',
      index: 7,
      content: (
        <ContractAssetChangeRelation readOnly={props.readOnly} businessId={props.businessId} contractApplyId={props.contractApplyId} />
      ),
    });
  }
  if (value === 'N') {
    removeTab('isBatchChange');
    if (state.activeTabKey === 'isBatchChange') state.activeTabKey = state.tabsOptions[0].key;
  }
}

const showChangeContent = () => {
  _this.$openModal(<ContractAssetChangeDetailInfo param={props.param} baseInfoRef={props.baseInfoRef} tabsOptions={state.tabsOptions} data={_this.voInfo.getValue('changeContent')} businessId={props.businessId} />, {
    defaultButton: true,
    title: '录入变更内容',
    width: '37.5%',
    onOk: (modal, component, btn) => {
      component.getItems().then(data => {
        _this.voInfo.setValue('changeContentName', data.names);
        _this.voInfo.setValue('changeContent', data.codes);
        // 判断变更内容含“承租人变更”时 asset_change_content.03
        props.baseInfoRef.value.isShowCustName(data.codes.indexOf('asset_change_content.03') > -1);
        // 判断变更内容含“实控人变更”时 asset_change_content.04
        props.baseInfoRef.value.isShowActualController(data.codes.indexOf('asset_change_content.04') > -1);
        // 根据变更内容显示对应的的tabs
        changeTabs(data.codes);
        // 当前激活tab面板 不存在选项中 则默认选中第一个
        if (state.activeTabKey !== 'contractModificationAgreement' && !data.codes.includes(state.activeTabKey)) state.activeTabKey = state.tabsOptions[0].key;
        modal.close();
      }).catch(e => { });
    },
    onCancel: (a, b) => {
    }
  });
}

const changeTabs = (codes, t) => {
  const changeKeys = [
    'asset_change_content.01',
    'asset_change_content.02',
    'asset_change_content.05',
    'asset_change_content.06',
    'asset_change_content.07',
    'asset_change_content.08',
  ];
  // 只选择了承租人变更 、实控人变更没有选下面任何一个变更 
  if (codes && (!codes.includes(changeKeys[0]) &&
    !codes.includes(changeKeys[1]) &&
    !codes.includes(changeKeys[2]) &&
    !codes.includes(changeKeys[3]) &&
    !codes.includes(changeKeys[4]) &&
    !codes.includes(changeKeys[5]))) {
    changeKeys.forEach(item => {
      removeTab(item);
    });
  }
  // 选择了承租人变更 、实控人变 是否变更关联合同 显示 否则不显示
  if (codes && (codes.includes('asset_change_content.03') || codes.includes('asset_change_content.04'))) {
    // 是否变更关联合同 显示
    _this.voInfo.setItemVisible('isBatchChange', true);
    _this.voInfo.setItemRequired('isBatchChange', true);
    isBatchChange(_this.voInfo.getValue('isBatchChange'));
  } else {
    // 是否变更关联合同 不显示 tab也不显示
    _this.voInfo.setItemVisible('isBatchChange', false);
    _this.voInfo.setItemRequired('isBatchChange', false);
    removeTab('isBatchChange');
  }
  // 租金计划变更
  codes && codes.includes(changeKeys[0]) && changeTabsItem({
    tab: '租金计划变更',
    key: changeKeys[0],
    index: 3,
    content: (
      <ContractAssetRentPlanChange
        ref={contractAssetRentPlanChangeRef}
        readOnly={props.readOnly}
        businessId={props.businessId}
        contractApplyId={props.contractApplyId}
        newContractApplyId={props.newContractApplyId}
        changeContentDetailInfo={_this.voInfo}
        setStartDateV={setStartDateV}
        baseInfoRef={props.baseInfoRef}
        getSubRegionComponent={props.getSubRegionComponent}
      />
    ),
  }, changeKeys[0], codes, t);
  // 担保变更
  codes && codes.includes(changeKeys[1]) && changeTabsItem({
    tab: '担保信息变更',
    key: changeKeys[1],
    index: 4,
    content: (
      <ContractAssetChangeGuaranteeMethodListInfo readOnly={props.readOnly} contractApplyId={props.contractApplyId} newContractApplyId={props.newContractApplyId} />
    ),
  }, changeKeys[1], codes, t);
  // 租赁物变更
  codes && codes.includes(changeKeys[2]) && changeTabsItem({
    tab: '租赁物变更',
    index: 1,
    key: changeKeys[2],
    content: (
      <ContractAssetChangeEquipListInfo
        ref={contractAssetChangeEquipListInfoRef}
        readOnly={props.readOnly}
        baseInfoRef={props.baseInfoRef}
        contractApplyId={props.contractApplyId}
        newContractApplyId={props.newContractApplyId} />
    ),
  }, changeKeys[2], codes, t);
  // 起租日变更
  codes && codes.includes(changeKeys[3]) && changeTabsItem({
    tab: '起租日变更',
    index: 2,
    key: changeKeys[3],
    content: (
      <ContractAssetLeaseDateChange
        ref={contractAssetLeaseDateChangeRef}
        readOnly={props.readOnly}
        businessId={props.businessId}
        contractApplyId={props.contractApplyId}
        newContractApplyId={props.newContractApplyId}
        changeContentDetailInfo={_this.voInfo}
        baseInfoRef={props.baseInfoRef}
        getSubRegionComponent={props.getSubRegionComponent}
      />
    ),
  }, changeKeys[3], codes, t);
  // 抵押物变更
  codes && codes.includes(changeKeys[4]) && changeTabsItem({
    tab: '抵质押物变更',
    key: changeKeys[4],
    index: 5,
    content: (
      <ContractAssetChangeCollateralListInfo readOnly={props.readOnly} param={props.param} contractApplyId={props.contractApplyId} newContractApplyId={props.newContractApplyId} />
    ),
  }, changeKeys[4], codes, t);
  // 其他变更
  codes && codes.includes(changeKeys[5]) && changeTabsItem({
    tab: '其他变更',
    index: 6,
    key: changeKeys[5],
    content: (
      <ContractAssetChangeOtherInfo readOnly={props.readOnly} ref={contractAssetChangeOtherInfoRef} businessId={props.businessId} />
    ),
  }, changeKeys[5], codes, t);
  // 商务条款变更
  // codes && codes.includes(changeKeys[6]) && changeTabsItem({
  //   tab: '商务条款变更',
  //   key: changeKeys[6],
  //   index: 9,
  //   content: (
  //     <ContractAssetChangeConInfo readOnly={props.readOnly} ref={contractAssetChangeConInfoRef} contractApplyId={props.contractApplyId} newContractApplyId={props.newContractApplyId} />
  //   ),
  // }, changeKeys[6], codes, t);
}

const changeTabsItem = (option, key, codes, t) => {
  // 没有该标签页
  const noTabsItem = state.tabsOptions.findIndex(item => item.key === key) < 0;
  // 没有该标签页添加
  if (noTabsItem) addTab(option, t);
  state.tabsOptions.forEach(item => {
    const keys = 'contractModificationAgreement, isBatchChange';
    // !keys.includes(item.key) 不是关联合同信息、合同变更协议
    // !codes.includes(item.key) 不包含该标签页的key
    if (!keys.includes(item.key) && !codes.includes(item.key)) removeTab(item.key);
  });
}

const addTab = (option, t) => {
  const { tabsOptions } = state;
  tabsOptions.push(option);
  // tab 根据index排序
  tabsOptions.sort((a, b) => a.index - b.index);
  // 刚进入页面 设置第一个标签页为激活
  if (t) state.activeTabKey = tabsOptions[0].key;
}

const removeTab = (key) => {
  const { tabsOptions } = state;
  state.tabsOptions = tabsOptions.filter(item => item.key !== key);
}

const handleSave = (cb) => {
  _this.voInfo.validate(error => {
    if (!error) {
      _this.voInfo.saveData((err, value) => {
        if (!err) {
          _this.voInfo.refresh();
          if (cb) {
            cb();
          }
        }
      });
    }
  });
}

const onTabChange = (key) => {
  state.activeTabKey = key;
  // 切换为合同变更协议 需要更新合同
  if (key === 'contractModificationAgreement') {
    const taskDefKey = props.param.workflowTask.taskDefKey;
    const isReadOnly = props.isHistTaskPage ? props.isHistTaskPage : !['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey);
    !isReadOnly && contractAssetChangeAgreementInfoRef.value.setLoading(true);
    !isReadOnly && contractAssetChangeAgreementInfoRef.value.getContractList();
  }
}

const render = () => {
  return (
    <div class="contractAssetChangeChangeOption">
      <Fieldset legend={'变更选项'} showArrow={true}>
        <DetailInfo
          dataFormId="assetchange-ContractAssetChangeContentDetailInfo"
          formReady={formReady}
          dataReady={dataReady}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath="after"
          params={{ businessId: props.businessId }}
        />
        <Tabs class="snapTabs"  type="editable-card" closable={false} hideAdd={true}options={state.tabsOptions} forceRender={true} onTabsChange={onTabChange} activeKey={state.activeTabKey}></Tabs>
      </Fieldset>
    </div>
  )
}

defineExpose({
  _this,
  handleSave,
  contractAssetChangeOtherInfoRef,
  contractAssetChangeConInfoRef,
  contractAssetLeaseDateChangeRef,
  contractAssetRentPlanChangeRef,
  contractAssetChangeAgreementInfoRef,
  contractAssetChangeEquipListInfoRef
})
</script>
<style scoped lang="less">
</style>