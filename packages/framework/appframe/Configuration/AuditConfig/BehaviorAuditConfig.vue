<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {assistTool, CheckBox} from "@amix/components"
import AuditConfigBackupRange from './AuditConfigBackupRange'

const { behaviorAuditEnable } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;

const state = reactive({
  backupRange: 6,
  backupRangeUnit: 'month',
  confOption: null,
  options: [],
  auditConfigBackupRange: null
})
onMounted(() => {
  _this.$rest.get(`/dict/getDictByCode/BehaviorClass`).then((data) => {
    if(data.code==='00000000'){
      state.options = (assistTool.dictI18n({BehaviorClass: data.data.items || []}, langData.code)).BehaviorClass

    }
  })
  _this.$rest.get(`/audit/behavior/behaviorAuditConf`).then((data) => {
    state.confOption = data?.confOptionList || []
    state.backupRange = data?.backupRange || state.backupRange
    state.backupRangeUnit = data?.backupRangeUnit || state.backupRangeUnit
  })
})

const handleChange = (value) => {
  state.confOption = (value && value.split(',')) || []
}

const defaultCheck = (value) => {
  return state.confOption.length > 0 && state.confOption.includes(value)
}

const saveChecked = () => {
  state.auditConfigBackupRange.validate((err, value) => {
    if (!err) {
      _this.$rest.post(`/audit/behavior/saveBehaviorAuditConfType`, {
        confOptionList: state.confOption,
        ...value
      },{},'config').then(() => {
        _this.$Message.success(langData.base.appframe.audit.configurationUpdateSuccessfully)
      }).catch(() => {
        _this.$Message.success(langData.base.appframe.audit.configurationUpdateFailed)
      })
    }
  })
}

const render = () => {
  return (
      <div style={{minHeight: '500px'}}>
        <div style={{display: 'flex', lineHeight: '40px', minWidth: '600px', alignItems: 'center'}}>
          <span style={{marginRight: '10px', fontSize: '20px', fontWeight: 'bold'}}>
            {langData.base.appframe.audit.pleaseSelectBehaviorsToBeAudited}
          </span>
        <AuditConfigBackupRange
          backupRange={state.backupRange}
          backupRangeUnit={state.backupRangeUnit}
          onBackupRangeChange={(value) => {
            state.backupRange = value
          }}
          onBackupRangeUnitChange={(value) => {
            state.backupRangeUnit = value
          }}
          onReady={(auditConfigBackupRange) => {
            state.auditConfigBackupRange = auditConfigBackupRange
          }}
        />
        <Button
          type='primary'
          size='small'
          onClick={saveChecked}
        >
          <Icon type='save' />
          {langData.base.appframe.system.save}
        </Button>
      </div>
      <Divider />
      <CheckBox
        options={state.options}
        disabled={!behaviorAuditEnable}
        value={state.confOption}
        item={{
          code: 'confOption',
          onNoValidateChange: (item) => {
            handleChange(item.confOption)
          }
        }}
      />
      {behaviorAuditEnable ? null :
        <span style={{ color: 'red' }}>行为审计未开启,无法配置,请在profile中开启behaviorAuditEnable</span>}
    </div>
  )
}
</script>

<style lang='less'>
</style>
