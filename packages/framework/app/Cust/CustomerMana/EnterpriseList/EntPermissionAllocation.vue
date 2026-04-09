<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {Button, DataTable, DataTablePicker, DetailInfo, Message, TopFixed, openModal} from "@amix/components"

import {nextTick, onMounted, reactive} from 'vue'
import {cache} from "@amix/tools";


let _this  = getCurrentInstance().proxy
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
  allocationType: undefined,
  afterReady: false,
  infoReady:false,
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
  let selectType = null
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
            params={{userId: cache.getUser().id, selectType: selectType === null ? '2' : selectType}}
            pageSize={10}
            title='选择接收人'
            onOk={(e, row) => {
              row && _this.voinfo.setData({
                channelToId: undefined,
                channelToName: undefined,
                ownToId: row.managerId,
                ownToName: row.empName,
              })
            }}
        />
    )
  })
  _this.voinfo.setItemSuffix('channelToName', () => {
    return (
        <DataTablePicker
            dataFormId="system-SelectUserList"
            contextPath="config"
            params={{userId: cache.getUser().id, selectType: selectType === null ? '3' : selectType}}
            pageSize={10}
            title='选择渠道经理'
            onOk={(e, row) => {
              row && _this.voinfo.setData({
                channelToId: row.managerId,
                channelToName: row.empName,
                ownToId: undefined,
                ownToName: undefined,
              })

            }}
        />
    )
  })
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  let roleCodeList = _this.$cache.getUser().roles.map(item => item.code)
  // 区域总监
  if(roleCodeList.includes('R0202') || roleCodeList.includes('R0201') || roleCodeList.includes('R0105') || roleCodeList.includes('R0301')){
    if(roleCodeList.includes('R0202') && ( roleCodeList.includes('R0201') || roleCodeList.includes('R0105') || roleCodeList.includes('R0301'))){
      // 全选
    }
    if(roleCodeList.includes('R0202') && !(roleCodeList.includes('R0201') || roleCodeList.includes('R0105'))){
      _this.voinfo.setValue('allocationType', '1');
      _this.voinfo.setValueReadonly('allocationType', true)
    }
  } else if (roleCodeList.includes('R0508') || roleCodeList.includes('R0506') || roleCodeList.includes('R1401')){
    // 销售运营经理（R0508）、战略运营组负责人（R0506）、系统管理员
    // 全选
  }else{
    // 不让选
    _this.voinfo.setValue('allocationType', '');
    _this.voinfo.setValueReadonly('allocationType', true)
  }

  _this.voinfo.setItemOnChange('allocationType', changeAllocationType)
  changeAllocationType(_this.voinfo.getValue('allocationType'))
  state.infoReady = true

}
const formReadyPer = (volist) => {
  _this.volist = volist
  volist.setHeaderTips('如需为客户原归属人保留对该客户的展业权限，可点击上方【保留创建商机权】按钮，若不需要，可点击上方【添加至已选客户信息】按钮把它移到已选区域。')
  _this.volist.addButton([{
    name: '添加至已选客户信息',
    selectBind: true,
    type: "primary",
    onClick: select
  }, {
    name: '保留创建商机权',
    selectBind: true,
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
    selectBind: true,
    onClick: unselect
  }])
  _this.afterList.setColumnTemplate('ifReserve',(text)=>{
    console.log(text.split('是').length);
    if(text.split('是').length>1){
      return (<><span>是</span><span style={{color:'red'}}>{text.split('是')[1]}</span></>)
    }
    return <span>{text}</span>
  })
}

const dataReadyAfter = (volist) => {
  _this.afterList = volist;
  state.afterReady = true;

}

const keepCreate = () => {
  _this.voinfo.validate(err => {
    if (err) {
      _this.$Message.error('请先选择分配类型以及权限接收人。')
      return;
    }
    _this.afterList.removeRows(_this.volist.getAllSelectedRows())
    _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
      return {
        ...item,
        ifReserve: '是',
        ifReserveVal: 'Y',
        ownName: _this.voinfo.getValue('ownToName'),
        channelManageName: _this.voinfo.getValue('channelToName')
      }
    }))
    // _this.volist.removeRows(_this.volist.getAllSelectedRows())
  })
}
const select = () => {
  _this.voinfo.validate(err => {
    if (err) {
      _this.$Message.error('请先选择分配类型以及权限接收人。')
      return ;
    }
    if (state.allocationType == '1') {
      _this.$rest.post('/cust/permission/checkRelationProAndCtr', {custIds: _this.volist.getAllSelectedRows().map(item => item.id)}).then(res => {
        if (res.code === '00000000') {
          if (res.data.errMsg) {
            _this.$Modal.confirm({
              title: '确认',
              width: 600,
              content: res.data.errMsg.split(';').map(item => <div>{item}</div>),
              okText: '保留',
              cancelText: '不保留',
              onOk: () => {
                return new Promise((resolve, reject) => {
                  _this.afterList.removeRows(_this.volist.getAllSelectedRows())
                  _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
                    if (res.data.dataList.map(item => item.custId).includes(item.id)) {
                      let tips = res.data.dataList.find(i => i.custId === item.id)?.tips ? '是('+res.data.dataList.find(i => i.custId === item.id)?.tips+')' : '是';
                      return {
                        ...item,
                        ifReserve: tips,
                        ifReserveVal: 'Y',
                        ownName: _this.voinfo.getValue('ownToName'),
                        channelManageName: _this.voinfo.getValue('channelToName')
                      }
                    }
                    return {
                      ...item,
                      ifReserve: '是',
                      ifReserveVal: 'Y',
                      ownName: _this.voinfo.ownToName,
                      channelManageName: _this.voinfo.channelToName
                    }
                  }))
                  // _this.volist.removeRows(_this.volist.getAllSelectedRows())
                  resolve()
                })
              },
              onCancel: () => {
                return new Promise((resolve, reject) => {
                  _this.afterList.removeRows(_this.volist.getAllSelectedRows())
                  _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
                    return {
                      ...item,
                      ifReserve: '否',
                      ifReserveVal: 'N',
                      ownName: _this.voinfo.getValue('ownToName'),
                      channelManageName: _this.voinfo.getValue('channelToName')
                    }
                  }))
                  // _this.volist.removeRows(..._this.volist.getAllSelectedRows(),)

                  resolve()
                })
              }

            })
          } else {
          _this.afterList.removeRows(_this.volist.getAllSelectedRows())
            _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
              return {
                ...item,
                ifReserve: '否',
                ifReserveVal: 'N',
                ownName: _this.voinfo.getValue('ownToName'),
                channelManageName: _this.voinfo.getValue('channelToName')
              }
            }))
            // _this.volist.removeRows(_this.volist.getAllSelectedRows())
          }
        }
      })
    } else {
      _this.afterList.removeRows(_this.volist.getAllSelectedRows())
      _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item => {
        return {
          ...item,
          ifReserve: '否',
          ifReserveVal: 'N',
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

const changeAllocationType = (value => {
  state.allocationType = value;
  if (!value) {
    _this.voinfo.setItemVisible('ownToName', false)
    _this.voinfo.setItemRequired('ownToName', false)

    _this.voinfo.setItemVisible('channelToName', false)
    _this.voinfo.setItemRequired('channelToName', false)

  } else {
    if (value == '1') {
      //归属人
      _this.voinfo.setItemVisible('ownToName', true)
      _this.voinfo.setItemRequired('ownToName', true)

      _this.voinfo.setItemRequired('channelToName', false)
      _this.voinfo.setItemVisible('channelToName', false)
      // _this.volist.setHeaderTemplate(_this.headerTemplate)
      _this.afterList.setColumnVisible('ifReserve', true)

    } else {
      //渠道经理
      _this.voinfo.setItemVisible('ownToName', false)
      _this.voinfo.setItemRequired('ownToName', false)

      _this.voinfo.setItemVisible('channelToName', true)
      _this.voinfo.setItemRequired('channelToName', true)
      // _this.volist.setHeaderTemplate(_this.headerTemplate.filter(item => item.props.name === '确认选择'))
      _this.afterList.setColumnVisible('ifReserve', false)


    }
  }

})

const tempSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveWithoutValidate(), _this.$rest.post(`/cust/permission/saveTransfer/${applyId}`, {dataList: _this.afterList.getData()})]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })

}

const save = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveData(), _this.$rest.post(`/cust/permission/saveTransfer/${applyId}`, {dataList: _this.afterList.getData()})]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}
const confirm = () => {
  if (_this.afterList.getData().length === 0) {
    _this.$Message.error('无权限分配信息。');
    return;
  }
  _this.$openLoading();
  _this.$rest.post('/cust/permission/doAllocation', {
    ..._this.voinfo.getData(), dataList: _this.afterList.getData()
  }).then(res => {
    _this.$closeLoading();
    _this.$Message.success('分配成功');
    _this.$refresh()
  }).catch((error)=>{
      _this.$closeLoading();
      _this.$Message.error(error.message)
  })
}
const cancel = () => {
  _this.$flexTabs.close(props.param.__id)
}
const _renderEnterpriseInfo = () => {
  // if (state.loading) {
  //   return null;
  // }
  return <TopFixed
      button={<>
        <Button type={'primary'}onClick={confirm}>确定</Button>
        <Button type="back" style={{marginLeft: '10px'}} onClick={cancel}>取消</Button>
      </>}>
    <div>
      <Fieldset legend="权限分配">
        {state.afterReady &&
            <DetailInfo
                dataFormId="cust-cust_ent_permission_allocation"
                // params={{applyId: -1}}
                formReady={formReady}
                dataReady={dataReady}
                contextPath={'cust'}
                saveMessageEnable={false}
            />
        }
      </Fieldset>
    </div>
    {
      <div>
        <Fieldset legend="客户信息(待选)">
          {state.infoReady&&<DataTable
              dataFormId="cust-cust_ent_permission_allocation_item"
              formReady={formReadyPer}
              dataReady={dataReadyPer}
              selectionType="multiple"
              majorKey={'id'}
              contextPath={'cust'}
              pageSize={10}
              params={{allocationType: allocationType() === '3' ? allocationType() : state.allocationType}}
              showHeaderTips
          />}
        </Fieldset>
        <Fieldset legend="客户信息(已选)">
          <DataTable
              dataFormId="cust-cust_ent_permission_allocation_item2"
              formReady={formReadyAfter}
              majorKey={'id'}
              dataReady={dataReadyAfter}
              contextPath={'cust'}
              // params={{applyId: -1}}
              selectionType="multiple"
              pageSize={0}
              scroll={{
                x:1100,
                y:400
              }}
              saveMessageEnable={false}
          />
        </Fieldset>
      </div>
    }
  </TopFixed>
}


defineExpose({
  // 暴露方法供父组件调用
  tempSave,
  save,
})
</script>
<style lang='less'></style>
  