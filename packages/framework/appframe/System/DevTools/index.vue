<template>
  <component :is='_renderDevTools'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const _clearDataFormCache = () => {
  _this.$rest.post('/devtool/dataform/clearDataformCache')
      .then((res) => {
        if (res !== null) {
          _this.$Message.info(langData.base.appframe.system.removalTemplateCacheSuccessful)
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const _clearDictCache = () => {
  _this.$rest.post('/devtool/dict/clearDictCache')
      .then((res) => {
        if (res !== null) {
          _this.$Message.info(langData.base.appframe.system.removeDataDictionaryCacheSuccessful)
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const _exportDataFormToJson = () => {
  _this.$rest.post('/devtool/dataform/dbTransferToJsonFile')
      .then((res) => {
        if (res !== null) {
          _this.$Modal.info({
            content: `${langData.base.appframe.system.exportSuccessFile} ${res}`
          })
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const _exportDictToJson = () => {
  _this.$rest.post('/devtool/dict/dbTransferFile')
      .then((res) => {
        if (res !== null) {
          _this.$Modal.info({
            content: `${langData.base.appframe.system.exportSuccessFile} ${res}`
          })
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const _importDictToDB = () => {
  _this.$rest.post('/devtool/dict/fileTransferDb')
      .then((res) => {
        if (res !== null) {
          _this.$Modal.info({
            content: `${langData.base.appframe.system.importDataDictionary} ${res}`
          })
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const _renderDevTools = () => {
  return (
      <div>
        <Divider dashed>{langData.base.appframe.system.cacheHandling}</Divider>
        <ul>
          <li onClick={() => _clearDataFormCache()}><Icon type="laptop"/>&nbsp;
            <a>{langData.base.appframe.system.clearPresentationTemplateCache}</a></li>
          <li onClick={() => _clearDictCache()}><Icon type="laptop"/>&nbsp;
            <a>{langData.base.appframe.system.clearCacheCodeTable}</a></li>
        </ul>
        <Divider dashed>langData.base.appframe.system.import</Divider>
        <ul>
          <li onClick={() => _importDictToDB()}><Icon type="profile"/>&nbsp;
            <a>{langData.base.appframe.system.dataDictionaryImport}</a></li>
        </ul>
        <Divider dashed>langData.base.appframe.system.export</Divider>
        <ul>
          <li onClick={() => _exportDataFormToJson()}><Icon type="profile"/>&nbsp;
            <a>{langData.base.appframe.system.displayTemplateExport}</a></li>
          <li onClick={() => _exportDictToJson()}><Icon type="profile"/>&nbsp;
            <a>{langData.base.appframe.system.exportDataDictionary}</a></li>
        </ul>
      </div>
  )
}
</script>
<style lang='less'>

</style>
