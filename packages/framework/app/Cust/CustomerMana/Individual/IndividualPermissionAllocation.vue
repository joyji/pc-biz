<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import { Button, DataTable, DataTablePicker, DetailInfo, Message, TopFixed, openModal } from "@amix/components"

import { nextTick, onMounted, reactive } from 'vue'
import { cache } from "@amix/tools";


let _this  = getCurrentInstance().proxy;
const roles = cache.getUser().roles;
const props = defineProps({
  param: Object,
})
const state = reactive({
  showCtr: false,
  custIds: '',
  // receiverUserList: [],
  // manageUserList: [],
  // unselectParam:[],
  // loading: true,
  allocationType:1
})

const allocationType = () => {
  let selectType = null;
  if (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0508' || item.code === 'R0506' || item.code === 'R1401') {
        selectType = '3';
      }
    })
  }
  return selectType;
}

onMounted(() => {
  // Promise.all([_this.$rest.get('/cust/permission/getSubordinateByUserId'), _this.$rest.get('/cust/permission/getChanelRoleUsers'),_this.$rest.get('/cust/permission/getSubordinateByUserId1')]).then(res => {
  //   // if (res[0].code === '00000000' && res[0].data.length > 0) {
  //   //   state.receiverUserList = res[0].data
  //   // }
  //   // if (res[1].code === '00000000' && res[1].data.length > 0) {
  //   //   state.manageUserList = res[1].data;
  //   // }
  //   // if (res[2].code === '00000000' && res[2].data.length > 0) {
  //   //   state.unselectParam = res[2].data;
  //   // }
  //   // state.loading = false
  // }).catch(e => {
  //   _this.$Message.error(e.message || '查询数据失败')
  //   state.loading = false;
  // })
})
const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  let selectType = null;
  if (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0506' || item.code === 'R1401') {
        selectType = '8';
      }
    })
  }
  _this.voinfo.setItemSuffix('ownToName', () => {
    return (
      <DataTablePicker
        dataFormId="system-SelectUserList"
        contextPath="config"
        params={{ userId:cache.getUser().id ,selectType : selectType === null ? '2' : selectType }}
        pageSize={10}
        title='选择接收人'
        onOk={(e, row) => {
          row&& _this.voinfo.setData({
            channelToId:undefined,
            channelToName:undefined,
            ownToId:row.managerId,
            ownToName:row.empName,
          })
        }}
      />
    )
  })
  _this.voinfo.setItemRequired('ownToName',true)
}

const dataReady = (voinfo) => {
     _this.voinfo = voinfo;
    _this.voinfo.setItemRequired('allocationType',false)
    _this.voinfo.setItemRequired('channelToName',false)
    _this.voinfo.setItemVisible('allocationType',false)
    _this.voinfo.setItemVisible('channelToName',false)

}
const formReadyPer = (volist) => {
  _this.volist = volist
  volist.setHeaderTips('如需为客户原归属人保留对该客户的展业权限，可点击上方【保留创建商机权】按钮，若不需要，可点击上方【添加至已选客户信息】按钮把它移到已选区域。')
    _this.volist.addButton([{
    name: '添加至已选客户信息',
    selectBind:true,
    type: "primary",
    onClick: select
  }, {
    name: '保留创建商机权',
    selectBind:true,
    type: "primary",
    onClick: keepCreate
  }])
  _this.headerTemplate = toRaw(_this.volist.getHeaderTemplate())

}

const dataReadyPer = (volist) => {

}
const formReadyAfter = (volist) => {
  _this.afterList = volist;
  _this.afterList.addButton([{
    name: '取消选择接收人',
    type: "primary",
    selectBind:true,
    onClick: unselect
  }])
}

const dataReadyAfter = (volist) => {
  _this.afterList = volist;

}

const keepCreate = () => {
  _this.voinfo.validate(err=>{
    if(err){
      _this.$Message.error('信息录入不完整或录入错误，请确认。')
      // return ;
    }
    _this.afterList.removeRows(_this.volist.getAllSelectedRows())
    _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
      return { 
        ...item, 
        ifReserve: '是', 
        ifReserveVal: 'Y',  
        fromOwnName:item.userName,
        fromOwnId:item.ownId,
        ownName: _this.voinfo.getValue('ownToName'),
        channelManageName: _this.voinfo.getValue('channelToName') 
      }
    }))
    // _this.volist.removeRows(_this.volist.getAllSelectedRows())
  })
}
const select = () => {
  _this.voinfo.validate(err=>{
    if(err){
      _this.$Message.error('信息录入不完整或录入错误，请确认。')
      // return ;
    }else{
       _this.afterList.removeRows(_this.volist.getAllSelectedRows())
      _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
        return {
          ...item,
          ifReserve: '否',
          ifReserveVal: 'N',
          fromOwnName:item.ownIdVirName,
          fromOwnId:item.ownId,
          ownName: _this.voinfo.getValue('ownToName'),
          channelManageName: _this.voinfo.getValue('channelToName')
        }
      }))
      // _this.volist.removeRows(_this.volist.getAllSelectedRows())
    }
  })
}
const unselect = () => {
  _this.afterList.removeRows(_this.afterList.getAllSelectedRows())
}



const tempSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveWithoutValidate(), _this.$rest.post(`/cust/permission/saveTransfer/${applyId}`, { dataList: _this.afterList.getData() })]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })

}

const save = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveData(), _this.$rest.post(`/cust/permission/saveTransfer/${applyId}`, { dataList: _this.afterList.getData() })]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}
const confirm = () =>{
    if(_this.afterList.getData().length===0){
      _this.$Message.error('请选择一条要分配的客户！');
      return;
    }
    if('person' === props.param.custType){_this.voinfo.setValue('allocationType',1) }
    _this.$openLoading();
  _this.$rest.post('/cust/permission/IndivDoAllocation',{
..._this.voinfo.getData(),dataList:_this.afterList.getData()
  }).then(res=>{
    if(res){
        _this.$closeLoading();

        _this.$Message.success("分配成功");
        _this.$refresh()
    }
  }).catch((error)=>{
      _this.$closeLoading();

    _this.$Message.error(error)
  })
}
const cancel= () =>{
  _this.$flexTabs.close(props.param.__id)
}
const _renderEnterpriseInfo = () => {
  // if (state.loading) {
  //   return null;
  // }
  return <TopFixed
  button={<>
    <Button  type={'primary'}onClick={confirm}>确定</Button>
    <Button type="back" style={{marginLeft:'10px'}} onClick={cancel}>取消</Button>
  </>}>
    <div>
      <Fieldset legend="权限分配">
        <DetailInfo
          dataFormId="cust-cust_ent_permission_allocation"
          // params={{applyId: -1}}
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'cust'}
          saveMessageEnable={false}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="客户信息(待选)">
        <DataTable
          dataFormId="cust-cust_individual_permission_allocation_item"
          formReady={formReadyPer}
          dataReady={dataReadyPer}
          selectionType="multiple"
          contextPath={'cust'}
          pageSize={10}
          majorKey='id'
          params={{allocationType: allocationType() === '3' ? allocationType() : state.allocationType}}
          showHeaderTips
        />
      </Fieldset>
      <Fieldset legend="客户信息(已选)">
        <DataTable
          dataFormId="cust-cust_individual_permission_allocation_item2"
          formReady={formReadyAfter}
          dataReady={dataReadyAfter}
          // params={{applyId: -1}}
          selectionType="multiple"
          contextPath={'cust'}
          pageSize={0}
          majorKey='id'
          saveMessageEnable={false}
        />
      </Fieldset>
      
    </div>

  </TopFixed>
}



defineExpose({
  // 暴露方法供父组件调用
  tempSave,
  save
})
</script>
<style lang='less'></style>
  