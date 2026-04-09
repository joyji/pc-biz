<template>
  <component :is='_renderModifyRecord'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly"])

const state = reactive({
  procId:props.param.procId
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [{
      selectBind: false,
      name: '初次提交任务详情',
      onClick: showFirstRecord
    }]
  )
  _this.voList.setColumnTemplate('beforeDesc',(text)=>{
    if(text){
      let data = JSON.parse(text);
      return data.map(item=>{
        return <div>
          <span style={{fontWeight:700}}>{item.title&&item.title+':'}</span>&nbsp;
          <span>{item.content}</span>
        </div>
      })
    }else{
      return <div></div>
    }
  })
  _this.voList.setColumnTemplate('afterDesc',(text)=>{
    let beforeDesc = JSON.parse(record.beforeDesc)
    if(text){
      let data = JSON.parse(text);
      return data.map(item=>{
        let beforeContent = beforeDesc.find(i=>i.title===item.title)['content']
        return <div>
          <span style={{fontWeight:700}}>{item.title&&item.title+':'}</span>&nbsp;
          {beforeContent!==item.content?<span style={{color:'red'}}>{item.content}</span>:<span>{item.content}</span>}
        </div>
      })
    }else{
      return <div></div>
    }
  })
}

const showFirstRecord = ()=>{
  _this.$rest.get(`/pre/projCredit/record/modify/first/${props.param.procId}`, {})
    .then(res => {
         if(res){
            let firstProjId = res.data;
            if(!firstProjId){
              _this.$Message.error("尚未有第一次提交的记录")
            }else{
              _this.$flexTabs.open('项目详情','Pre/Credit/ManageCredit/ProjAudit/ProjModify/ProjModifyMainPage',{
                  projManageId:firstProjId,
                  readOnly:true
              }) 
            }
         }
    })
    .catch(error => {
        // 处理异常
        _this.$Message.error(error)
    })
}

const dataReady = (voList) => {
};

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderModifyRecord = () => {
  return (
      <DataTable
         dataFormId="credit-ModifyRecord"
         formReady={formReady}
         contextPath={'pre'}
         dataReady={dataReady}
         params={{procId :props.param.procId}}
      />
  )
}
</script>
<style lang='less'>
</style>

