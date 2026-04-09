<template>
  <component :is='_renderAreaDirectApproveList'></component>
</template>

<script lang="jsx" setup>

import AreaDirectApproveHist from './AreaDirectApproveHist.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
     
    {
      name: '权限切换',
      type: 'secondary',
      selectBind: rows => choseOne(rows),
      onClick: setApproveStatus
    },
    {
      name: '操作记录',
      type: 'secondary',
      onClick: showHist
    },]);
}

const setApproveStatus = () => {
  const selectedRow = _this.voList.getSelectedRow();
  let approveStatus = "Y";
  let content = "确认赋予当前用户独立审批权？";
  if("Y"==selectedRow.approve){
    approveStatus = "N";
    content = "确认取消当前用户的独立审批权？";
  }
  _this.$Modal.confirm({
    title: '权限切换',
    content:content,
    onOk: () => {
      _this.voList.invoke('changeApproveStatus',{id:selectedRow.id,approveStatus:approveStatus}).then(()=>{
        _this.voList.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
      });
    },
    onCancel() {

    }
  })
}

const showHist = () => {
  _this.$openModal(<AreaDirectApproveHist  />, {
    title:"操作记录",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
    },
    refresh: tableRefresh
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

const _renderAreaDirectApproveList = () => {
  return (
      <DataTable
         dataFormId="creditconfig-AreaDirectApprove"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         params={{}}
         autoScroll={true}
      />
  )
}
</script>
<style lang='less'>
</style>

