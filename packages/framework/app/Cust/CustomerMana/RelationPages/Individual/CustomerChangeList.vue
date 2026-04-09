<template>
  <component :is='_renderCustomerChangeList'></component>
</template>

<script lang="jsx" setup>



let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param: Object

})

const state = reactive({})

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton(
      [
        {
          name: '查看详情',
          onClick: toDetails
        }
      ]
  )

  insThis.voList.setColumnTemplate('changeContent',(text)=>{
    if(text){
      let data = JSON.parse(text);
      return (
        <div style={{ display: 'flex', flexWrap: 'wrap'}}>
          {
            data.map(item => {
              return <div>
                <span style={{ fontWeight: 700 }}>{item.code && item.code + ':'}</span>&nbsp;
                <span>{item.name}</span>&nbsp;&nbsp;&nbsp;&nbsp;
              </div>
            })
          }
        </div>
      )
    }else{
      return <div></div>
    }
  })
}

const dataReady = (voList) => {
  insThis.voList = voList
};

const toDetails = () => {
  const selectedRow = insThis.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn('请选择一条数据')
    return
  }
  insThis.voList.invoke('getCustomerChangeKey', selectedRow).then((res)=>{
    _this.$flexTabs.open('客户详情','Cust/CustomerMana/Individual/IndividualInfo',{
      id :selectedRow.custId,
      readOnly:true,
      customerChangeKey:res
    })
  });
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderCustomerChangeList = () => {
  return (
      <DataTable
          dataFormId="cust-enterprise_change_his"
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'cust'}
          params={{id: props.param.id}}
      />
  )
}

defineExpose({
  tableRefresh
})
</script>
<style lang='less'>
</style>

