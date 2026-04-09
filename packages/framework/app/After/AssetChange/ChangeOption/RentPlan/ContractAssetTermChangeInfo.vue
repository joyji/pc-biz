<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import dayjs from 'dayjs';

const props = defineProps(['businessId', 'afterRentListRef', 'beforeRentListRef', 'afterConditionInfoRef', 'setStartDateV', 'readOnly']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  remainTermOld: '',
  rentDayDict: [], // 变更后支付日 rentDay 的字典
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 保存最初的变更后剩余期数
  state.remainTerm = _this.voInfo.getValue('remainTerm');
  // 变更后剩余期数
  _this.voInfo.setItemOnChange('remainTerm', (v) => {
    remainTermChange(v);
  });
  // 保存住 变更后支付日 rentDay 的字典
  state.rentDayDict = _this.voInfo.getDictItems('rentDay');
}

const dataReady = () => {
  // 更新 变更起始日 startDate
  props.setStartDateV && props.setStartDateV();
  // limitRentDay();
  // 变更起始日 changeStartDate
  _this.voInfo.setItemOnChange('changeStartDate', (v) => {
    props?.afterConditionInfoRef?.value?.afterRentListChangeReady();
    v && remainTermChange(_this.voInfo.getValue('remainTerm'));
  });
  // 触发变更后租赁条件 中的 rentDayChange函数
  props?.afterConditionInfoRef?.value?.rentDayChange();
  // 初始化 租金计划
  props?.afterConditionInfoRef?.value?.afterRentListChangeReady();
  !props?.readOnly && _this?.voInfo?.getValue('remainTerm') && remainTermChange(_this?.voInfo?.getValue('remainTerm'));
}

// 变更后支付日 rentDay 限制 大于等于变更前租金计划的第一个计划日期
const limitRentDay = () => {
  // 变更前租金计划 数据
  // const afterConditionInfoVoInfo = props.afterConditionInfoRef.value._this.voInfo;
  // const startDateV = afterConditionInfoVoInfo && afterConditionInfoVoInfo.getValue('startDate');
  // if (startDateV) {
  //   const dict = state.rentDayDict.filter(item => item.code >= dayjs(startDateV).date())
  //   _this.voInfo && _this.voInfo.setItemDict('rentDay', () => {
  //     return dict
  //   });
  // }
}

const remainTermChange = (v) => {
  // v 变更后剩余期数
  // 变更后租赁条件
  const afterConditionInfoRef = props.afterConditionInfoRef?.value;
  const afterConditionInfoVoInfo = afterConditionInfoRef?._this?.voInfo;
  // 变更前租金计划
  const beforeRentListRef = props.beforeRentListRef?.value;
  const beforeRentVoInfo = beforeRentListRef?._this?.voInfo;
  // 变更后租金计划
  const afterRentListRef = props.afterRentListRef?.value;
  const afterRentVoInfo = afterRentListRef?._this?.voInfo;
  // 变更后租赁条件 是否标准测算的值 standardCalculate 标准:quotation_type.1  非标准:quotation_type.2
  const standardCalculateV = afterConditionInfoVoInfo?.getValue('standardCalculate');
  // 变更后租赁条件 租金计期方式的值
  const whetherEqualPeriodV = afterConditionInfoVoInfo?.getValue('whetherEqualPeriod');
  // 租金计算方式 interestCalcMethod 等额本金：rent_calc_type.1 等额租金：rent_calc_type.2 确定租金：rent_calc_type.3 确定本金：rent_calc_type.4
  const interestCalcMethodV = afterConditionInfoVoInfo?.getValue('interestCalcMethod');
  // console.log(afterConditionInfoVoInfo, beforeRentVoInfo, afterRentVoInfo, _this.voInfo, 'remainTermChange--ww')
  // 判断模版是否都已经加载完毕
  if (afterConditionInfoVoInfo && beforeRentVoInfo && afterRentVoInfo && _this.voInfo) {
    // console.log('all')
    // 标准+等额与租金计划表无需联动，反之联动
    if (!(standardCalculateV === 'quotation_type.1' && (['rent_calc_type.1', 'rent_calc_type.2'].indexOf(interestCalcMethodV) > -1))) {
      // 变更前租金计划 数据
      const beforeRentData = beforeRentVoInfo?.getData();
      // 变更后租金计划 数据
      const afterRentData = afterRentVoInfo?.getData();
      // 变更后剩余期数 非空时
      if (beforeRentVoInfo && afterRentData && (v !== null && v !== undefined)) {
        // 变更前租金计划有多少行
        const nowBeforeIndex = beforeRentData.length;
        // 变更后租金计划有多少行
        const nowAfterIndex = afterRentData.length;
        // 变更后租金计划 在变更起始日changeStartDate 后的 有多少行
        const changeStartDateV = _this.voInfo.getValue('changeStartDate');
        // 变更后租金计划数据 进入页面最初的数据
        const afterRentDataOrig = afterRentListRef?.state.afterRentDataOrig;
        // k 找到第一个大于变更起始日 的数据 index
        const k = beforeRentData.length && beforeRentData.findIndex(item => new Date(item.payDate).getTime() >= new Date(changeStartDateV).getTime());
        if (k >= 0) {
          // 还原大于变更起始日之前的数据
          const colorObj = { background:'transparent !important' };
          const beforeRentItemName = ['payDate', 'totalAmt', 'payCapital', 'payInterest', 'receivedSilverAmt', 'silverRemainingTerm', 'interestAdjustRatio', 'interestAdjustRatio'];
          const afterRentItemName = ['planDate', 'rent', 'corpus', 'interest', 'receivedSilverAmt', 'remainingTerm', 'interestAdjustRatio', 'interestAdjustRatio'];
          afterRentData?.forEach((item, i) => {
            if (i < k) {
              // 变更后租金计划: 期项: rentList  计划日期: planDate  租金: rent 本金: corpus 利息: interest 
              //   收到银票金额: receivedSilverAmt  剩余期限(月): remainingTerm 租金增减比例: interestAdjustRatio  租金增减金额:  interestAdjustAmt
              // 变更前租金计划: 期项: times  计划日期: payDate  租金: totalAmt 本金: payCapital 利息: payInterest 
              //   收到银票金额: receivedSilverAmt  剩余期限(月): silverRemainingTerm 租金增减比例: interestAdjustRatio  租金增减金额:  interestAdjustAmt
              afterRentItemName.forEach((im, p) => item[afterRentItemName[p]] = beforeRentData[i][beforeRentItemName[p]]);
              // 去除数据高亮
              afterRentVoInfo?.setRowStyle(item.__key, colorObj);
            }
          });
          const itemBeforeK = afterRentData.filter((item, i) => i < k);
          // 去除数据高亮
          afterRentVoInfo?.setCellsStyle(itemBeforeK, afterRentItemName, colorObj);
          // 更新变更后租金计划数据
          afterRentVoInfo.setData(afterRentData);
          // 当有大于变更起始日 的数据
          const m = beforeRentData.length - k; // 可修改变更的租金计划 行数
          _this.voInfo.setValueReadonly('remainTerm', false);
          // 当输入的剩余期数 + 第一个大于变更起始日index + 1 大于变更后租金计划行数 则插入行
          // console.log(nowAfterIndex, v, k, m, afterRentDataOrig.length, 'ww')
          if (nowAfterIndex < (v + k + 1)) {
            const defaultD = {
              rentList: '', // 期项
              planDate: '', // 计划日期
              rent: '', // 租金
              corpus: '', // 本金
              interest: '', // 利息
              receivedSilverAmt: '', // 收到银票金额
              remainingTerm: '', // 剩余期限(月)
              interestAdjustRatio: '', // 租金增减比例
              interestAdjustAmt: '', // 租金增减金额
            };
            // 剩余期数小于等于最初总行数 或者 剩余期数大于可修改行数 则插入新行 否则回到最初的值
            if (v <= (afterRentDataOrig.length - k) || v > m) {
              // 剩余期数大于可修改行数 则插入新行
              const hasobj = afterRentDataOrig.filter((item, i) => i > afterRentData.length - 1 && i <= v + k - 1);
              const newObj = new Array(Number(v + k - nowAfterIndex - hasobj.length)).fill(defaultD);
              const newAddObj = JSON.parse(JSON.stringify(newObj));
              // 期项填写
              newAddObj.forEach((item, i) => {
                item.rentList = nowAfterIndex + 1 + hasobj.length + i;
              });
              afterRentVoInfo?.addRows([...hasobj, ...newAddObj], nowAfterIndex);
              afterConditionInfoRef?.afterRentListChangeReady();
            } else {
              // 剩余期数小于可修改行数
              const addobj = beforeRentData.filter((item, i) => i > afterRentData.length - 1 && i <= v + k - 1);
              addobj.forEach(item => {
                item.rentList = item.times; // 期项
                item.planDate = item.payDate; // 计划日期
                item.rent = item.totalAmt; // 租金
                item.corpus = item.payCapital; // 本金
                item.interest = item.payInterest; // 利息
                // item.receivedSilverAmt = item.receivedSilverAmt; // 收到银票金额
                item.remainingTerm = item.silverRemainingTerm; // 剩余期限(月)
              });
              afterRentVoInfo.addRows(addobj, nowAfterIndex);
              afterConditionInfoRef?.afterRentListChangeReady();
            }
          } else if (nowAfterIndex >= (v + k + 1)) {
            // 当输入的剩余期数小于变更后租金计划行数 删除行 从最后开始删除
            const l = v >= 0 ? nowAfterIndex - v - k : 0;
            if (nowAfterIndex) afterRentVoInfo?.removeRows(afterRentData.splice(-l, l));
          }
        } else if (k === -1) {
          // 当没有大于变更起始日 的数据 即 变更后剩余期数为空 且不编辑
          _this.voInfo.setValueReadonly('remainTerm', true);
        }
      }
    }
  }
}

const voInfoValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        resolve && resolve('success');
      }
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetTermChangeInfo"
      formReady={formReady}
      dataReady={dataReady}
      reading={props.readOnly}
      saveMessageEnable={false}
      contextPath="after"
      params={{businessId: props.businessId}}
    />
  )
}

defineExpose({
  _this,
  voInfoValidate,
  remainTermChange,
  limitRentDay
})

</script>
