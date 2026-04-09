<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['param'])
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};


const formReady = (volist) => {
  _this.volist = volist;


  _this.volist.addButton([{
    name: '导出',
    permissionCode: 'B504',
    icon: 'Icon-Btn-Download-4',
    onClick: ()=>exportExcel(),
  }]);


}

const dataReady = (volist) =>{
  _this.volist = volist;
  let columns = _this.volist.getColumns();
  for (let i = 13; i < columns.length; i++) {
    columns[i].children = [columns[i + 1], columns[i + 2]]
    columns.splice(i + 1, 2)
  }
}
/**
 * 导出Excel
 */
const exportExcel = () => {
  const data = _this.volist.getData();
  if (data.length > 0) {
    _this.$rest.download('/riskModelResult/exportExcel', 'post', {
      dataJsonStr: JSON.stringify(data)
    });
  }
};


const render = () => {
  return <div>
    <DataTable
        dataFormId="credit-RiskModelResult"
        formReady={formReady}
        dataReady={dataReady}
        nospaces
        // autoScroll={true}
        shouldGetMeta={false}
        pageSize={20}
        closeSelection={true}
        contextPath={'pre'}
    />
  </div>;

}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
