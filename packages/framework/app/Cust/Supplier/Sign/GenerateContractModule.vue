<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import SuppContractDocumentList from './SuppContractDocumentList.vue';
import { ContractTemplateTable ,ContractLayout} from "@amix/components";

const props = defineProps({
  suppCoopSignId: String,
  taskDefKey: String,
  readOnly: Boolean,
  setItemRequired:Function,
  getValue:Function
})

const _this = getCurrentInstance().proxy;
_this.resourceUrl = `/workflow/resource/taskResource/111`;
_this.summaryUrl = `/workflow/query/workflowTask/121`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=123`;
const confirmSignListRef=ref();
const contractTemplateTableRef = ref();


const state = reactive({
  selectedRows: [],
  withRefreshBtn: props.taskDefKey === 'CooperationSignFlow_01' && !props.readOnly,
  loading: false,
  listVM: null,
  dataTable: null,
  dataList:[
  ]
});
onMounted(() => {
  refreshTemplate();
})


const createContract = () => {
  // 生成合同需要加弹出框
  // 上传成功之后会走这个方法
  _this.$openLoading('生成合同中...', 2000)
  const allContractList = contractTemplateTableRef.value.getAllContractList();
  const url = `/supp/contract/createContract`
  _this.$rest.post(url,{'suppCoopSignId':props.suppCoopSignId,allContractList}).then((value) => {
    _this.$closeLoading()
    _this.$Message.success('生成合同成功')
    confirmSignListRef.value.tableRefresh();
  }).catch(err => {
    _this.$closeLoading()
    _this.$Message.error(err?.message)
  })
}


const refreshTemplate = ()=>{
  const url = `/supp/contract/refreshTemplate`
  _this.$rest.post(url,{'suppCoopSignId':props.suppCoopSignId}).then((value) => {
    contractTemplateTableRef&&contractTemplateTableRef.value&&contractTemplateTableRef.value.refreshContract(value.data);
  })
}

const render = () => {
  return (
    <>
      {!state.withRefreshBtn ? <> <Fieldset legend="生成合同"><SuppContractDocumentList ref={confirmSignListRef} suppCoopSignId={props.suppCoopSignId} actionId={props.actionId} taskDefKey={props.taskDefKey} getValue={props.getValue} setItemRequired={props.setItemRequired} readOnly={props.readOnly} signStatus='INIT,FAILED' /></Fieldset></>
        : <div>
          <Fieldset legend="生成合同">
            <ContractLayout generateContractEvent={createContract} refreshTemplateEvent={refreshTemplate}
              readOnly={!state.withRefreshBtn} withRefreshBtn={state.withRefreshBtn}>
              {{
                templatetable: () => <div>
                  <ContractTemplateTable ref={contractTemplateTableRef} readOnly={!state.withRefreshBtn}
                    dataList={state.dataList} />
                </div>,
                contactlist: () => <SuppContractDocumentList ref={confirmSignListRef}
                  suppCoopSignId={props.suppCoopSignId}
                  actionId={props.actionId} taskDefKey={props.taskDefKey}
                  getValue={props.getValue}
                  setItemRequired={props.setItemRequired}
                  readOnly={props.readOnly} signStatus='INIT,FAILED' />
              }}
            </ContractLayout>
          </Fieldset>
        </div>
      }</>
  )

}
defineExpose({
  // saveWithoutValidate
})
</script>
<style lang="less">
.pnlUploader {
  padding: 12px 0;
  display: flex;
  align-items: center;

  .uploadItem {
    margin-right: 80px;

    .flexItem {
      display: flex;
      align-items: center;

      .require {
        color: red;
        padding: 0 5px;
      }
    }

    .desc {
      width: 100%;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.40);
      letter-spacing: 0;
      line-height: 20px;
      padding-top: 8px;
    }
  }
}
</style>