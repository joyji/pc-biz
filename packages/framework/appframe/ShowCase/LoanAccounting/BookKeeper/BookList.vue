<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:17:33
 * @LastEditTime: 2023-12-07 18:32:54
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: BookList
-->
<template>
  <component :is="_renderBookList"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const formReady = (formList) => {
  _this.formList = formList
  _this.formList.addButton([{
    name: langData.base.appframe.showCase.checkVoucher,
    selectBind: true,
    onClick: openVoucherList
  }])
}

const openVoucherList = () => {
  const row = _this.formList.getSelectedRows()[0]
  _this.$flexTabs.open(`${langData.base.appframe.showCase.proofChargeAccount}`, 'ShowCase/LoanAccounting/BookKeeper/VoucherList', {
    boolCode: row.bookCode
  })
}

const tableRefresh = () => {
  _this.formList.refresh()
}

const _renderBookList = () => {
  return (
      <div>
        <DataTable
            dataFormId="demo-BookList"
            formReady={formReady}
        />
      </div>
  )
}
</script>
<style lang="">

</style>
