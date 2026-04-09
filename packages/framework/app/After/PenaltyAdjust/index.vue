<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({
  textVal: '',
  searchVal: '',
  requestData: false,
});

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '罚息减免',
    selectBind: true,
    permissionCode: 'B142',
    type: 'primary',
    onClick: penaltyAdjustApply
  }]);
}

const penaltyAdjustApply = (e, setArg) => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length > 0) {
    setArg && setArg.setLoading(true);
    _this.voList.invoke('apply', {
      contractId: rows[0].contractId,
      contractNumber: rows[0].contractNumber
    }).then((value) => {
      setArg && setArg.setLoading(false);
      _this.$flexTabs.open('罚息减免流程发起', 'After/PenaltyAdjust/PenaltyAdjustProcessor', {
        record: value,
        preId: _this.$param().__id
      });
    }).catch(e => {
      setArg && setArg.setLoading(false);
      console.log('发起罚息减免流程发生错误', e);
      _this.$Message.error(e.message)
    });
  } else {
    _this.$Notify.error('请选择数据行');
  }
}

const doSearch = (values, callback) => {
  state.requestData = true;
  callback();
}

const render = () => {
  return (
    <div style={{ position: "relative" }}>
      <DataTable
        dataFormId="penaltyadjust-PenaltyAdjustList"
        formReady={formReady}
        doSearch={doSearch}
        contextPath="after"
        requestData={state.requestData}
        autoScroll={true}
        pageSize={20}
      />
    </div>
  )
}
</script>
