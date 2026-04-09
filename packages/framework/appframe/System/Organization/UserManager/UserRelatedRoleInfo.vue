<!--
 * @Author: xhan4
 * @Date: 2022-05-09 11:34:08
 * @LastEditTime: 2022-05-09 11:38:27
 * @LastEditors: xhan4
 * @Description: UserRelatedRoleInfo
-->
<template>
  <component :is="_renderUserRelatedRoleInfo"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DetailInfo, openModal,Tree} from "@amix/components"
import { reactive } from "vue";
import OrgTree from './OrgTree'
const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({
  relatedId: String,
  userId: String
})
const state = reactive({
  visible: false,
})
_this.roUserId = props.userId
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  state.selectedData = { checked: voInfo.getValue('dataScope') && voInfo.getValue('dataScope').split(',') };
  state.defaultExpandedKeys = voInfo.getValue('dataScope') && voInfo.getValue('dataScope').split(',');

  roleIdChangeEvent(_this.voInfo.getValue("roleId"));

}

const userInfoSave = () => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error('保存失败！')
    } else {
      tableRefresh()
      refresh()
    }
  })
}

const tableRefresh = () => {
  _this.voInfo.refresh()
}
const genDict = (dicts)=>{
   return  dicts.map(i=>{
      if(i.children&&i.children.length>0){
        return {
          ...i,
          title:i.name,
          key:i.code,
          children:genDict(i.children)
        }
      }else{
        return {
          ...i,
          title:i.name,
          key:i.code
        }
      }
    })

}
const select=(selectedKeys)=>{
  _this.voInfo.setValue('companySeal',selectedKeys.join(','))
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('orgName', () => {
    return (
        <DataTablePicker
            dataFormId="system-OrgSummaryList"
            pageSize={5}
            title='选择机构'
            onOk={(e, row) => {
              row && _this.voInfo.setValue('orgName', row.name)
              _this.voInfo.setValue('orgId', row.id)
            }}
        />
    )
  })

  _this.voInfo.setItemSuffix('roleName', () => {
    return (
        <DataTablePicker
        params={{userId:_this.roUserId}}
            dataFormId="system-UnrelatedRoleListForUserManage"
            pageSize={5}
            title='选择角色'
            onOk={(e, row) => {
              row && _this.voInfo.setValue('roleName', row.name)
              _this.voInfo.setValue('roleId', row.id)
            }}
        />
    )
  })
  _this.voInfo.setItemSuffix('dataScopeName', () => {
            return (
                <Icon
                    type="Icon-Form-SelectPopup-Nomal"
                    onClick={() =>{openScope()}}
                    style={{ height: 20, lineHeight: '23px', cursor: 'pointer',fontSize:'14px',marginTop:'2px' }}
                />
            );
        })

  _this.voInfo.setItemOnChange('roleId', (value) => roleIdChangeEvent(value));
  let companySealOptions = genDict(_this.voInfo.getDictItems('companySeal'))
  _this.voInfo.setItemTemplate('companySeal',(text,record)=>{
    return (<Tree
        treeData={companySealOptions} // 自定义数据的时候，可以使用这种方式导入
        checkedKeys= {text&&text.split(',') || []}
        multiple={true}
        onCheck={select}
        checkable={true}
        defaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
    ></Tree>)

  })
}


const roleIdChangeEvent=(value)=>{
  if(value==="R1501"){
    _this.voInfo.setItemVisible('companySeal',true)
  }

}


const openScope = () => {
  openModal(<OrgTree
    selectedData={state.selectedData}
    defaultExpandedKeys={state.defaultExpandedKeys}
  />, {
    title: '选择数据范围',
    defaultButton: true,
    onOk:(modal,component,btn)=>{
      let nameList = []
      component.getSelectTreeNode().selectedTreeNode?.map(item => nameList.push(item.name))
      _this.voInfo.setValue('dataScope', component.getSelectTreeNode().selectedData.checked.toString())
      _this.voInfo.setValue('dataScopeName', nameList)
      state.selectedData = component.getSelectTreeNode().selectedData
      state.defaultExpandedKeys = component.getSelectTreeNode().selectedData.checked
      modal.close()
    }
  })
}
const relateRole = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error('保存失败！')
    }
    cb(err)
  }, {userId: _this.roUserId})
}

const refresh = () => {
  _this.voList.refresh()
}

const _renderUserRelatedRoleInfo = () => {
  return (
      <DetailInfo
          dataFormId="system-UserRelatedRoleInfo"
          dataReady={dataReady}
          formReady={formReady}
          labelWidth="100px"
          params={{userId: _this.roUserId, relatedId: props.relatedId}}
      />
   
  )
}
defineExpose({
  relateRole
})
</script>
<style lang="less">
</style>
