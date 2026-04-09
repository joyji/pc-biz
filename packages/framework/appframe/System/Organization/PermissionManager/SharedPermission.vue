<template>
  <component :is="_renderSharedPermission"/>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'
import RecoverContent from './RecoverContent'


let _this  = getCurrentInstance().proxy
// 我共享的权限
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

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '收回',
    type: 'primary',
    onClick: openRecovering
  }])
  _this.voList.setColumnTemplate(('permission'), (text) => {
    return <div>
      {text.split('').forEach((item, index) => {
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

const openRecovering = () => {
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
  // permission
  const perm = []
  for (let i = 0; i < dataRows.length; i++) {
    if (dataRows[i].permission.indexOf('r') !== -1) {
      perm.push('r')
      break
    }
  }
  for (let i = 0; i < dataRows.length; i++) {
    if (dataRows[i].permission.indexOf('u') !== -1) {
      perm.push('u')
      break
    }
  }
  for (let i = 0; i < dataRows.length; i++) {
    if (dataRows[i].permission.indexOf('s') !== -1) {
      perm.push('s')
      break
    }
  }
  const shareIds = dataRows.map(item => item.id)
  _this.$openModal(<RecoverContent {...props} {...attrs} refresh={props.refresh}
                                   params={{perm, shareIds}}
  />, {
    title: '收回权限',
    width: '30%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.RecoverSave((flag, values) => {
        if (flag) {
          const trueValue = {}
          values.forEach(item => {
            Object.assign(trueValue, item)
          })
          _this.$rest.post('/rr/share/recallPermissions', trueValue).then(res => {
            if (res) {
              modal.close()
              btn.setLoading(false)
              _this.$Notify.info('收回权限成功！')
              tableRefresh()
            }
          }).catch((error) => {
            _this.$Modal.error({
              title: '收回权限出错',
              content: error.message
            })
            btn.setLoading(false)
            tableRefresh()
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

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderSharedPermission = () => {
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
    targetSubjectType: [{text: '个人', value: 'Single'}, {text: '部门长', value: 'DepLeader'}, {
      text: '部门',
      value: 'Department'
    }],
    permission: [{text: 'r', value: 'r'}, {text: 'u', value: 'u'}, {text: 'd', value: 'd'}, {text: 's', value: 's'}]
  }
  return (
      <div>
        {_this.flag
            ? <DataTable
                dataFormId="system-SharedPermissionList"
                selectionType='multiple'
                formReady={formReady}
                params={{srcSubjectId: _this.roSysId, srcSubjectType: _this.roSysType, notLeader: 'Y'}}
                filterItems={filterItemOne}
                filterMultiple={{permission: true}}
                majorKey={'id'}
            />
            : <DataTable
                dataFormId="system-SharedPermissionList"
                selectionType='multiple'
                formReady={formReady}
                params={{srcSubjectId: _this.roSysId, srcSubjectType: _this.roSysType}}
                filterItems={filterItems}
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
