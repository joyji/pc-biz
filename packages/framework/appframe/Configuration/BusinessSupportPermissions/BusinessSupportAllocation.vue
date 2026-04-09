<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

import {DetailInfo, Icon, Tree} from "@amix/components";
import {cache, utils} from '@amix/tools';
import {sm4} from 'gm-sm4';

const { fmtTreeData } = utils

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;
_this.childWindow = {};
const state = reactive({
  dataSource: [],
  expandedKeys:[],
  treeSelectedOrgId: '_ALL_',
  supportPersonnelId: null,
  supportPersonnel: null,
  oldDepartment: null,
  oldManager: null,
  orgIds: [],
})

onMounted(() => {
  _this.$openLoading()
  // 字典项
  _this.$rest.get('/dict/getDictByCode/AllOrgids', null, null, 'config') .then(res => {
    if(res.code==='00000000'){
      const codeList = res.data.items.filter(item => item.status == '1' && item.sortCode == '1');
      codeList.forEach(item => {
          state.orgIds.push(item.name) ;
      })
      debugger
      _this.$rest.post(`/org/getOrgTreeByOrgCodeList`, state.orgIds, null, 'config').then((res) => {
        if(res.code==='00000000'){
          state.dataSource = fmtTreeData(res.data)
          state.expandedKeys = res.data.map(i=>i.value.id)
          console.log(state.expandedKeys);
        }
        _this.$closeLoading()
      })

      // _this.$rest.post(`/businessSupport/saveUserPermission/${supportPersonnelId}/${supportPersonnel}`, {treeSelectedOrgId, userList},{}, 'config').then(res => {
      //   if (res && res.code === '00000000') {
      //     cb && cb()
      //   }else{
      //     console.log("分配失败！" + res.message)
      //     cb && cb('分配失败！', '')
      //   }
      // }).catch(e => {
      //   console.log("分配失败！" + e.message)
      //   cb && cb('分配失败！', '')
      // })
    }
  });
})

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemSuffix('supportPersonnel', () => {
    return (
        <DataTablePicker
            dataFormId="system-SelectUserList"
            contextPath="config"
            params={{ userId:cache.getUser().id ,selectType : '9' }}
            pageSize={10}
            title='选择接收人'
            onOk={(e, row) => {
              if (_this.voinfo.getData().supportPersonnelId == row.managerId) return;
              row&& _this.voinfo.setData({
                supportPersonnelId:row.managerId,
                supportPersonnel:row.empName,
              })
              state.supportPersonnelId = _this.voinfo.getData().supportPersonnelId;
              state.supportPersonnel = _this.voinfo.getData().supportPersonnel;
              _this.$rest.post(`/businessSupport/getUserPermissionDepartmentById/${state.supportPersonnelId}`, {},{}, 'config').then(res => {
                if (res && res.code === '00000000') {
                  if (res.data.length !== 0){
                    state.oldDepartment = res.data
                  } else {
                    state.oldDepartment = []
                  }
                  treeOnCheck([],);
                }else{
                  console.log("接收人已分配的部门获取失败" + res.message);
                  _this.$Message.warn("接收人已分配的部门获取失败" + res.message);
                }
              }).catch(e => {
                console.log("接收人已分配的部门获取失败" + e.message)
                _this.$Message.warn("接收人已分配的部门获取失败" + e.message);
              });
            }}
        />
    )
  })
  _this.voinfo.setItemRequired('supportPersonnel',true)
}
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
}

// Tree
const viewAll = () => {
  _this.$refresh()
}
const treeOnCheck = (selectedKeys, info) => {
  if (selectedKeys && selectedKeys.length ==0 && state.treeSelectedOrgId === '_ALL_' ){
    if (state.oldDepartment !== null){
      selectedKeys = selectedKeys.concat(state.oldDepartment)
    } else {
      selectedKeys = []
    }
  }
  if (!selectedKeys || selectedKeys.length === 0) {
    state.treeSelectedOrgId = '_ALL_'
  } else {
    state.treeSelectedOrgId = selectedKeys
  }
  _this.userOrgVoList.refresh();
}
// 用户展开和收缩节点时，更新keys（解决keys不支持string类型值）
const handleExpand = (expandKeysValue) => {
  state.expandedKeys=expandKeysValue;
}

// UserList
const dataReadyUserOrgList = (userOrgVoList) => {
  _this.userOrgVoList = userOrgVoList;
  // userOrgVoList.setColumnTemplate('name', (text, record, i) => {
  //   return (<a onClick={() => clickName(record)}>{text}</a>)
  // })
}
const clickName = (row) => {
  const curId = row.id ? row.id : null
  const curName = row.name ? row.name : langData.base.appframe.system.user
  _this.$flexTabs.open(`${curName}-${langData.base.appframe.system.basicInformation}`, 'System/Organization/UserManager/UserTab', {
    userId: curId
  })
}
function stringToHex(str){
  return Array.from(str, char => {
    const code = char.charCodeAt(0).toString(16);
    return code.length === 1 ? '0' + code : code
  }).join('')
}
// 对称加密 sm4
// eslint-disable-next-line camelcase
function SM4_encrypt(plainData, key) {
  const sm4Config = {
    key,
    mode: "ecb",
    outType:"base64",
  };
  // eslint-disable-next-line new-cap
  const sm4C = new sm4(sm4Config);
  return sm4C.encrypt(plainData);
}

// 待选
const userFormReady = (userVoList) => {
  _this.userVoList = userVoList;
  _this.userVoList.addButton([{
    name: '添加至已选用户信息',
    type: "primary",
    selectBind:true,
    onClick: select
  }])
}
const userDataReady = (userVoList) => {
  _this.userVoList = userVoList;
}
const select = () => {
  const supportPersonnelId = state.supportPersonnelId;
  if (supportPersonnelId === null){
    _this.$Message.warn('请选择要分配的接收人！');
    return
  }
  const rows = _this.userVoList.getAllSelectedRows();
  _this.userVoList2.removeRows(rows)
  _this.userVoList2.addRows(rows.map(item => {
    return {...item}
  }))
}

// 已选
const userFormReady2 = (userVoList2) => {
  _this.userVoList2 = userVoList2;
  _this.userVoList2.addButton([{
    name: '取消选择',
    type: "primary",
    selectBind:true,
    onClick: unselect
  }])
}
const userDataReady2 = (userVoList2) => {
  _this.userVoList2 = userVoList2;
}
const unselect = () => {
  const rows = _this.userVoList2.getAllSelectedRows();
  _this.userVoList2.removeRows(rows)
}

const saveOrgAndUser = (cb) => {
  const supportPersonnelId = state.supportPersonnelId;
  const supportPersonnel = state.supportPersonnel;
  if (supportPersonnelId === null){
    cb && cb('请选择要分配的接收人！', '')
    return
  }
  let treeSelectedOrgId = state.treeSelectedOrgId;
  if (treeSelectedOrgId === '_ALL_'){
    treeSelectedOrgId = [];
    // cb && cb('请选择一条要分配的部门！', '')
  }
  const userList = _this.userVoList2.getData();
  // if (userList.length === 0){
  //   cb && cb('请选择要分配的人员！', '')
  // }
  _this.$rest.post(`/businessSupport/saveUserPermission/${supportPersonnelId}/${supportPersonnel}`, {treeSelectedOrgId, userList},{}, 'config').then(res => {
    if (res && res.code === '00000000') {
      cb && cb()
    }else{
      console.log("分配失败！" + res.message)
      cb && cb('分配失败！', '')
    }
  }).catch(e => {
    console.log("分配失败！" + e.message)
    cb && cb('分配失败！', '')
  })
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-BusinessSupportAllocation"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="config"
        reading={props.readOnly}/>
    <Fieldset legend="按部门分配">
        <div style={{display: 'flex', margin: '10px',backgroundColor:'#F5F6F6',padding:'4px 0 4px 8px'}}><div style={{marginRight: '12px', paddingTop: '2px', fontSize: '14px'}}>部门分配用户信息（已选）</div></div>
        <Row>
          <Col span={4} style={{height:'500px', overflow: 'auto' ,border:'1px solid #ddd',marginLeft:'10px'}}>
            <Tree
                checkable
                selectable={false}
                showLine
                multiple={true}
                onCheck={treeOnCheck}
                onExpand={handleExpand}
                treeData={state.dataSource}
                defaultExpandAll
                checkedKeys={state.treeSelectedOrgId}
                fieldNames={{children: 'children', title: 'name', key: 'id'}}/>
          </Col>
          <Col span={19} style={{maxHeight:'500px', overflow: 'auto'}}>
            <div key={state.treeSelectedOrgId}>
              <DataTable
                  dataFormId="configuration-BusinessSupportUserOrgList"
                  contextPath="config"
                  params={{orgId: state.treeSelectedOrgId === '_ALL_' ? state.treeSelectedOrgId : stringToHex(SM4_encrypt(state.treeSelectedOrgId, 'QBjjY9bEPe9273Ut'))}}
                  dataReady={dataReadyUserOrgList}
                  canSelect={true}
                  reading={props.readOnly}/>
            </div>
          </Col>
        </Row>
    </Fieldset>
    <Fieldset legend="按人员分配">
      <div>
        <Col style={{ overflow: 'auto',border:'1px solid #ddd',borderRadius:'4px'}} class="tbBusinessSupportUserList">
          <div style={{display: 'flex', margin: '10px',backgroundColor:'#F5F6F6',padding:'4px 0 4px 8px'}}>
            <div style={{marginRight: '12px', paddingTop: '2px'}}>用户信息（待选）</div>
          </div>
          <DataTable
              dataFormId="configuration-BusinessSupportUserList"
              formReady={userFormReady}
              dataReady={userDataReady}
              selectionType="multiple"
              contextPath="config"
              pageSize={10}
              majorKey='id'
              params={{}}
              canSelect={true}
              reading={props.readOnly} 
              />
        </Col>
        <Col  style={{ overflow: 'scroll',maxHeight:'500px',border:'1px solid #ddd',borderRadius:'4px',marginTop:'20px'}} class="tbBusinessSupportUserList2">
          <div style={{display: 'flex', margin: '10px',backgroundColor:'#F5F6F6',padding:'4px 0 4px 8px'}}>
            <div style={{marginRight: '12px', paddingTop: '2px'}}>用户信息（已选）</div>
          </div>
          <DataTable
              dataFormId="configuration-BusinessSupportUserList2"
              formReady={userFormReady2}
              dataReady={userDataReady2}
              selectionType="multiple"
              contextPath="config"
              pageSize={0}
              majorKey='id'
              params={{supportPersonnelId: state.supportPersonnelId}}
              canSelect={true}
              reading={props.readOnly}/>
        </Col>
      </div>
    </Fieldset>
  </div>;
}

defineExpose({
  // 暴露方法供父组件调用
  saveOrgAndUser
})

</script>

<style lang="less">
.tbBusinessSupportUserList .ant-table-body,.tbBusinessSupportUserList2 .ant-table-body{
  min-height: 360px;
}
.tbBusinessSupportUserList2 :deep(.ant-table-body){
  max-height: 700px;
  overflow-y: scroll;
}
</style>

