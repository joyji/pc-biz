<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Currency } from '@amix/components';

const props = defineProps(['newContractApplyId', 'termChangeInfoRef', 'afterConditionInfoRef', 'beforeRentListRef', 'readOnly']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  afterRentDataOrig: [], // 变更后租金计划数据保留
  afterDataList: [],
  beforeDataList: [],
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 剩余期限(月) remainingTerm
  _this.voInfo.addValidate('remainingTermValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value >= 0 || value === null || value === '') {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '输入值必须大于0'
        })
      }
    })
  });
  // 收到银票金额 receivedSilverAmt
  _this.voInfo.addValidate('receivedSilverAmtValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value >= 0 || value === null || value === '') {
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
  // 初始化 租金计划 租金支付日
  props?.afterConditionInfoRef?.value?.afterRentListChangeReady();
  // props?.beforeRentListRef && showHighlight();
  // 变更后租金计划数据保留
  state.afterRentDataOrig = _this.voInfo.getData();
  // 变更信息 
  const termChangeInfoVoinfo = props?.termChangeInfoRef?.value?._this?.voInfo;
  // 变更起始日 changeStartDate
  const remainTermV = termChangeInfoVoinfo?.getValue('remainTerm');
  !props?.readOnly && props?.termChangeInfoRef?.value?.remainTermChange(remainTermV);
  setTotal();
  _this.voInfo.setColumnWidth(['interestAdjustRatio', 'interestAdjustAmt'], '110px');
}

const onBeforeRenderData = (d) => {
  state.afterDataList = d;
  showHighlight();
}

const setHighlight = (d) => {
  state.beforeDataList = d;
  showHighlight();
}

// 判断是否都为空
const isAllNull = (arr, arrItem) => {
  return arr.every(item => (item[arrItem] === null || item[arrItem] === ''))
}

// 计算数组中某对象之和
const itemTotal = (arr, arrItem) => {
  return arr.reduce((acc, obj) => acc + obj[arrItem], 0);
}

const getTotalS = () => {
  const data = _this?.voInfo?.getData();
  const hasTotalItems = ['rent', 'corpus', 'interest', 'receivedSilverAmt'];
  const d = {};
  hasTotalItems.forEach(item => {
    if (isAllNull(data, item)) {
      d[item] = null;
    } else {
      d[item] = itemTotal(data, item);
    }
  })
  return d
}

// 添加总计
const setTotal = () => {
  const data = _this?.voInfo?.getData();
  if (data?.length > 0) {
    _this.voInfo.setTableFooter(bodyData => {
      const totalSummarizes = !props.readOnly ? getTotalS() : bodyData?.totalSummarizes;
      const columnsL = _this?.voInfo?.getColumns()?.length; // 获取列数
      return totalSummarizes ? <tfoot className="summary-footer-new">
        <tr>
          {
            new Array(columnsL).fill(1).map((item, i) => {
              if (i === 0) {
                return <td rowSpan={1} colSpan={2} className="header" style={{ textAlign: 'center', }}>{"合计"}</td>
              } else if (i === 1) {
                return ''
              } else if (i === 2) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.rent} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 3) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.corpus} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 4) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.interest} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 5) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.receivedSilverAmt} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else {
                return <td rowSpan={1} colSpan={1} className="header">--</td>
              }
            })
          }
        </tr>
      </tfoot> : null;
    });
  }
}

const tableOnChange = (record, code) => {
  // 租金金额 rent 本金金额 corpus 利息金额 interest 值变动触发
  if (['corpus', 'interest'].includes(code)) {
    // 租金金额 rent 本金金额 corpus 利息金额 interest 租金金额 = 本金金额 + 利息金额
    _this.voInfo.setCellData(record.__key, 'rent', Number((record.corpus || '') + (record.interest || '')));
  } else {
    _this.voInfo.setCellData(record.__key, code, record[code]);
  }
  props.beforeRentListRef && showHighlight();
  setTotal();
}

const showHighlight = () => {
  // 相较于变更前，有差异的租金计划期次，系统高亮显示
  // 变更后租金计划: 期项: rentList  计划日期: planDate  租金: rent 本金: corpus 利息: interest 
  //   收到银票金额: receivedSilverAmt  剩余期限(月): remainingTerm 租金增减比例: interestAdjustRatio  租金增减金额:  interestAdjustAmt
  // 变更前租金计划: 期项: times  计划日期: payDate  租金: totalAmt 本金: payCapital 利息: payInterest 
  //   收到银票金额: receivedSilverAmt  剩余期限(月): silverRemainingTerm 租金增减比例: interestAdjustRatio  租金增减金额:  interestAdjustAmt
  const d = state.afterDataList;
  const colorObj = { background:'#ffece8 !important' };
  d.length && d.forEach((item, i) => {
    const beforeRentListData = state.beforeDataList;
    const itemArr = [];
    const styleArr = [];
    if (beforeRentListData && beforeRentListData.length) {
      const hasItem = beforeRentListData.filter(k => k.times === item.rentList);
      if (hasItem.length > 0) {
        // 不同的数据高亮
        // 计划日期
        (new Date(item.planDate).getTime() !== new Date(hasItem[0].payDate).getTime()) && itemArr.push(item);
        (new Date(item.planDate).getTime() !== new Date(hasItem[0].payDate).getTime()) && styleArr.push('planDate');
        // 租金
        (item.rent !== hasItem[0].totalAmt) && itemArr.push(item);
        (item.rent !== hasItem[0].totalAmt) && styleArr.push('rent');
        // 本金
        (item.corpus !== hasItem[0].payCapital) && itemArr.push(item);
        (item.corpus !== hasItem[0].payCapital) && styleArr.push('corpus');
        // 利息
        (item.interest !== hasItem[0].payInterest) && itemArr.push(item);
        (item.interest !== hasItem[0].payInterest) && styleArr.push('interest');
        // 收到银票金额
        (item.receivedSilverAmt !== hasItem[0].receivedSilverAmt) && itemArr.push(item);
        (item.receivedSilverAmt !== hasItem[0].receivedSilverAmt) && styleArr.push('receivedSilverAmt');
        // 剩余期限(月)
        (item.remainingTerm !== hasItem[0].silverRemainingTerm) && itemArr.push(item);
        (item.remainingTerm !== hasItem[0].silverRemainingTerm) && styleArr.push('remainingTerm');
        // 租金增减比例
        (item.interestAdjustRatio !== hasItem[0].interestAdjustRatio) && itemArr.push(item);
        (item.interestAdjustRatio !== hasItem[0].interestAdjustRatio) && styleArr.push('interestAdjustRatio');
        // 租金增减金额
        (item.interestAdjustAmt !== hasItem[0].interestAdjustAmt) && itemArr.push(item);
        (item.interestAdjustAmt !== hasItem[0].interestAdjustAmt) && styleArr.push('interestAdjustAmt');
        // 有差异的行数据
        const arr = [...new Set([...itemArr])];
        // 有差异的列名
        const newStyleArr = [...new Set(styleArr)];
        if (arr && arr.length) _this.voInfo && _this.voInfo.setCellsStyle(arr, newStyleArr, colorObj);
      } else {
        // 如果 变更前租金计划没有对应的行 则整行添加高亮
        _this.voInfo && _this.voInfo.setRowStyle(item.__key, colorObj);
      }
    }
  });
}

const setDataFormId = (id) => {
  _this.voInfo.setDataFormId(id)
}

const voInfoValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate('assetchange-ContractAssetChangeAfterRentList', _this.voInfo.getData(), error => {
      if (!error) {
        resolve && resolve('success');
      } else {
        _this.$Notify.error('请输入正确的“变更后租金计划”里的值！');
      }
    });
  });
}

const render = () => {
  return (
    <div style="overflow-y:auto; max-height: 290px;">
      <DataTable
        class="rentTable"
        dataFormId="assetchange-ContractAssetChangeAfterRentList"
        formReady={formReady}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        params={{newContractApplyId: props.newContractApplyId}}
        editMode={false}
        pageSize={0}
        scroll={{y:240}}
        hiddenSerial={true}
        canSelect={false}
        onChange={tableOnChange}
      />
    </div>
  )
}

defineExpose({
  _this,
  setDataFormId,
  voInfoValidate,
  setHighlight,
  state,
  setTotal
})

</script>

<style lang="less">
  .rentTable table {
    border-bottom: 1px solid #f0f0f0;
  }
</style>
