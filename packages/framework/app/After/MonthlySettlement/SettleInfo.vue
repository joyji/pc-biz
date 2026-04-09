<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Select, Button } from '@amix/components';
import { onMounted } from 'vue';

const props = defineProps(['tableRefresh', 'getModal']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  options: [],
  accountPeriod: '',
});

onMounted(() => {
  getOptions();
})

// 获取账期 数据
const getOptions = () => {
  _this.$rest.post('/monthlySettlement/getMonths', {}, null, 'after') .then(res => {
    if (res.code === '00000000') {
      state.options = [];
      res.data.forEach(item => {
        const d = { name: item};
        state.options.push(d)
      });
    }
  }).catch(err1 => {
  });
}

const onSelect = (v) => {
  state.accountPeriod = v;
}

const start = () => {
  if (state.accountPeriod) {
    _this.$rest.post('/monthlySettlement/excute', {
      accountPeriod: state.accountPeriod
    }, null, 'after') .then(res => {
        _this.$Message.success('执行成功！');
        if (res.code === '00000000') {
          props.getModal().close();
          props.tableRefresh()
        }
    }).catch(err1 => {
      _this.$Message.error(err1.message);
    });
  } else {
    _this.$Message.error('请选择账期');
  }
}

const render = () => {
  return (
    <div class="settleInfo">
      <div class="settleInfo-content">
        <label class="label">账期：</label>
        <Select
          options={ state.options } 
          optionField="name" 
          optionName="name" 
          placeholder="请选择" 
          showArrow={false} 
          filterOption={false}
          onSelect={onSelect}
        />
        <Button class="btn" type="primary" onclick={start}>开始</Button>
      </div>
    </div>
  );
}
</script>

<style lang='less'>
.settleInfo {
  height: 100%;
  .settleInfo-content {
    padding: 12px 40px 0;
    display: flex;
    align-items: center;
  }
  .label {
    width: 80px;
    text-align: right;
  }
  .btn {
    margin-left: 10px;
    cursor: pointer;
  }
}
</style>
