<!--
 * @Author: xhan4
 * @Date: 2022-03-17 10:46:56
 * @LastEditTime: 2022-04-01 14:56:28
 * @LastEditors: rhuang
 * @Description:简单详情
-->
<template>
  <button @click="doClick">保存</button>
  <DetailInfo
      :dataReady="dataReady"
      :disabledContainer="false"
      :params="{id: '0114'}"
      dataFormId="demo-PersonSimpleInfo"
  />
</template>
<script lang="jsx" setup>
import {AddressPicker, DataTablePicker, EmbedEditBlock} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object
})

const doClick = () => {
  console.log(12)
}
const getParams = () => {
  console.log('data：', _this.dataInfo.getData())
}
const getParams2 = () => {
  console.log('data2：', _this.dataInfo.getData())
}
const onSelectRow = (keys, rows) => {
  console.log('keys, rows：', keys, rows)
}
const dataReady = (dataInfo) => {
  _this.dataInfo = dataInfo
  dataInfo.setItemText('graduatedFrom', () => <Text>222</Text>)
  console.log(dataInfo, 'dataInfo')

  dataInfo.setItemSuffix('companyAddress', () => {

  })
  dataInfo.setItemTemplate('companyAddress', () => {
    return <AddressPicker/>
  })
  dataInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            params={getParams}
            dataFormId="demo-BeanPersonList"
            pageSize={5}
            title={langData.base.appframe.showCase.chooseInvestmentEnterpriseInformation}
            // iconClick={() => { return false}}
            onOk={(e, row) => {
              dataInfo.setData({name: 'rkxie'})
            }}
            onSelectRow={onSelectRow}
        />
    )
  })
  dataInfo.setItemSuffix('email', () => {
    return (
        <DataTablePicker
            params={getParams2}
            dataFormId="customer-EnterpriseCustomerSummaryList"
            pageSize={5}
            title={langData.base.appframe.showCase.chooseInvestmentEnterpriseInformation}
            onOk={(e, row) => {

            }}
        />
    )
  })
  dataInfo.setItemTemplate('code', () => {
    return (
        <EmbedEditBlock
            dataTable={{
              dataFormId: 'customer-CustomerListForFundManagement',
              params: {extraType: 'FNAC_MANAGER'},
              pageSize: 10,
              selectionType: 'multiple',
              majorKey: 'custId'
            }}
            modal={{
              title: langData.base.appframe.showCase.addAdministrator
            }}
            majorKey='custId'
            name='custName'
        />
    )
  })
  dataInfo.setItemOnChange('hobby', (value) => {
    if (value) {
      dataInfo.setItemRequired('gender', true)
    } else {
      dataInfo.setItemRequired('gender', false)
    }
  }, ['gender'])
}

const onChange = (values) => {
  // console.log(values)
}
</script>
<style lang="less">

</style>
