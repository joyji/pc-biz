<template>
  <component :is='render'></component>
</template>
  
<script setup lang='jsx'>

import { openCustDetailPage, openContractDetailPage } from'@/hooks/useAfterApiHook';

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const formReady = async (voList) => {
  _this.voList = voList;
  // 资产处置经理 (R0504)、资产运营经办（R0514）、资产运营经理（R0502）、资产经理（R0503）、业务支持（R0205）、省区经理（R0203）、产品渠道经理（R0302）、区域负责人（R0202）需要展示新增按钮
  voList.addButton([{
    name: '资产变更',
    type: 'primary',
    selectBind: true,
    permissionCode: 'B280',
    onClick: doContractAssetChange
  }]);
  // 业务合同编号 contractNo
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => { toContractDetail(record) }}>{record.contractNo}</a>
  });

  _this.voList.setColumnTemplate('repaymentCustName', (text, record, i) => {
    return <a onClick={() => { openCustDetailPage(_this, record.repaymentCustId, true) }}>{record.repaymentCustName}</a>
  });
  _this.voList.setColFixed(['contractNo', 'repaymentCustName','bizType','bizDirectionBigName','contractStatusName'], "left");

}

// 合同详情
const toContractDetail = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: '1',
    contractId: record.contractId,
    supplierId: record.supplierId,
    projNo: record.projNo,
  });
}

const doContractAssetChange = (e, setArg) => {
  const rows = _this.voList.getSelectedRows();
  const contractNumber = rows[0].contractNo;
  setArg && setArg.setLoading(true);
  _this.$rest.get('/assetchange/queryContractFinancingInfo', {
    contractNumber
  }, null, 'after').then((res) => {
      if(res.data){
            _this.$Modal.confirm({
          title: '提示',
          content: '该项目已被资产证券化锁定，请知悉！',
          okText: '继续发起',
          onOk: () => {
            _this.$openLoading()
            _this.voList.invoke('apply', {
              repaymentCustId:rows[0].repaymentCustId,
              projNo:rows[0].projNo,
              contractNo: rows[0].contractNo,
              contractApplyId: rows[0].contractApplyId
            }).then((value) => {
              _this.$closeLoading()
              setArg && setArg.setLoading(false);
              _this.$flexTabs.open('资产变更流程发起', 'After/AssetChange/ContractAssetChangeProcessor', {
                record: value,
                preId: _this.$param().__id
              });
            }).catch(e => {
            _this.$closeLoading()
              setArg && setArg.setLoading(false);
              if(e.type === "BizException"){
                _this.$Message.error(e.message);
              }else{
                _this.$Message.error('发起资产变更流程发生错误');
              }
            });
          }
        });
        setArg && setArg.setLoading(false);
      }else{
        _this.$Modal.confirm({
          title: "提示",
          content: "确认发起资产变更？",
          onOk: () => {
            _this.$openLoading()
            _this.voList.invoke('apply', {
              repaymentCustId:rows[0].repaymentCustId,
              projNo:rows[0].projNo,
              contractNo: rows[0].contractNo,
              contractApplyId: rows[0].contractApplyId
            }).then((value) => {
              _this.$closeLoading()

              setArg && setArg.setLoading(false);
              _this.$flexTabs.open('资产变更流程发起', 'After/AssetChange/ContractAssetChangeProcessor', {
                record: value,
                preId: _this.$param().__id
              });
            }).catch(e => {
              _this.$closeLoading()

              setArg && setArg.setLoading(false);
              if(e.type === "BizException"){
                _this.$Message.error(e.message);
              }else{
                _this.$Message.error('发起资产变更流程发生错误');
              }
            });
          },
          afterClose: () => {
            setArg && setArg.setLoading(false);
          }
        });
      }
    });
}

const render = () => {
  return (<DataTable
      dataFormId="assetchange-ContractAssetChangeList"
      formReady={formReady}
      contextPath="after"
      pageSize={20} 
      autoScroll={true}
  />)
}

</script>
  