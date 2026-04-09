<template>
  <component :is="_renderUserManager"/>
</template>

<script lang="jsx" setup>
import {Icon, Tree, rest} from "@amix/components"
import UserSummary from './UserSummary'

import {utils,secret} from '@amix/tools'
import {sm4} from 'gm-sm4'
const { fmtTreeData } = utils

let _this  = getCurrentInstance().proxy

const props = defineProps({
  refresh: Function
})
const state = reactive({
  dataSource: [],
  expandedKeys:[],
  treeSelectedOrgId: '_ALL_'
})

const userListRef = ref(null)

onMounted(() => {
  _this.$openLoading()
_this.$rest.get('/org/allOrgTree')
    .then((res) => {
      if(res.code==='00000000'){
        state.dataSource = fmtTreeData(res.data)
        state.expandedKeys = res.data.map(i=>i.value.id)
        console.log(state.expandedKeys);
      }
      _this.$closeLoading()
    })
})



const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys[0]) {
    state.treeSelectedOrgId = '_ALL_'
  } else {
    state.treeSelectedOrgId = selectedKeys[0]
  }
}

const dataReady = (voList) => {
  _this.voList = voList;
  voList.setColumnTemplate('name', (text, record, i) => {
    return (<a onClick={() => clickName(record)}>{text}</a>)
  })
}

const openUserInfo = (row) => {
  _this.$openModal(<UserSummary/>, {
    title: langData.base.appframe.system.addUsers,
    defaultButton: true,
    width: '35%',
    refresh: () => tableRefresh(state.treeSelectedOrgId),
    onOk: (modal, component, btn) => {
      component.userInfoSave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          btn.setDisabled(false)
        }
      })
    },
    onCancel(modal, component) {
    }
  })
}

const sync = () => {
  rest.post('/user/sync').then((data) => {
    _this.$Message.success('更新完成');
  }).catch(e => {
    _this.$Message.error('更新失败,' + e.message);
  })
}

const clickName = (row) => {
  const curId = row.id ? row.id : null
  const curName = row.name ? row.name : langData.base.appframe.system.user
  _this.$flexTabs.open(`${curName}-${langData.base.appframe.system.basicInformation}`, 'System/Organization/UserManager/UserTab', {
    userId: curId
  })
}

const deleteUser = (data) => {
  const { selectedRows, deleteRows } = data
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].name)}`,
    onOk() {
      deleteRows(data.selectedRows)
    },
    onCancel() {

    }
  })
}

const view = () => {
  const row = _this.voList.getSelectedRow();
  if (!row) {
    _this.$Message.info("请选择一条记录");
    return;
  }
  clickName(row)
}

const viewAll = () => {
  _this.$refresh()
}

const handleExpand = (expandKeysValue) => {
    state.expandedKeys=expandKeysValue;
}

const tableRefresh = (orgId) => {
  if (!orgId) {
    orgId = '_ALL_'
  }
  state.treeSelectedOrgId = orgId
  userListRef.value.refresh()
}
function stringToHex(str){
  let hexStr = Array.from(str,char=>{
    let code = char.charCodeAt(0).toString(16) ;
    return code.length===1?'0'+code:code
  }).join('');
  return hexStr
}
//对称加密 sm4
function SM4_encrypt(plainData, key) {
  let sm4Config = {
    key: key,
    mode: "ecb",
    outType:"base64",
  };
  let sm4C = new sm4(sm4Config);
  return sm4C.encrypt(plainData);
}
const _renderUserManager = () => {
  console.log(stringToHex(SM4_encrypt('2105881448014686650','QBjjY9bEPe9273Ut')));
  return (
      <div>
        <Row>
          <Col span={4} style={{maxHeight:'85vh',overflow:'auto'}}>
            <a onClick={viewAll}> <Icon type="profile"/>{langData.base.appframe.system.allUsers}</a>
            <Tree
                showLine
                // defaultExpandedKeys={['0001', '0002']}
                onSelect={treeOnSelect}
                treeData={state.dataSource}
                onExpand={handleExpand}
                expandedKeys={state.expandedKeys}
                // nodeTitle="value.name" nodeKey="value.id" childrenKey="children"
                fieldNames={{children:'children',title:'name',key:'id'}}
            >
            </Tree>
          </Col>
          <Col span={20}>
            <div key={state.treeSelectedOrgId}>
              <DataTable
                  ref={userListRef}
                  dataFormId="system-UserList"
                  params={{orgId: state.treeSelectedOrgId==='_ALL_' ? state.treeSelectedOrgId : stringToHex(SM4_encrypt(state.treeSelectedOrgId,'QBjjY9bEPe9273Ut'))}}
                  dataReady={dataReady}
                  canSelect={true}
              >
                {{
                  buttons: (data) => (
                      <>
                        {/* <RoButton
                            icon="Icon-Btn-Add-2"
                            type="primary"
                            onClick={openUserInfo}
                        >
                          {langData.base.appframe.system.add}
                        </RoButton>
                        <RoButton
                            onClick={() => deleteUser(data)}
                            disabled={data.selectedRows.length === 0}
                            type="primary"
                            danger
                        >
                          {langData.base.appframe.system.delete}
                        </RoButton> */}
                        <RoButton
                            type="primary"
                            onClick={view}
                        >
                          查看
                        </RoButton>
                      </>
                  )
                }}
              </DataTable>
            </div>
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="less">

</style>
