<template>
  <component :is="_renderReceivePermission"/>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'
import ShareContent from './ShareContent'



let _this  = getCurrentInstance().proxy
const props = defineProps({
  sysId: String,
  sysType: String,
  refresh: Function
})
const attrs = useAttrs()

_this.id = ''
_this.flag = false
if (props.sysType === 'Department') {
  _this.id = ''
  _this.roSysId = props.sysId
  _this.roSysType = props.sysType
} else if (props.sysId === '') {
  const {id, orgId} = cache.getUser()
  _this.id = id
  _this.orgId = orgId
  _this.roSysId = id
  _this.roSysType = 'Single'
} else if (typeof (props.sysId) !== 'string') {
  _this.orgId = ''
  _this.id = props.sysId.toString()
  _this.roSysId = props.sysId.toString()
  _this.roSysType = 'Single'
} else {
  _this.flag = true
  _this.roSysId = props.sysId
  _this.roSysType = props.sysType
}
// 收到分享权限
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '共享',
    type: 'primary',
    onClick: openReceiveSharing
  }])
}
const dataReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate(('permission'), (text) => {
    return <div>
      {text.split('').map((item, index) => {
            if (item === 'r') {
              return <span key={index} style={{
                background: 'rgb(15,189,160)',
                borderRadius: '50px',
                margin: '2px',
                padding: '3px',
                textAlign: 'center',
                fontSize: '11px',
                color: 'white'
              }}>&nbsp;查看&nbsp; </span>
            } else if (item === 'u') {
              return <span key={index} style={{
                background: 'rgb(250,185,20)',
                borderRadius: '50px',
                margin: '2px',
                padding: '3px',
                textAlign: 'center',
                fontSize: '11px',
                color: 'white'
              }}>&nbsp;编辑&nbsp; </span>
            } else if (item === 'd') {
              return <span key={index} style={{
                background: 'rgb(245,61,61)',
                borderRadius: '50px',
                margin: '2px',
                padding: '3px',
                textAlign: 'center',
                fontSize: '11px',
                color: 'white'
              }}>&nbsp;删除&nbsp; </span>
            } else if (item === 's') {
              return <span key={index} style={{
                background: 'rgb(50,86,232)',
                borderRadius: '50px',
                margin: '2px',
                padding: '3px',
                textAlign: 'center',
                fontSize: '11px',
                color: 'white'
              }}>&nbsp;共享&nbsp; </span>
            }
          }
      )}
    </div>
  })
}

const openReceiveSharing = () => {
  const roleId = {id: _this.id, orgId: _this.orgId}
  const dataRows = _this.voList.getAllSelectedRows()
  if (dataRows.length === 0) {
    _this.$Modal.info({
      title: '提示信息',
      content: '请选择至少一项数据',
      onOk: () => {
      },
      onCancel: () => {
      }
    })
    return false
  }
  const flag = dataRows.every(item => {
    return item.permission.indexOf('s') !== -1
  })
  if (!flag) {
    _this.$Modal.info({
      title: '提示信息',
      content: '所选数据必须具有分享权限',
      onOk: () => {
      },
      onCancel: () => {
      }
    })
    return false
  }
  _this.$openModal(<ShareContent {...props}{...attrs} refresh={props.refresh}
                                 params={{dataRows, roleId, shareSourceType: 'Shared'}}
  />, {
    title: '共享权限',
    width: '80%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.SharingSave((flag, values) => {
        if (flag) {
          const trueValue = {}
          values.map(item => {
            Object.assign(trueValue, item)
          })
          _this.$rest.post('/rr/share/saveShareContent', trueValue).then(res => {
            if (res === '0' || res) {
              modal.close()
              btn.setLoading(false)
              _this.$Notify.info('共享权限成功！')
              _this.$refresh()
            }
          }).catch((error) => {
            _this.$Modal.error({
              title: '共享权限出错',
              content: error.message
            })
            btn.setLoading(false)
            _this.$refresh()
          })
        } else {
          btn.setLoading(false)
        }
      })
    },
    onCancel: () => {
    }
  })
}

const _renderReceivePermission = () => {
  const filterItems = {
    srcSubjectType: [{text: '个人', value: 'Single'}, {text: '部门长', value: 'DepLeader'}, {
      text: '部门',
      value: 'Department'
    }],
    targetSubjectType: [{text: '个人', value: 'Single'}, {text: '部门长', value: 'DepLeader'}, {
      text: '部门',
      value: 'Department'
    }],
    permission: [{text: 'r', value: 'r'}, {text: 'u', value: 'u'}, {text: 'd', value: 'd'}, {text: 's', value: 's'}]
  }
  const filterItemOne = {
    srcSubjectType: [{text: '个人', value: 'Single'}, {text: '部门长', value: 'DepLeader'}, {
      text: '部门',
      value: 'Department'
    }],
    permission: [{text: 'r', value: 'r'}, {text: 'u', value: 'u'}, {text: 'd', value: 'd'}, {text: 's', value: 's'}]
  }
  return (
      <div>
        {_this.flag
            ? <DataTable
                dataFormId="system-BeSharedPermissionList"
                selectionType='multiple'
                params={{targetSubjectId: _this.roSysId, targetSubjectType: _this.roSysType, notLeader: 'Y'}}
                formReady={formReady}
                filterItems={filterItemOne}
                dataReady={dataReady}
                filterMultiple={{permission: true}}
                majorKey={'id'}
            />
            : <DataTable
                dataFormId="system-BeSharedPermissionList"
                selectionType='multiple'
                params={{targetSubjectId: _this.roSysId, targetSubjectType: _this.roSysType}}
                formReady={formReady}
                filterItems={filterItems}
                dataReady={dataReady}
                filterMultiple={{permission: true}}
                majorKey={'id'}
            />
        }

      </div>
  )
}

</script>
<style lang="less">

</style>
