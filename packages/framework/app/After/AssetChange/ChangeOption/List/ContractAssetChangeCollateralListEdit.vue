<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(['collateralId', 'newContractApplyId', 'voList']);

const state = reactive({
  collateralSpeciesDict: [], // 抵质押物种类 字典
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;

  // 抵质押人
  _this.voInfo.setItemSuffix('mortgagor', () => {
    return (
      <DataTablePicker
        // dataFormId="cust-credit_ent_customer_pick"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_NaturalLegalPersonBasicList"
        params={{creator: _this.voInfo.getValue('mortgagorId')}}
        pageSize={10}
        contextPath="cust"
        title = '请选择抵质押人'
        onOk={(e, row) => {
          row && _this.voInfo.setValue('custType', row.custType);
          row && _this.voInfo.setValue('mortgagor', row.custName);
          row && _this.voInfo.setValue('mortgagorId', row.id);
        }}
      />
    )
  });
  // 保存 抵质押物种类 字典
  state.collateralSpeciesDict = _this.voInfo.getDictItems('collateralSpecies');
  // 修改状态下，只读 类型 collateralType
  _this.voInfo.setValueReadonly('collateralType', props.collateralId);
  // 现值（元） presentValue
  _this.voInfo.addValidate('presentValueValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value > 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
  // 购买年限 purchasePeriod
  _this.voInfo.addValidate('purchasePeriodValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value > 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
  // 净值（元） netValue
  _this.voInfo.addValidate('netValueValid', (value, object) => {
    return new Promise((resolve, reject) => {
      console.log(value, 'value')
      if (value > 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
  // 抵质押金额（元） collateralAmt
  _this.voInfo.addValidate('collateralAmtValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value > 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
  // 抵质押物评估价值 collateralAssessValue
  _this.voInfo.addValidate('collateralAssessValueValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value > 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
}

const dataReady = () => {
  // 类型 collateralType 01 抵押 02 质押
  _this.voInfo.setItemOnChange('collateralType', (v) => {
    collateralTypeChange();
    _this.voInfo.setValue('collateralSpecies',null);
    _this.voInfo.setValue('receivablesPledgeType',null);
    handleCollateralSpecies();
  });
  collateralTypeChange();
  // 登记日期 registrationDate 限制小于等于当前日期
  _this.voInfo.setItemTemplate('registrationDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateMin}
        value={text}
      />
    )
  });
  // 评估日期 assessDate 限制小于等于当前日期
  _this.voInfo.setItemTemplate('assessDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateMin}
        value={text}
      />
    )
  });
  // 开票日期 invoiceDate 限制小于等于当前日期
  _this.voInfo.setItemTemplate('invoiceDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateMin}
        value={text}
      />
    )
  });
  
  
  handleCollateralSpecies();
  // 抵质押物种类选择事件
  _this.voInfo.setItemOnChange('collateralSpecies', (value)=>{
    _this.voInfo.setValue('receivablesPledgeType',null);
    handleCollateralSpecies();
  });
  //抵质押人选择事件
  _this.voInfo.setItemOnChange('mortgagor', (value)=>{
    let custType = _this.voInfo.getValue('custType')
    if (custType === 'CUST_INFO_PERSON'){
      _this.voInfo.setValue("fileId",null)
      _this.voInfo.setValue("fileName",null)
    }
    handleCollateralSpecies();
  });
}


  // 设置应收账款质押类型显示或者隐藏
const handleCollateralSpecies =() => {
  let collateralSpecies = _this.voInfo.getValue('collateralSpecies')
  let collateralType = _this.voInfo.getValue('collateralType')
  let custType = _this.voInfo.getValue('custType')
  if('11'==collateralSpecies && collateralType === '02' && custType !== 'CUST_INFO_PERSON') {
    _this.voInfo.setItemVisible('receivablesPledgeType',true)
    _this.voInfo.setItemRequired('receivablesPledgeType',true)
    _this.voInfo.setValueReadonly('receivablesPledgeType',false)
  } else {
    _this.voInfo.setItemVisible('receivablesPledgeType',false)
    _this.voInfo.setItemRequired('receivablesPledgeType',false)
    _this.voInfo.setValue("receivablesPledgeType",null)
  }
}

// 类型 collateralType 改变时，设置抵质押物种类的字典
const collateralTypeChange = () => {
  const collateralTypeV = _this.voInfo.getValue('collateralType');
  // 类型 collateralType=抵押时，抵质押物种类的码值为：房产、土地使用权（包含土地附着物）、交通工具、机器设备、其他类 01-05；
  // 类型=质押时，抵质押物种类 collateralSpecies的码值为：票据、保单、债券、股权、其他、应收账款、现金及其等价物、基金、贵金属、流动资产、无形资产、涉农质物 06-17
  let dict = state.collateralSpeciesDict.filter(item => ['01', '02', '03', '04', '05'].includes(item.code));
  if (collateralTypeV === '02') {
    dict = state.collateralSpeciesDict.filter(item => ['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17'].includes(item.code));
  }
  collateralTypeV && _this.voInfo.setItemDict('collateralSpecies', () => {
    return dict
  });
  // 抵质押序号 collateralSequence 自动反显同【类型】的序号递增
  const d = props.voList.getData(); // 抵质押数据
  const list = d && d.filter(item => item.collateralType === collateralTypeV) || [];
  let max=0;
  if(list.length !==0){
    max= Math.max(
        ...list.map(item => parseInt(item.collateralSequence, 10))
    );
  }
  !props.collateralId && collateralTypeV && _this.voInfo.setValue('collateralSequence', max + 1);
  if(collateralTypeV ==null){
    _this.voInfo.setValue('collateralSpecies', "");
  }
}

// 限制小于等于当前日期
const disabledDateMin  = (current) => {
  const datastamp = current.toDate(); // 当前日期
  const start = dayjs().endOf('day').valueOf();
  if (datastamp <= start ) return false // 可选
  return true // 不可选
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
    <div class="contractAssetChangeCollateralInfo">
      <DetailInfo
        dataFormId="assetchange-ContractAssetChangeCollateralInfo"
        formReady={formReady}
        dataReady={dataReady}
        saveMessageEnable={false}
        contextPath="after"
        params={{collateralId: props.collateralId}}
      />
    </div>
  )
}

defineExpose({
  save
})
</script>
