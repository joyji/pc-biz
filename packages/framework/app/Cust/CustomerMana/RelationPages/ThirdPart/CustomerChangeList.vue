<template>
  <component :is='_renderCustomerChangeList'></component>
</template>

<script lang="jsx" setup>



let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object

})

const state = reactive({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
      [
        {
          name: '查看详情',
          onClick: toDetails
        }
      ]
  )

  _this.voList.setColumnTemplate('changeContent',(text)=>{
    if(text){
      let data = JSON.parse(text);
      return data.map(item=>{
        return <div>
          <span style={{fontWeight:700}}>{item.code&&item.code+':'}</span>&nbsp;
          <span>{item.name}</span>
        </div>
      })
    }else{
      return <div></div>
    }
  })
}

const dataReady = (voList) => {
  _this.voList = voList
};

const toDetails = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn('请选择一条数据')
    return
  }
  _this.voList.invoke('getCustomerChangeKey', selectedRow).then((res)=>{
    _this.$flexTabs.open('客户详情','Cust/CustomerMana/ThirdPart/ThirdPartInfo',{
      id :selectedRow.custId,
      readOnly:true,
      customerChangeKey:res
    })
  });
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderCustomerChangeList = () => {
  return (
      <DataTable
          dataFormId="cust-third_change_his"
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'cust'}
          params={{id: props.param.id}}
      />
  )
}
</script>
<style lang='less'>
</style>

