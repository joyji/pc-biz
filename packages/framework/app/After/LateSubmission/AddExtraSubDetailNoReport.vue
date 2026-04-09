<!--新增逾期明细页面-->
<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import PersonAmtList from "./PersonAmtList.vue";
import numeral from "numeral";


let _this  = getCurrentInstance().proxy;

const props = defineProps(['params']);

onMounted(() => {
  console.log("例外报送详情未上报新增·······")
  console.log(props.params)

})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('personAmt', (text, record, i) => {
    if(text===undefined||text===null){
      return '--'
    }
    return (<a onClick={() => openPersonAmtPage(text, record, i)}>{numeral(text).format('0,0.00')}</a>)
  })
  _this.voList.addButton(
    []
  )
}

const dataReady = (voList) => {
};

const openPersonAmtPage = (text, record, i) => {
  _this.$openModal(<PersonAmtList param={{capitalScheduleId:record.capitalScheduleId}} />, {
    defaultButton: true,
    title: '人工查账',
    width: '60%',
    onOk: (modal, component, btn) => {


      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

const getSelected = () => {
  return _this.voList.getSelectedRows()
}
const _render = () => {
  return (
    <DataTable
      dataFormId="latesubmission-AddExtraSubDetailNoReport"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{ contractIds: props.params.contractIds }}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>
