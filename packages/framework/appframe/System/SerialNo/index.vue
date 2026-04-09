<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-13 17:33:19
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-13 17:37:30
 * @FilePath: /roface_vue/appframe/System/SerialNo/index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    name: '刷新序列号',
    icon: 'Icon-Menu-Refresh2',
    onClick: refreshSerialNo
  }]);
};

const refreshSerialNo = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows < 1) {
    _this.$Notify.info("请先选择需要刷新的主键！")
    return;
  }
  const serialNoIds = selectedRows.map((row) => row.id);

  _this.voList.invoke('refreshSerialNo', {...serialNoIds})
      .then((data) => {
        _this.$Notify.success('刷新成功');
        _this.voList.refresh && _this.voList.refresh();
      })
      .catch((error) => {
        _this.$Notify.error(error);
      });

}

const render = () => {
  return (
      <DataTable
          dataFormId="system-SerialNoList"
          formReady={formReady}
          selectionType={'multiple'}
          majorKey="id"
      />
  )
}
</script>

<style lang="less">
</style>
