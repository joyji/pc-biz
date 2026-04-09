<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
// import { nextTick } from 'vue';


const _this = getCurrentInstance().proxy;

const props = defineProps(["payer"]);

const state = reactive({
  contractId: ''
})
const selectedRow = (keys, rows) => {
  state.contractId = rows[0].contractId;
  // nextTick(() => {
  //   tableRefresh();
  // });
};

// const tableRefresh = () => {
//   _this.voList.refresh();
// };
const dataReady = (voList) => {
  _this.voList = voList;
}
const render = () => {
  return (
    <div>
      <div>
        <Fieldset legend="逾期合同信息">
          <div className='tips'>点击不同业务合同，查看对应租金计划。</div>
          <DataTable dataFormId="collection-PayerOverdueContractList"
            params={{ payer: props.payer }}
            contextPath="after"
            onSelectRow={selectedRow}
            canSelect={true}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="租金计划">
          <DataTable dataFormId="collection-PayerOverdueRentPlanList"
            params={{ contractId: state.contractId }}
            contextPath="after"
            dataReady={dataReady}
            pageSize={0}
            scroll={{y:240}}
          />
        </Fieldset>
      </div>
    </div>
  );
};
</script>
<style lang="less">
.tips{
  margin: 8px 0 0 8px;
  color: red;
  font-size: 16px;
}
</style>
