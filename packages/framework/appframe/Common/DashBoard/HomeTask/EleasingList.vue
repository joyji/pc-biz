<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { onMounted, onUnmounted, watch } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    users: Array,
    param: Object,
    contextPath: String,
    height: Number,
    setEleasingTotal:Function,
    calcHeight:Function
})
const state = reactive({
    height: props.height
})

watch(
    () => props.height,
    (newHeight, oldHeight) => {
        if (newHeight !== oldHeight) {
            state.height = newHeight
        }
    }
)
watch(()=>state.data,(newData,oldData)=>{
  if(newData&&oldData&&(newData.flowId!==oldData.flowId||newData.flowsTotal!==oldData.flowsTotal)){
    _this.voList.refresh()
  }
},{deep:true})
const getEleasingTodoOverview = ()=>{
 _this.interval =  setInterval(()=>{
    _this.$rest.post('/exsystem/eleasing/getEleasingTodoOverview',{},{},'config').then(r=>{
    if(r.code==='00000000'){
      state.data = JSON.parse(r.data).result.data
      console.log(state.data);
    }
  })
  },5000)
}
onMounted(()=>{
  getEleasingTodoOverview()
})
onUnmounted(()=>{
  if(_this.interval){
    clearInterval(_this.interval)
  }
})
const formReady = (dataTable) => {
    _this.voList = dataTable
    _this.voList.setColumnTemplate('serialNo',(text,record)=>{
      return <a onClick={()=>window.open(record.redirectUrl,'_blank','noopener noreferrer')}>{text}</a>

    })
  // _this.voList.addButton([
  //   {
  //     name: '导出清单',
  //     type: 'primary',
  //     onClick: downloadTask
  //   }
  // ]);
}

const dataReady = (voList) =>{
  props.setNotifyTotal&&props.setEleasingTotal(_this.voList.getPagination().totalCount)
}
const render=()=>{
    return (
      <div style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
<DataTable
      dataFormId="workflow-EleasingTodoList"
      contextPath={'config'}
      formReady={formReady}
      dataReady={dataReady}
      pageSize={20}
      minusY={20}
      autoScroll={true}
    />
  </div>

    )
}

const refresh = () => {
  _this.voList.refresh()
}

defineExpose({
  refresh
})
</script>
<style lang='less'>

</style>
