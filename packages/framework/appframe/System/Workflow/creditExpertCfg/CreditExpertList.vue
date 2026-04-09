<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import CreditExpertListSingle from './CreditExpertListSingle.vue'
import CreditExpertHisList from './CreditExpertHisList.vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      name: '新增',
      type: 'secondary',
      permissionCode: 'B507',
      onClick: add,
    },
    {
      name: '修改',
      type: 'secondary',
      permissionCode: 'B508',
      selectBind: rows => choseOne(rows),
      onClick: modify,
    },
    {
      name: '删除',
      type: 'secondary',
      permissionCode: 'B509',
      onClick: del,
    },
    {
      name: '查看操作记录',
      type: 'secondary',
      permissionCode: 'B510',
      onClick: showHist,
    }]);
}

const add = () => {
  _this.$openModal(<CreditExpertListSingle param={{id:null}} />, {
    title:"新增",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveData((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
  })
}

const modify = () => {
  const row = _this.voList.getSelectedRow()
  _this.$openModal(<CreditExpertListSingle param={{id:row.id}} />, {
    title:"修改",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveData((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
  })
}

const del = () => {
  const rows = _this.voList.getSelectedRows()
  rows.forEach(row => {row.isDeleted=1})
  _this.voList.saveData(rows).then(()=>{
    tableRefresh();
  })
}

const showHist = () => {
  _this.$openModal(<CreditExpertHisList/>, {
    title:"操作记录",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
    },
  })
}

const dataReady = (voList) => {
};

const choseOne = (rows) => {
  return rows.length != 1;
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
      <DataTable
         dataFormId="credit-CreditExpertList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={15}
         selectionType={"multiple"}
         params={{}}
         contextPath="pre"
         autoScroll={true}
      />
  )
}
</script>
<style lang='less'>
</style>

