<template>
  <component :is="_renderShareContent"/>
</template>

<script lang="jsx" setup>
import {Divider, Tree} from "@amix/components"
import {Checkbox} from 'ant-design-vue'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  params: Object
})

const state = reactive({
  dataSource: [],
  treeSelectedOrgId: '_ALL_',
  tablePeople: [],
  permission: [],
  dataOptions: [],
  isLeader: ''
})
// 部门信息
_this.selectedOne = []
_this.$openLoading()
_this.$rest.get('/org/allOrgTree')
    .then((res) => {
      if(res.code==='00000000'){
        state.dataSource = res.data

      }
      _this.$closeLoading()
    })

const treeOnSelect = (selectedKeys, info) => {
  _this.selectedOne.push(info.node.props.dataRef.value)
  if (!selectedKeys[0]) {
    state.treeSelectedOrgId = '_ALL_'
  } else {
    state.treeSelectedOrgId = selectedKeys[0]
  }
}

const dataReady = (voList) => {
  _this.voList = voList
}

const onChange = (checkedValues) => {
  state.permission = checkedValues
}

const TransferSave = (cb) => {
  const peopleRow = _this.voList.getAllSelectedRows
  if (peopleRow === undefined) {
    _this.$Modal.info({
      title: '提示信息',
      content: '您还没有选择被移交人',
      onOk: () => {
        cb(false)
      },
      onCancel: () => {
        cb(false)
      }
    })
  } else {
    const targetSubjectId = peopleRow.id
    const value = {srcSubjectId: props.params.srcSubjectId, targetSubjectId}
    cb(true, value)
  }
}

const SharingSave = (cb) => {
  state.dataOptions.push({shareSourceType: props.params.shareSourceType})
  state.dataOptions.push({object: props.params.dataRows})
  const srcSubjectType = props.params.dataRows[0].srcSubjectType
  const srcSubjectId = (props.params.roleId.id === '' ? props.params.roleId.sysId : (srcSubjectType === 'Single' ? props.params.roleId.id : props.params.roleId.orgId))
  state.dataOptions.push({srcSubject: {srcSubjectId, srcSubjectType}})
  state.dataOptions.push({permission: state.permission})
  const peopleRows = _this.voList.getAllSelectedRows()
  // 判断permission是否存在
  if (state.permission.length === 0) {
    state.dataOptions = []
    _this.$Modal.info({
      title: '提示信息',
      content: '您还没有选择权限',
      onOk: () => {
        cb(false)
      },
      onCancel: () => {
        cb(false)
      }
    })
  } else {
    if (peopleRows.length > 0) {
      state.tablePeople = peopleRows
      state.dataOptions.push({targetSubject: state.tablePeople})
      if (state.isLeader === 'Y') {
        state.dataOptions.push({targetSubjectType: 'DepLeader'})
        cb(true, state.dataOptions)
      } else {
        state.dataOptions.push({targetSubjectType: 'Single'})
        cb(true, state.dataOptions)
      }
    } else if (state.treeSelectedOrgId !== '_ALL_') {
      state.tablePeople = _this.selectedOne
      state.dataOptions.push({targetSubjectType: 'Department'})
      state.dataOptions.push({targetSubject: state.tablePeople})
      cb(true, state.dataOptions)
    } else {
      state.dataOptions = []
      _this.$Modal.info({
        title: '提示信息',
        content: '您还没有选定分享的权限对象，请选择',
        onOk: () => {
          cb(false)
        },
        onCancel: () => {
          cb(false)
        }
      })
    }
  }
}

const checkBoxRender = () => {
  const rFlag = props.params.dataRows.every(item => item.permission.indexOf('r') !== -1)
  const uFlag = props.params.dataRows.every(item => item.permission.indexOf('u') !== -1)
  const sFlag = props.params.dataRows.every(item => item.permission.indexOf('s') !== -1)
  const trueOption = []
  if (rFlag) {
    trueOption.push({label: '查看', value: 'R'})
  }
  if (uFlag) {
    trueOption.push({label: '编辑', value: 'U'})
  }
  if (sFlag) {
    trueOption.push({label: '共享', value: 'S'})
  }
  return (
      <div>
        <Checkbox.Group options={trueOption} onChange={onChange}/>
      </div>
  )
}

const handleCustomChange = (e) => {
  if (e.target.checked) {
    state.isLeader = 'Y'
  } else {
    state.isLeader = ''
  }
}

const _renderShareContent = () => {
  const handleCustom = <Checkbox onChange={handleCustomChange}>部门长</Checkbox>
  return (
      <div>
        {props.params.transferPermission ? null : checkBoxRender()}
        {props.params.transferPermission ? null : <Divider orientation="left">选择被共享人</Divider>}
        <div style={{marginTop: '10px'}}>
          <Row>
            <Col span={4}>
              <div style={{overflowY: 'scroll', height: '400px'}}>
                <Tree
                    showLine
                    defaultExpandedKeys={['0001', '0002']}
                    onSelect={treeOnSelect}
                    dataSource={state.dataSource}
                    style={{background: 'rgb(242,242,242)', minHeight: '400px', paddingLeft: '20px'}}
                    nodeTitle="value.name" nodeKey="value.id" childrenKey="children"
                    tooltip={props.params.transferPermission ? '个人只能移交给个人，不能选择部门或部门长' : '只选择部门的情况下，默认给整个部门共享该数据'}
                >
                </Tree>
              </div>
            </Col>
            <Col span={20}>
              <div>
                <DataTable
                    dataFormId="system-ShareUserList"
                    params={{orgId: state.treeSelectedOrgId, leader: state.isLeader}}
                    dataReady={dataReady}
                    selectionType={props.params.transferPermission ? 'Single' : 'multiple'}
                    handleCustom={props.params.transferPermission ? null : handleCustom}
                    majorKey={'id'}
                />
              </div>
            </Col>
          </Row>
        </div>
      </div>
  )
}
</script>
<style lang="less">

</style>
