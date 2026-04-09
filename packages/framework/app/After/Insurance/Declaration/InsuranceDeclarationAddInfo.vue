<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { TopFixed, Upload } from '@amix/components';
import { reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  id: {
    type: String
  },
  declarationCycle: {
    type: String,
  },
  businessDirection: {
    type: String,
  },
  companyEntity: {
    type: String,
  }
})
const attrs = useAttrs()

const formReady = (voInfo) => {

  _this.voInfo = voInfo
  _this.voInfo.setValue('declarationCycle', props.declarationCycle)
  _this.voInfo.setValue('businessDirection', props.businessDirection)
  _this.voInfo.setValue('companyEntity', props.companyEntity)
  if (!props.id) {
    voInfo.setItemSuffix('contractNo', (value, item) => {
      return appendContractSelectedInput();
    });
  }
  const data = _this.voInfo.getData();
};

const dataReady = (voInfo) => {
};

const saveAll = () => {
  _this.voInfo.saveData().then((value) => {
    _this.$flexTabs.close(attrs.param.__id);
    _this.$flexTabs.refresh(attrs.preId)

  })
}

const handlePlusClick = () => {
  console.log(attrs);
  _this.$flexTabs.close(attrs.param.__id);
};
const appendContractSelectedInput = () => {
  return <DataTablePicker params={{ belongCompany: props.companyEntity }}
    dataFormId="insurance-contractInfoByCompanySelected"
    showPagination={false}
    pageSize={999}
    contextPath="after"
    title='选择合同编号'
    onOk={(e, row) => {
      _this.voInfo.invoke('showInsuranceEquipInfo', row).then((data) => {
        _this.voInfo.setValue('equipmentInfo', data.equipmentInfo)
        _this.voInfo.setValue('deviceAddress', data.deviceAddress)
        _this.voInfo.setValue('amt', data.amt)

        _this.voInfo.setData({
          custName: row.custName,
          contractNo: row.contractNo,
          contractId: row.contractId,
          contractApplyId: row.contractApplyId,
          startDate:row.startDate,
          equipType:row.equipType,
          monthInsuranceRate:row.monthInsuranceRate,
          expectedPremium:row.expectedPremium
        });
      }).catch(e => {
        _this.$Message.error(e.message)
      })

    }} />;
}
const render = () => {
  console.log(props);
  return (
    <div>
      <TopFixed
        button={<>
          <Button type="primary" onClick={saveAll}>确定</Button>
          <Button type="primary" onClick={handlePlusClick} style={{ marginLeft: '10px' }}>取消</Button></>}
      />
      <DetailInfo
        dataFormId="insurance-insuranceDelarationAddInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{
          id: props.id
        }}
      />
    </div>
  )
}
</script>