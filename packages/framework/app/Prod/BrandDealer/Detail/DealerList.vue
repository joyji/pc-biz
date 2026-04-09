<template>
  <component :is="_renderDealerList"/>
</template>

<script lang="jsx" setup>
import {DataTable} from "@amix/components"


let _this  = getCurrentInstance().proxy

 const selectData=[]
const props = defineProps({
  userId: String,
  refresh: Function
})
_this.templateId = props.userId
const state = reactive({
  userId: props.userId
})

const formReady = (voList) => {
  // 111111
  
  _this.voList = voList
}
const dataReady = (voList) => {
  _this.voList = voList
}


const getDealerData=()=>{
  const result={}
  result.data=_this.voList.getData();
  return result;
}

const dealerListSave = (cb) => {
  // 当前选中的数据
  const selectedRows = _this.voList.getSelectedRows();
  selectData.push(selectedRows)
  if (typeof selectedRows === 'undefined') {
    _this.$Message.info("未勾选数据");
  } else {
    cb(selectedRows)
  }
}
const getSelectedRows = ()=>{
  return _this.voList.getAllSelectedRows();
}


const _renderDealerList = () => {
  return (
      <div>
        <DataTable
            dataFormId="cust-brand_dealer_select_list"
            contextPath="cust"
            pageSize={10}
            majorKey="id"
            formReady={formReady}
            params={{ userId: _this.$cache.getUser().id}}
            disabledContainer={true}
            selectionType="multiple"
            />
      </div>
  )
}
defineExpose({
  dealerListSave,
  getDealerData,
  getSelectedRows
})

</script>
<style lang="less">

</style>
