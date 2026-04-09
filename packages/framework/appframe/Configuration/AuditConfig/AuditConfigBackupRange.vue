<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>

const props = defineProps({
  disabled: Boolean,
  backupRange: [String, Number],
  backupRangeUnit: [String, Number],
  onReady: Function,
  onBackupRangeChange: Function,
  onBackupRangeUnitChange: Function
})

const validate = (cb) => {
  const {disabled, backupRange, backupRangeUnit} = props
  if (!disabled && (backupRange === undefined || backupRange === null || backupRange === '')) {
    const err = {
      validateStatus: 'error',
      errorMessage: langData.base.appframe.audit.backupRangeIsRequired
    }
    cb && cb(err)
    return err
  } else {
    cb && cb(undefined, {
      backupRange,
      backupRangeUnit
    })
  }
}

const onBackupRangeChange = (value) => {
  const {onBackupRangeChange} = props
  const reg = /(^[1-9]\d*$)/
  if (reg.test(value) || value === undefined || value === null || value === '') {
    onBackupRangeChange && onBackupRangeChange(value)
  }
}

const onBackupRangeUnitChange = (value) => {
  const {onBackupRangeUnitChange} = props
  onBackupRangeUnitChange && onBackupRangeUnitChange(value)
}

onMounted(() => {
  const {onReady} = props
  onReady &&
  onReady({
    validate
  })
})

const render = () => {
  const {disabled, backupRange} = props
  const err = validate() || {}
  return (
      <div class={'audit-config-backup-range'}>
        <Form layout={'inline'}>
          <FormItem
              label={langData.base.appframe.audit.backupRange}
              validateStatus={err.validateStatus}
              help={err.errorMessage}
              required
              style={{marginBottom: 0}}
          >
            <InputGroup compact>
              <Input
                  style={{width: '70%'}}
                  disabled={disabled}
                  value={backupRange}
                  placeholder={langData.base.appframe.audit.backupRange}
                  onChange={(e) => {
                    onBackupRangeChange(e.target.value)
                  }}
                  addonAfter={langData.base.appframe.system.months}
              />
            </InputGroup>
          </FormItem>
        </Form>
      </div>
  )
}

</script>

<style lang='less'>
</style>
