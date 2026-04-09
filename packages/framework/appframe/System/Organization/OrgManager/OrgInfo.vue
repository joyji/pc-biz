<!--
 * @Author: xhan4
 * @Date: 2022-05-09 10:03:50
 * @LastEditTime: 2023-12-07 18:55:38
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: OrgInfo
-->
<template>
  <component :is="_renderOrgIfo"/>
</template>

<script lang="jsx" setup>
import {Button, DataTablePicker, DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({
  orgId: String,
  defaultParentOrgId: String
})
_this.roOrgId = props.orgId
_this.roDefaultParentOrgId = props.defaultParentOrgId || 'null'
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('parentOrgName', () => {
    return (
        <DataTablePicker
            dataFormId="system-OrglistForParent"
            pageSize={5}
            title={langData.base.appframe.system.selectSuperiorAgency}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                parentOrgName: row.name,
                parentLevelCode: row.levelCode
              })
            }}
        />
    )
  })
}

const orgInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Notify.error(langData.base.appframe.system.saveFailed)
    } else {
      if (_this.roOrgId) {
        _this.voInfo.refresh({orgId: _this.roOrgId})
      } else {
        _this.$refresh()
      }
    }
    if (cb && typeof cb === 'function') {
      cb(err, values)
    }

  })
}

const _renderOrgIfo = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <Button type='primary' style={{display: _this.roOrgId ? '' : 'none'}}
                    onClick={orgInfoSave}>{langData.base.appframe.system.save}</Button>
            <DetailInfo
                dataFormId="system-OrgInfo"
                formReady={formReady}
                params={{orgId: _this.roOrgId, defaultParentOrgId: _this.roDefaultParentOrgId}}
            />
          </Col>
        </Row>
      </div>
  )
}

defineExpose({
  orgInfoSave
})

</script>
<style lang="less">

</style>
