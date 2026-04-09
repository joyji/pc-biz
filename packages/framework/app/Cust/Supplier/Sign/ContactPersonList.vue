<!--
 * @Author: rhuang
 * @Date: 2022-03-25 09:53:25
 * @LastEditTime: 2022-04-01 14:56:23
 * @LastEditors: rhuang
 * @Description: bankcardlist
-->

<template>
  <component :is="render"/>
</template>
<script lang="jsx" setup>
import {DataTable, Fieldset} from "@amix/components"

const props = defineProps({
  suppAccessId: String
})

const {proxy} = getCurrentInstance()
const _this = proxy;
_this.roReadOnly = props.readOnly

const tableRefresh = () => {
  _this.formList.refresh()
}

const formReady = (formList) => {
  _this.formList = formList
  _this.formList.setColumnTemplate("suppName", (text, record, i) => {
    return (
        <a
            onClick={() =>
                _this.$flexTabs.open(record.suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
                  custId:record.custCode,
                  id :record.suppId,
                  relationId:record.enterpriseId,
                  custName:record.suppName,
                  readOnly : true
                })
            }
        >
          {text}
        </a>
    );
  });
}

const render = () => {
  return (
      <Fieldset legend="联系人信息">
        <DataTable
            dataFormId="supplier-ContactPersonList"
            formReady={formReady}
            contextPath={'cust'}
            params={{suppAccessId: props.suppAccessId}}
            showPagination={false}
        />
      </Fieldset>
  )
}

defineExpose({
  tableRefresh
})
</script>
<style lang="less">
</style>
