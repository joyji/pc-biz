<!--
 * @Author: xhan4
 * @Date: 2022-05-09 16:09:29
 * @LastEditTime: 2023-12-07 18:55:25
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: RoleInfo
-->
<template>
  <component :is="_renderRoleInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  refresh: Function,
  roleId: String,
  type: String
})
_this.roRoleId = props.roleId ? props.roleId : null

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roRoleId) {
    _this.voInfo.setItemVisible('id', true)
  } else {
    _this.voInfo.setValue('status', '1')
    _this.voInfo.setValue('inWorkFlow', 'N')
  }

  if (props.type === 'add') {
    _this.voInfo.setValueReadonly('code', false);
  }
}

const roleInfoSave = (e, cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      if (_this.roRoleId) {
        _this.voInfo.refresh({roleId: _this.roRoleId})
      } else {
        _this.$refresh()
      }
    }
    cb && (typeof cb === 'function') && cb(err, values)
  })
}

const _renderRoleInfo = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <Button type='primary' style={{display: _this.roRoleId ? '' : 'none'}}
                    onClick={roleInfoSave}>{langData.base.appframe.system.save}</Button>
            <DetailInfo
                dataFormId="system-RoleInfo"
                dataReady={dataReady}
                params={{roleId: _this.roRoleId}}
            />
          </Col>
        </Row>
      </div>

  )
}
defineExpose({
  roleInfoSave
})
</script>
<style lang="less">

</style>
