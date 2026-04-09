<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { openCustDetailPage, openContractDetailPage } from'@/hooks/useAfterApiHook';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId', 'newContractApplyId', 'changeOptionRef', 'readOnly']);

const state = reactive({
  isShowCustName: false,
  isShowActualController: false,
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 业务合同编号 contractNo 详情
  _this.voInfo.setItemTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => toContractDetail()}>{text}</a>;
  });

  /**
   * 1、选择承租人弹窗：弹窗中可选择项目经理具备【归属权、或创建商机权】的生效法人客户（弹窗中数据剔除原承租人）；
   * 注：项目经理为当前合同的【项目经理】
   *
   * 2024年12月18日16:01:05，修改需求，by wangyuqing
   * 原：cust-credit_ent_customer_pick
   * 新：bigleaseafterassetchange-BigLeaseAfterAssetChange_CustBasicList
   */
  // 承租人【原】 custNameBefore 详情
  _this.voInfo.setItemTemplate('custNameBefore', (text, record, i) => {
    return <a onClick={() => toCustNameBefore()}>{text}</a>;
  });
  // 承租人【现】
  _this.voInfo.setItemSuffix('custName', () => {
    return !props.readOnly && (
      <DataTablePicker
        // dataFormId="cust-credit_ent_customer_pick"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_CustBasicList"
        // params={{ creator: _this.voInfo.getValue('custId') }}
          // assetchange-ContractAssetChangeBaseInfo custId
          // assetchange-ContractAssetChangeBaseInfo pmId
        params={{ custId: _this.voInfo.getValue('custIdBefore'),userId: _this.voInfo.getValue('pmId')}}
        pageSize={10}
        contextPath="cust"
        title='请选择承租人【现】'
        onOk={(e, row) => {
          row && _this.voInfo.setValue('custName', row.custName);
          row && _this.voInfo.setValue('custId', row.id);
          row && _this.voInfo.setValue('custIdNo', row.custCertificateNo);
          row && _this.voInfo.saveWithoutValidate(); // 触发基本信息的保存
        }}
      />
    )
  });


  // 实控人【原】 actualControllerBefore 详情
  _this.voInfo.setItemTemplate('actualControllerBefore', (text, record, i) => {
    return <a onClick={() => toActualControllerBefore()}>{text}</a>;
  });
  // 实控人【现】
  _this.voInfo.setItemSuffix('actualController', () => {
    return !props.readOnly && (
      <DataTablePicker
        // dataFormId="cust-credit_ent_customer_pick"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_NaturalPersonBasicList"
        params={{custId: _this.voInfo.getValue('actualControllerBeforeId')}}
        pageSize={10}
        contextPath="cust"
        title='请选择实控人【现】'
        onOk={(e, row) => {
          row && _this.voInfo.setValue('actualController', row.custName);
          row && _this.voInfo.setValue('actualControllerId', row.id);
          row && _this.voInfo.setValue('actualControllerIdNo', row.custCertificateNo);
          row && _this.voInfo.saveWithoutValidate(); // 触发基本信息的保存
          // 身份证，需要重新调用接口查询
          // 调接口
          _this.$rest.get(`/assetchange/queryCustBasicInfoByCustId?custId=${row.id}`).then(res => {
            if (res.code === '00000000') {
              _this.voInfo.setValue('actualControllerIdNo', res.data.custCertificateNo);
            }
          }).catch(error => {
            _this.$Message.error(error.message);
          });
        }}
      />
    )
  });

}

const dataReady = () => {
  const changeOptionVoInfo = props?.changeOptionRef?.value?._this?.voInfo;
  const changeContentV = changeOptionVoInfo && changeOptionVoInfo?.getValue('changeContent');
  isShowCustName(changeContentV && changeContentV.indexOf('asset_change_content.03') > -1, true);
  isShowActualController(changeContentV && changeContentV.indexOf('asset_change_content.04') > -1, true);
  // 合同变更协议 中的 合同信息模版中的 baseReady 函数
  props?.changeOptionRef?.value?.contractAssetChangeAgreementInfoRef?.signListRef?.baseReady();
  // 合同变更协议 中的 用印模版中的 baseReady 函数
  props?.changeOptionRef?.value?.contractAssetChangeAgreementInfoRef?.sealListRef?.baseReady();
  // 起租日变更中的 起租通知书 setIsShow 函数
  const leaseDateChangeRef = props?.changeOptionRef?.value?.contractAssetLeaseDateChangeRef;
  const onhireNoticeListRef = leaseDateChangeRef && leaseDateChangeRef?.contractAssetChangeOnhireNoticeListRef;
  onhireNoticeListRef && onhireNoticeListRef.setIsShow();
  // 租金计划变更中的 起租通知书 setIsShow 函数
  const rentPlanChangeRef = props?.changeOptionRef?.value?.contractAssetRentPlanChangeRef;
  const rentPlanOnhireNoticeListRef = rentPlanChangeRef && rentPlanChangeRef?.contractAssetChangeOnhireNoticeListRef;
  rentPlanOnhireNoticeListRef && rentPlanOnhireNoticeListRef.setIsShow();
  // 租赁物变更中 现租赁物信息 的 isShow函数
  const equipListInfoRef = props?.changeOptionRef?.value?.contractAssetChangeEquipListInfoRef;
  equipListInfoRef && equipListInfoRef.equipHisRef.isShow();
  equipListInfoRef && equipListInfoRef.equipRef.isShow();
}

// 承租人【原】 custNameBefore 详情
const toCustNameBefore = () => {
  toRepaymentCustNameDetail('custName');
}

// 实控人【原】 actualControllerBefore 详情
const toActualControllerBefore = () => {
  toRepaymentCustNameDetail('actualController');
}

// 客户详情
const toRepaymentCustNameDetail = (name) => {
  // 客户名称 id
  const custId = name === 'custName' ? _this.voInfo.getValue('custIdBefore') : _this.voInfo.getValue('actualControllerBeforeId');
  openCustDetailPage(_this, custId, true);
}

// 合同详情
const toContractDetail = () => {
  openContractDetailPage(_this, _this.voInfo.getValue('contractId'), '1', true);
}

const noNullUndefined = (v) => {
  return v !== null && v !== undefined;
}

// 是否显示 承租人【现】
const isShowCustName = (t, isReady) => {
  _this?.voInfo?.setItemLabelItemName('custNameBefore', t ? '承租人【原】' : '承租人');
  _this?.voInfo?.setItemVisible('custName', t);
  _this?.voInfo?.setItemRequired('custName', t);
  state.isShowCustName = t;
  // 非null非undefined 不显示 承租人【现】 赋空
  noNullUndefined(t) && !t && _this?.voInfo && _this?.voInfo?.setValue('custName', '');
  noNullUndefined(t) && !t && _this?.voInfo && _this?.voInfo?.setValue('custId', '');
  // 触发基本信息的保存 去掉进入页面的保存
  !isReady && _this?.voInfo && _this?.voInfo?.saveWithoutValidate();
}

// 是否显示 实控人【现】 
const isShowActualController = (t, isReady) => {
  _this?.voInfo?.setItemLabelItemName('actualControllerBefore', t ? '实控人【原】' : '实控人');
  _this?.voInfo?.setItemVisible('actualController', t);
  _this?.voInfo?.setItemRequired('actualController', t);
  state.isShowActualController = t;
  // 非null非undefined 不显示 实控人【现】 赋空
  noNullUndefined(t) && !t && _this?.voInfo && _this?.voInfo?.setValue('actualController', '');
  noNullUndefined(t) && !t && _this?.voInfo && _this?.voInfo?.setValue('actualControllerId', '');
   // 触发基本信息的保存 去掉进入页面的保存
  !isReady && _this?.voInfo && _this?.voInfo?.saveWithoutValidate();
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

const render = () => {
  return (
    <div class="contractAssetChangeBaseInfo">
      <Fieldset legend={'基本信息'} showArrow={true}>
        <DetailInfo
          dataFormId="assetchange-ContractAssetChangeBaseInfo"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          saveMessageEnable={false}
          params={{ contractApplyId: props.contractApplyId, newContractApplyId: props.newContractApplyId }}
        />
      </Fieldset>
    </div>
  )
}

defineExpose({
  _this,
  handleSave,
  isShowCustName,
  isShowActualController,
  state
})
</script>
