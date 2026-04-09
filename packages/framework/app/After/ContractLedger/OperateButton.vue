<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(['operateType', 'contractDetailList', 'roleId', 'content']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  content: props.content,
  specialErr: false
});

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
}

const save = () => {
  return new Promise((resolve, reject) => {
    const selectedRow = _this.voinfo && _this.voinfo.getSelectedRow();
    if (!selectedRow && props.roleId) {
      _this.$Message.error('请至少选择一条！');
      return
    }
    if (!props.roleId && (state.content === null || state.content === undefined || state.content === '')) {
      state.specialErr = true;
      return
    }
    _this.$rest.post('/contractLedger/saveOperateRecord', {
      id: selectedRow?.id || '',
      workNo: selectedRow?.workNo || '',
      operateType: props.operateType,
      content: props.roleId ? selectedRow?.name : state.content,
      contractDetailList: props.contractDetailList,
    }, null, 'after').then(res => {
      if (res.code === '00000000') {
        resolve && resolve();
      } else {
        _this.$Message.error(res.message);
      }
    }).catch(error => {
      _this.$Message.error(error.message);
      // 处理异常
      console.log(error.message);
    });
  });
}

const textAreaChange = () => {
  state.specialErr = !state.content;
}

const render = () => {
  return (
    <div>
      {props.roleId &&<DataTable 
        dataFormId="contractledger-BusinessManagerList"
        formReady={formReady}
        contextPath="after"
        params={{
          roleId: props.roleId,
        }} />
      }
      {!props.roleId && <div class="specialMatters-content">
        <label class="label">特殊事项内容：</label>
        <TextArea rows="4" onChange={textAreaChange} class={state.specialErr ? 'specialContent specialContentError' : 'specialContent'} v-model:value={state.content} showCount="true" customLength={2000}/>
        <div class="specialContentError-txt" style={state.specialErr ? 'display:block' : 'display:none'}>请输入特殊事项内容</div>
      </div>}
    </div>
  );
};
defineExpose({ save });
</script>

<style lang="less">
.specialMatters-content {
  display: flex;
  padding: 14px 10px 0;
  align-items: flex-start;
  flex-wrap: wrap;
  .label {
    width: 150px;
    text-align: right;
    &::before {
      content: '*';
      color: #ff4d4f;
      font-size: 13px;
      margin-right: 4px;
    }
  }
  .specialContent {
    width: 100%;
    flex: 1;
  }
  .specialContentError-txt{
    display: block;
    width: 100%;
    text-indent: 150px;
    color: #ff4d4f;
    font-size: 12px;
  }
}
</style>
<style lang="less" scoped>
:deep(.specialContentError textarea) {
  border-color: #ff4d4f;
}
</style>
