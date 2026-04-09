<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const infoTableColumns = [
  {
    title: '#',
    dataIndex: 'ope1',
    align: 'center',
    customCell: (_, index) => {
      if (index === 0) return { rowSpan: 9 };
      if (index < 9 && index > 0) return { rowSpan: 0 };
    }
  },
  {
    title: '是否标准测算',
    dataIndex: 'ope2',
    align: 'center',
    customCell: (_, index) => {
      if (index === 0) return { rowSpan: 8 };
      if (index < 8 && index > 0) return { rowSpan: 0 };
    }
  },
  {
    title: '利率表现形式',
    dataIndex: 'ope3',
    align: 'center',
    customCell: (_, index) => {
      if (index === 0) return { rowSpan: 5 };
      if (index < 5 && index > 0) return { rowSpan: 0 };
      if (index === 5) return { rowSpan: 3 };
      if (index > 5 && index < 8) return { rowSpan: 0 };
    }
  },
  {
    title: '租金计期方式',
    dataIndex: 'ope4',
    align: 'center',
    customCell: (_, index) => {
      if (index === 0) return { rowSpan: 4 };
      if (index < 4 && index > 0) return { rowSpan: 0 };
      if (index === 5) return { rowSpan: 2 };
      if (index > 5 && index < 7) return { rowSpan: 0 };
    }
  },
  {
    title: '计息方式',
    dataIndex: 'ope5',
    align: 'center',
    customCell: (_, index) => {
      if (index === 0) return { rowSpan: 2 };
      if (index < 2 && index > 0) return { rowSpan: 0 };
      if (index === 2) return { rowSpan: 2 };
      if (index > 2 && index < 4) return { rowSpan: 0 };
      if (index === 5) return { rowSpan: 2 };
      if (index > 5 && index < 7) return { rowSpan: 0 };
    }
  },
  {
    title: '租金计算方式',
    dataIndex: 'ope6',
    align: 'center',
  },
  {
    title: '调息方式',
    dataIndex: 'ope7',
    align: 'center',
  },
];

const ColumnsData = [{
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '明示利率',
  ope4: '等期',
  ope5: '按期计息',
  ope6: '等额租金',
  ope7: '明示利率等额租金',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '明示利率',
  ope4: '等期',
  ope5: '按期计息',
  ope6: '等额本金',
  ope7: '明示利率固定租金',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '明示利率',
  ope4: '等期',
  ope5: '按日计息',
  ope6: '等额租金',
  ope7: '明示利率等额租金',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '明示利率',
  ope4: '等期',
  ope5: '按日计息',
  ope6: '等额本金',
  ope7: '明示利率固定租金',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '明示利率',
  ope4: '不等期',
  ope5: '按日计息',
  ope6: '自定义本金',
  ope7: '明示利率按日调息',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '隐含利率',
  ope4: '等期',
  ope5: '按期计息',
  ope6: '等额租金',
  ope7: '按金额调息',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '隐含利率',
  ope4: '等期',
  ope5: '按期计息',
  ope6: '自定义租金',
  ope7: '按比例调息',
}, {
  ope1: '租金计划变更',
  ope2: '标准',
  ope3: '隐含利率',
  ope4: '不等期',
  ope5: '按日计息',
  ope6: '自定义租金',
  ope7: '按比例调息',
}, {
  ope1: '租金计划变更',
  ope2: '非标准',
  ope3: '/',
  ope4: '/',
  ope5: '/',
  ope6: '/',
  ope7: '固定利率不调息',
}];

const render = () => {
  return (
    <div class="contractAssetOperationInfo">
      <div class="infoTable">
        <a-table columns={infoTableColumns} data-source={ColumnsData} pagination={false} bordered />
      </div>
      <div class="infoTxt">
        <div class="title">租金计划变更可分为不同场景，其展示字段、可编辑内容、导入模板不同，详情如下：</div>
        <div>【 场景1】：是否标准测算=标准、利率表现形式=明示利率、租金计期方式=等期：</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（1）可变更内容： 变更起始日、利率表现形式、租金计期方式、承租人保证金是否抵扣、第三方保证金是否抵扣、保险费收入、计息方式、租金计算方式（仅可选“等额租金”、“等额本金”）、调息时点；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;①租金计算方式=等额租金：调息方式默认为“明示利率等额租金”不可改；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;②租金计算方式=等额本金：调息方式默认为“明示利率固定本金” 不可改；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;注：该场景不支持线下导入测算表，仅可线上测算；</div>
        <div>【场景2】：是否标准测算=标准、利率表现形式=明示利率、租金计期方式=不等期：</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（1）可变更内容：变更起始日、利率表现形式、租金计期方式、承租人保证金是否抵扣、第三方保证金是否抵扣、保险费收入、调息时点；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（2）默认不可改内容：计息方式默认为“按日计息”、租金计算方式默认为“自定义本金”、调息方式默认为“明示利率按日调息”；</div>
        <div>【场景3】是否标准测算=标准、利率表现形式=隐含利率、租金计期方式=等期：</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（1）可变更内容：变更起始日、利率表现形式、租金计期方式、租金计算方式（仅可选“等额租金”、“自定义租金”）、承租人保证金是否抵扣、第三方保证金是否抵扣、保险费收入、调息时点；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（2）默认不可改内容：计息方式默认为“按日计息”；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;①租金计算方式=等额租金：调息方式默认为“按金额调息”不可改；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;② 租金计算方式=自定义租金：调息方式默认为“按比例调息” 不可改；</div>
        <div>【场景4】是否标准测算=标准、利率表现形式=隐含利率、租金计期方式=不等期：</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（1）可变更内容：变更起始日、利率表现形式、租金计期方式、承租人保证金是否抵扣、第三方保证金是否抵扣、保险费收入、调息时点；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（2）默认不可改内容：计息方式默认为“按日计息”、租金计算方式默认为“自定义租金”、调息方式默认为“按比例调息”；</div>
        <div>【场景5】是否标准测算=非标准：</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（1）可变更内容：变更起始日、承租人保证金是否抵扣、第三方保证金是否抵扣、保险费收入、调息时点；</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;（2）默认不可改内容：调息方式默认为原调息方式不变、调息时点默认为“固定利率”；</div>
      </div>
    </div>
  )
}

</script>

<style lang='less'>
.contractAssetOperationInfo {
  .infoTxt {
    margin: 10px 0;
    .title {
      font-weight: bold;
    }
  }
}
</style>
