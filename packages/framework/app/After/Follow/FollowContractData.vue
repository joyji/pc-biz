<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { ContractTemplateTable, ContractLayout } from "@amix/components";
import FollowContractDocumentList from './FollowContractDocumentList.vue';
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  followId: String,
  flowType: String,
  readOnly: Boolean,
  getLesseeName: Function
});
const state = reactive({});
onMounted(() => {
  getContractList();//初始化 state.dataList
});

const contractDocumentListRef = ref(null);
const contractTemplateTableRef = ref(null);
const generateContract = () => {
  // 生成合同需要加弹出框
  // 上传成功之后会走这个方法
  //TODO
  const templates = []
  const templateArray = contractTemplateTableRef.value.getAllContractList();
  for (let item of templateArray) {
    const contractWordDetails = item?.contractWordDetail || []
    for (let contractWordDetail of contractWordDetails) {
      const selecteds = contractWordDetail?.selecteds || []
      for (let selectedId of selecteds) {
        const templateDetails = contractWordDetail?.templateDetail || []
        for (let templateDetail of templateDetails) {
          if (templateDetail?.templateId === selectedId && templateDetail?.templateNo) {
            templates.push({
              docNo: templateDetail?.templateNo,
              docName: templateDetail?.templateName,
              docSmallType: contractWordDetail?.templateShowClassifyDetail,
              signOrder: contractWordDetail?.esignOrder || 1,
            })
          }
        }
      }
    }
  }
  if (templates.length <= 0) {
    _this.$Message.info('请先勾选合同模板')
    return
  }
  _this.$openLoading('生成合同中。。。')
  _this.$rest.post(`/follow/generateContract`, {
    'contractId': props.contractId,
    'followId': props.followId,
    'flowType': props.flowType,
    'templates' : templates
  }, null, 'after').then(res => {
    _this.$closeLoading()
    _this.$Message.info('生成合同成功')
    contractDocumentListRef.value.tableRefresh()
  }).catch(err => {
    _this.$closeLoading()
    _this.$Message.error(err?.message)
    contractDocumentListRef.value.tableRefresh()
  })
};

/** 获取候选模板树 */
const getContractList = (followType) => {
  _this.$rest.post('/follow/getTemplateTree',{
    'contractId': props.contractId,
    'followId': props.followId
  }, null, 'after').then(res => {
    if (res.data) {
      contractTemplateTableRef.value?.refreshContract(res.data)
    }
  }).catch(err => {
    _this.$Message.error(`获取合同待选列表失败: ${err.message}`)
  })
}

const render = () => {
  return (
    <div>
      <Fieldset legend="合同文件资料" showArrow={true} expanded={true}>
        <ContractLayout generateContractEvent={generateContract} withSealList={false} refreshTemplateEvent={getContractList} readOnly={props.readOnly}>
          {{
            templatetable: () =>
              <ContractTemplateTable ref={contractTemplateTableRef} dataList={[]} readOnly={props.readOnly}/>
            ,
            contactlist: () =>
              <FollowContractDocumentList ref={contractDocumentListRef} readOnly={props.readOnly} contractId={props.contractId} followId={props.followId} getLesseeName={props.getLesseeName}/>
          }}
        </ContractLayout>
      </Fieldset>
    </div>
  );
};
defineExpose(({
}))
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
