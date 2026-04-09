<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { ContractTemplateTable, ContractLayout } from "@amix/components";
import PaymentContractDocumentList from './PaymentContractDocumentList.vue';
let _this = getCurrentInstance().proxy;
const props = defineProps({
  actionId: String,
  applyId: String,
  taskDefKey: String,
  relationType: String,
  readOnly: Boolean,
  onChangeContract: Function,
  saveAll: Function
});

const state = reactive({});
onMounted(() => {
  if (props.relationType === 'FinancingFund' && props.taskDefKey === 'PaymentApplyFlow_04') {
    getContractList();//初始化 state.dataList
  }
});

const contractDocumentListRef = ref(null);
const contractTemplateTableRef = ref(null);

/** 生成合同 */
const generateContract = () => {
  _this.$openLoading('合同生成中，请稍等...');

  //生成前进行数据保存校验
  props.saveAll && props.saveAll().then(data => {
    //获取勾选的合同模板信息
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
      _this.$Message.info('请先勾选合同模板');
      _this.$closeLoading();
      return
    }

    const allData = contractDocumentListRef.value.getAllData();
    if (allData && allData.length > 0) {
      //如果存在签约中、撤销中的，则提示“#文件名称#正在签约中/撤销中，请等待签约完成后操作~;”
      const templateNos = templates.map(item => item.docNo);
      const signingFileNames = allData.filter(item => templateNos.includes(item.tplNo))
        .filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'RECALLING')
        .map(item => item.lastFileName + '正在签约中/撤销中，请等待签约完成后操作!');
      if (signingFileNames && signingFileNames.length > 0) {
        _this.$Message.error(signingFileNames.join('\n'));
        _this.$closeLoading();
        return;
      }
    }

    _this.$rest.post(`/payment/generateContract/${props.actionId}`, templates, null, 'after').then(res => {
      _this.$Message.info('生成合同成功');
      _this.$closeLoading();
      contractDocumentListRef.value.tableRefresh();
    }).catch(err => {
      _this.$Message.error(err?.message);
      _this.$closeLoading();
      contractDocumentListRef.value.tableRefresh();
    })

  }).catch(err => {
    _this.$Message.error(err?.message || '保存失败！');
    _this.$closeLoading();
  })
};

/** 获取候选模板树 */
const getContractList = () => {
  _this.$rest.post('/payment/template/getTemplateTree', {}, null, 'after').then(res => {
    if (res.data) {
      contractTemplateTableRef.value.refreshContract(res.data)
    }
  }).catch(err => {
    _this.$Message.error(`获取合同待选列表失败: ${err.message}`)
  })
}

const render = () => {
  return (
    <div>
      {(props.relationType === 'FinancingFund' && props.taskDefKey === 'PaymentApplyFlow_04') ?
        <ContractLayout generateContractEvent={generateContract} withSealList={false} withRefreshBtn={true} refreshTemplateEvent={getContractList} readOnly={props.readOnly}>
          {{
            templatetable: () =>
              <ContractTemplateTable ref={contractTemplateTableRef} dataList={[]} readOnly={props.readOnly} />
            ,
            contactlist: () =>
              <PaymentContractDocumentList ref={contractDocumentListRef} readOnly={props.readOnly} actionId={props.actionId} applyId={props.applyId} onChangeContract={props.onChangeContract} />
          }}
        </ContractLayout>
        :
        <PaymentContractDocumentList ref={contractDocumentListRef} readOnly={props.readOnly || props.taskDefKey !== 'PaymentApplyFlow_04'} actionId={props.actionId} applyId={props.applyId} onChangeContract={props.onChangeContract} />
      }
    </div>
  );
};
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
