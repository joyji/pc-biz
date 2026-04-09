<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import AuditConfigBackupRange from './AuditConfigBackupRange'


let _this  = getCurrentInstance().proxy

const props = defineProps({})

const state = reactive({
  childSource: null,
  value: false,
  isOpen: null,
  backupRange: 6,
  backupRangeUnit: 'month',
  loading: true
})

_this.data = {}
_this.auditConfigBackupRange = null


onMounted(() => {
  const {backupRange, backupRangeUnit} = state
  _this.$rest.get('/auth/audit/data/configuration').then(data => {
    _this.data = data;
    (data?.auditConfigContext?.tables || []).forEach((table) => {
      table.name = table.name.toUpperCase()
    })
    state.isOpen = data?.enable
    state.backupRange = data?.backupRange || backupRange
    state.backupRangeUnit = data?.backupRangeUnit || backupRangeUnit
    state.loading = false
  }).catch(() => {
    _this.$Message.error(langData.base.appframe.system.getDataFailed)
  })
})

const switchChange = (value) => {
  _this.data.enable = value
  state.isOpen = value
}

const handleSave = () => {
  _this.auditConfigBackupRange.validate((err, value) => {
    if (!err) {
      _this.$rest.post('/auth/audit/data/save', {
        ..._this.data,
        ...value
      }).then(() => {
        _this.$Message.success(langData.base.appframe.audit.configurationUpdateSuccessfully)
      }).catch(() => {
        _this.$Message.error(langData.base.appframe.audit.configurationUpdateFailed)
      })
    }
  })
}

const render = () => {
  const {isOpen, backupRange, backupRangeUnit, loading} = state
  return (
      <div>
        <Spin spinning={loading}>
          <div className={'config'}>
            <div style={{width: '50%', display: 'flex', lineHeight: '40px', alignItems: 'center'}}>
              <div style={{display: 'flex'}}>
                <h4 className={'switch'}>{langData.base.appframe.audit.configureSwitch}</h4>
                <div style={{marginRight: '25px'}}>
                  <Switch
                      checked={isOpen}
                      onChange={switchChange}
                  />
                </div>
              </div>
              <AuditConfigBackupRange
                  disabled={!isOpen}
                  backupRange={backupRange}
                  backupRangeUnit={backupRangeUnit}
                  onBackupRangeChange={(value) => {
                    state.backupRange = value
                  }}
                  onBackupRangeUnitChange={(value) => {
                    state.backupRangeUnit = value
                  }}
                  onReady={(auditConfigBackupRange) => {
                    _this.auditConfigBackupRange = auditConfigBackupRange
                  }}
              />
              <Button
                  type='primary'
                  size='small'
                  onClick={() => handleSave()}
              >
                <Icon type='save'/>
                {langData.base.appframe.system.save}
              </Button>
            </div>
          </div>
        </Spin>
      </div>
  )
}
</script>

<style lang='less'>
@import "./style/index.less";
</style>
