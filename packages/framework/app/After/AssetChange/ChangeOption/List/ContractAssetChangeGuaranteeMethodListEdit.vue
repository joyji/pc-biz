<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(['guaranteeId', 'newContractApplyId', 'listL']);

const state = reactive({
  guaranteeFormDict: [],
  guaranteeTypeDict: [],
  relationDict: [],
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;

  /**
   * 2024年12月19日11:03:48  修改：弹窗中展示全量的生效自然人客户、法人客户；
   * 注：弹窗中自然人客户数据脱敏，法人客户无需脱敏
   * by wangyuqing
   * 旧：cust-credit_ent_customer_pick
   * 新：bigleaseafterassetchange-BigLeaseAfterAssetChange_NaturalLegalPersonBasicList
   */
  // 担保人名称 修改弹窗不可选担保人
  !props.guaranteeId && _this.voInfo.setItemSuffix('guarantorName', () => {
    return (
      <DataTablePicker
        // dataFormId="cust-credit_ent_customer_pick"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_NaturalLegalPersonBasicList"
        params={{creator: _this.voInfo.getValue('guarantorId')}}
        pageSize={10}
        contextPath="cust"
        title = '请选择担保人名称'
        onOk={(e, row) => {
          row && _this.voInfo.setValue('guarantorName', row.custName); // 担保人名称
          row && _this.voInfo.setValue('guarantorId', row.id);
          row && _this.voInfo.setValue('idType', row.custCertificateType); // 证件类型
          row && _this.voInfo.setValue('idNo', row.custCertificateNo); // 证件号
          row && _this.voInfo.setValue('custType', row.custType); // 客户类型
          row && _this.voInfo.setValue('spouseName', row.spouseName); // 配偶
          row && setGuaranteeTypeDict();
          row && setRelationDict();
          row && _this.voInfo.setItemVisible('parentCompanyName', row.custType === 'CUST_INFO_COMPANY');
          row && _this.voInfo.setItemVisible('resolutionDocument', row.custType === 'CUST_INFO_COMPANY');
        }}
      />
    )
  });

  // 配偶
  _this.voInfo.setItemSuffix('spouseName', () => {
    return (
      <DataTablePicker
        // dataFormId="cust-credit_ent_customer_pick"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_NaturalPersonBasicList"
        params={{custId:_this.voInfo.getValue('guarantorId'),creator: _this.voInfo.getValue('spouseId')}}
        pageSize={10}
        contextPath="cust"
        title = '请选择配偶'
        onOk={(e, row) => {
          row && _this.voInfo.setValue('spouseName', row.custName);
          // 和租前一致
          row && _this.voInfo.setValue('spouseId', row.id);
        }}
      />
    )
  });

  // 担保形式 字典保存
  state.guaranteeFormDict = _this.voInfo.getDictItems('guaranteeForm');
  // 担保类型 字典保存
  state.guaranteeTypeDict = _this.voInfo.getDictItems('guaranteeType');
  // 关系 字典保存
  state.relationDict = _this.voInfo.getDictItems('relation');
  // 总公司 parentCompanyName
  _this.voInfo.setItemSuffix('parentCompanyName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Company"
        pageSize={10}
        title = '请选择总公司'
        contextPath="cust"
        onOk={(e, row) => {
          if(row){
            _this.voInfo.setData({
              parentCompanyName: row.custName,
              parentCompanyId: row.id,
            });
            valiBlackList(row.id,'parentCompanyName');
          }
        }}
      />
    );
  });
}

const dataReady = () => {

  // 客户类型 custType CUST_INFO_COMPANY：法人，CUST_INFO_PERSON：自然人  自然人时展示配偶知晓函 spouseNoticeLetter
  const custTypeV = _this.voInfo.getValue('custType');
  _this.voInfo.setItemVisible('spouseNoticeLetter', custTypeV === 'CUST_INFO_PERSON');
  _this.voInfo.setItemOnChange('custType', (v) => {
    _this.voInfo.setItemVisible('spouseNoticeLetter', v === 'CUST_INFO_PERSON');
  });

  _this.voInfo.setItemOnChange('spouseNoticeLetter', (v) => {
    _this.voInfo.setItemVisible('spouseName', v === 'Y');
  });
  // 若担保人为【法人客户】，展示总公司 parentCompanyName、决议类文件 resolutionDocument
  _this.voInfo.setItemVisible('parentCompanyName', custTypeV === 'CUST_INFO_COMPANY');
  _this.voInfo.setItemVisible('resolutionDocument', custTypeV === 'CUST_INFO_COMPANY');
  setGuaranteeTypeDict();
  setRelationDict();
  // 配偶  spouseName 配偶知晓函为需要签署时才显示 无需签署 N 需要签署 Y
  _this.voInfo.setItemVisible('spouseName', _this.voInfo.getValue('spouseNoticeLetter') === 'Y');
  // 担保形式 若仅有一个担保人，默认为单方担保；若超过一个人，默认更新为多方联保，可更改为多方分保
  // 新增时 担保形式 若仅有一个担保人，默认为单方担保；若超过一个人，默认更新为多方联保，可更改为多方分保
  // 修改时 担保形式 若仅有一个担保人，默认为单方担保；若超过一个人, 可更改为多方联保、多方分保
  // 担保形式 guaranteeForm 1：单方担保 2：多方联保 3：多方分保
  if (props.guaranteeId) {
    // 修改
    _this.voInfo.setValueReadonly('guaranteeForm', props.listL === 1);
    _this.voInfo.setValue('guaranteeForm', props.listL > 1 ? '2' : '1');
    if (props.listL > 1) {
      // 多人
      const dict = state.guaranteeFormDict.filter(item => item.code !== '1');
      _this.voInfo.setItemDict('guaranteeForm', () => {
        return dict
      });
    }
  } else {
    // 新增
    _this.voInfo.setValue('guaranteeForm', props.listL >= 1 ? '2' : '1');
    _this.voInfo.setValueReadonly('guaranteeForm', false);
    if (props.listL >= 1) {
      // 多人
      const dict = state.guaranteeFormDict.filter(item => item.code !== '1');
      _this.voInfo.setItemDict('guaranteeForm', () => {
        return dict
      });
    }
  }
}

// 担保类型 字典更新
const setGuaranteeTypeDict = () => {
  // 客户类型 custType CUST_INFO_COMPANY：法人，CUST_INFO_PERSON：自然人  自然人时展示配偶知晓函 spouseNoticeLetter
  const custTypeV = _this.voInfo.getValue('custType');
  // 客户类型 custType 为法人时禁止选择担保类型为共同债务人
  const dict = state.guaranteeTypeDict.filter(item => item.code !== '09');
  _this.voInfo.setItemDict('guaranteeType', () => {
    return custTypeV === 'CUST_INFO_COMPANY' ? dict : state.guaranteeTypeDict
  });
}

// 关系 字典更新
const setRelationDict = () => {
  // 客户类型 custType CUST_INFO_COMPANY：法人，CUST_INFO_PERSON：自然人
  const custTypeV = _this.voInfo.getValue('custType');
  // 自然人客户时，可以选择最大自然人股东、参股股东、股东亲属、法人代表、管理人员、员工、非关联企业、其他
  // 法人客户时，可以选择参股股东、关联企业、非关联企业、其他
  const companyCode = ['02', '07', '08', '99'];
  const personCode = ['01', '02', '03', '04', '05','06', '08', '99'];
  const dictCompany = state.relationDict.filter(item => companyCode.includes(item.code));
  const dictPerson = state.relationDict.filter(item => personCode.includes(item.code));
  const relationV = _this.voInfo.getValue('relation');
  // 法人 但是选了自然人字典 选择法人后默认选中字典第一个
  if (relationV && custTypeV === 'CUST_INFO_COMPANY' && !companyCode.includes(relationV)) _this.voInfo.setValue('relation', companyCode[0]);
  // 自然人 但是选了法人字典 选择自然人后默认选中字典第一个
  if (relationV && custTypeV === 'CUST_INFO_PERSON' && !personCode.includes(relationV)) _this.voInfo.setValue('relation', personCode[0]);
  // 更新字典
  custTypeV && _this.voInfo.setItemDict('relation', () => {
    return custTypeV === 'CUST_INFO_COMPANY' ? dictCompany : dictPerson
  });
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.saveData(null, {newContractApplyId: props.newContractApplyId}).then(res => {
      resolve && resolve(res);
    }).catch(e => {
      _this.$Message.error(e.message);
      reject && reject(e);
    });
  });
}


const render = () => {
  return (
      <div class="contractAssetChangeBaseInfo">
        <DetailInfo
            dataFormId="assetchange-ContractAssetChangeGuaranteeMethodInfo"
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            contextPath="after"
            params={{guaranteeId: props.guaranteeId, newContractApplyId: props.newContractApplyId}}
        />
      </div>
  )
}

defineExpose({
  save
})
</script>
