<template>
    <component :is="_renderPermission"/>
</template>

<script setup lang="jsx">
import { Tabs } from "@amix/components"
import { cache } from '@amix/tools'
import MyPermission from './MyPermission'
import ReceivePermission from './ReceivePermission'
import SharedPermission from './SharedPermission'
import './index.less'
import ShareContent from './ShareContent'

const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const TabPane = Tabs.TabPane

const props = defineProps({
  param: Object,
  refresh: Function
})
const attrs = useAttrs()
const { id } = cache.getUser()
_this.sysId = ''
_this.sysType = ''
_this.transferId = id
if (props.param.orgId) {
  _this.sysId = props.param.id.split(',')
  _this.sysType = 'Single'
} else if (props.param.id) {
  _this.sysId = props.param.id
  _this.sysType = 'Single'
} else if (props.param.departId) {
  _this.sysId = props.param.departId
  _this.sysType = 'Department'
} else if (props.personal) {
  _this.sysId = id
  _this.sysType = 'Single'
}
const state = reactive({
  showTransfer: false
})
onMounted(
  () => {
    const transferTab = document.querySelectorAll(`#${_prefix}-nav-transfer-collapse`)
    if (transferTab.length > 0) {
      _this.transferTab = transferTab[0]
      window.addEventListener('click', closeTab)
    }
  }
)

onBeforeUnmount(() => {
  window.removeEventListener('click', closeTab)
})

const closeTab = (e) => {
  if (_this.transferTab.compareDocumentPosition(e.target) !== 2) {
    if (state.showTransfer) {
      state.showTransfer = false
    }
  }
}

const transferPer = () => {
  state.showTransfer = !state.showTransfer;
}

const transferPermission = () => {
  _this.$openModal(<ShareContent {...props} {...attrs} refresh={props.refresh}
                            params={{ srcSubjectId: _this.transferId, transferPermission: true }}
        />, {
    title: '移交权限',
    width: '80%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.TransferSave((flag, values) => {
        if (flag) {
          _this.$rest.post('/rr/share/transferPermission', values).then(res => {
            if (res === '0' || res) {
              modal.close()
              btn.setLoading(false)
              _this.$Notify.info('移交权限成功！')
              _this.$refresh()
            }
          }).catch((error) => {
            _this.$Modal.error({
              title: '移交权限出错',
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

const _renderPermission = () => {
  return (
            <div>
                <div style={{ position: 'absolute', right: '5px', top: '-5px' }}>
                      <span class={'ro-tabs-collapse-e'}>
                        <Icon type="fa-ellipsis-v" onClick={transferPer} />
                     </span>
                </div>
                <div id="ro-nav-transfer-collapse" style={{ textAlign: 'right' }} >
                    <span class="transfer-item" style={{ display: state.showTransfer ? '' : 'none' }} onClick={transferPermission}>&nbsp;移交个人权限&nbsp;</span>
                </div>
                <Tabs defaultActiveKey="1" type={'line'}>
                    <TabPane tab="您的权限" key="1">
                        <MyPermission {...props} {...attrs} sysId={_this.sysId} sysType={_this.sysType}/>
                    </TabPane>
                    <TabPane tab="收到分享权限" key="2">
                        <ReceivePermission {...props} {...attrs} sysId={_this.sysId} sysType = {_this.sysType}/>
                    </TabPane>
                    <TabPane tab="您分享的权限" key="3">
                        <SharedPermission {...props} {...attrs} sysId={_this.sysId} sysType = {_this.sysType}/>
                    </TabPane>
                </Tabs>
            </div>
  )
}

</script>
<style lang="less">

</style>
