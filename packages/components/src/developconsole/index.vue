<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import { Message, Notify, Icon, AutoTooltip, Modal, rest } from '..'
import { Divider } from 'ant-design-vue'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoDevelopConsole'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
const props = defineProps({
  dataFormId: String,
  params: Object
})
const _openNewTab = (id) => {
  const param = {
    dataId: id,
    flag: false,
    noMenu: true,
    windowTab: true
  }
  const paramStr = window.btoa(encodeURIComponent(JSON.stringify(param)))
  window.open(rest.getLocationURL(`/#/System/SystemManage/DisplayTemplate/TemplateDetail?${paramStr}`))
}
const _clearDataFormCache = () => {
  rest.post('/devtool/dataform/clearDataformCache')
    .then((res) => {
      if (res !== null) {
        Message.info(getComponentLangData().removalTemplateCacheSuccessfully)
      }
    }).catch((res) => {
      Notify.error(res.message)
    })
}
const _clearDictCache = () => {
  rest.post('/devtool/dict/clearDictCache')
    .then((res) => {
      if (res !== null) {
        Message.info(getComponentLangData().removeDataDictionaryCacheSuccessfully)
      }
    }).catch((res) => {
      Notify.error(res.message)
    })
}
const _clearAllCache = () => {
  // 清空所有缓存
  _isBeingDeveloped(getComponentLangData().clearAllCache)
}
const _showCommonIcons = () => {
  // 常用图标
  // _isBeingDeveloped('常用图标');
  const param = {
    noMenu: true
  }
  const paramStr = window.btoa(encodeURIComponent(JSON.stringify(param)))
  window.open(rest.getLocationURL(`/#/ShowCase/Layout/Icon/CommonIconList?${paramStr}`))
}
const _showIconsLibrary = () => {
  // 常用图标
  // _isBeingDeveloped('常用图标');
  const param = {
    noMenu: true
  }
  const paramStr = window.btoa(encodeURIComponent(JSON.stringify(param)))
  window.open(rest.getLocationURL(`/#/ShowCase/Layout/Icon?${paramStr}`))
}
const _openNewWindow = () => {
  // 新窗口打开
  _isBeingDeveloped(getComponentLangData().openNewWindow)
}
const _openFlexNewTab = (id) => {
  _this.$flexTabs && _this.$flexTabs.goToTab && _this.$flexTabs.goToTab(id)
  onCancel && onCancel()
}

const _isBeingDeveloped = (name = '') => {
  Notify.info({
    description: `${name}${getComponentLangData().functionDeveloping}...`,
    duration: 3
  })
}
const _exportDataFormToJson = () => {
  rest.post('/devtool/dataform/dbTransferToJsonFile')
    .then((res) => {
      if (res !== null) {
        Modal.info({
          content: `${getComponentLangData().exportSuccess} ${res}`
        })
      }
    }).catch((res) => {
      Notify.error(res.message)
    })
}
const _exportDictToJson = () => {
  rest.post('/devtool/dict/dbTransferFile')
    .then((res) => {
      if (res !== null) {
        Modal.info({
          content: getComponentLangData().exportSuccess.replace('{path}', res)
        })
      }
    }).catch((res) => {
      Notify.error(res.message)
    })
}
const _importDictToDB = () => {
  Modal.confirm({
    title: '导入数据字典确认',
    content: '您确定导入数据字典吗，可能会影响数据库码表?',
    onOk: () => {
      rest.post('/devtool/dict/fileTransferDb')
        .then((res) => {
          if (res !== null) {
            Modal.info({
              content: `${getComponentLangData().importDataDictionary} ${res}`
            })
          }
        }).catch((res) => {
          Notify.error(res.message)
        })
    }
  })
}
const render = () => {
  return (
         <div class={`${_prefix}-develop-console`}>
                <div class={`${_prefix}-develop-console-left`}>
                    <Divider dashed>{getComponentLangData().cacheHandling}</Divider>
                    <ul>
                        <li onClick={_clearDataFormCache}><Icon type="laptop" />&nbsp;<a>{getComponentLangData().clearPresentationTemplateCache}</a></li>
                        <li onClick={_clearDictCache}><Icon type="laptop" />&nbsp;<a>{getComponentLangData().clearCacheCodeTable}</a></li>
                    </ul>
                   
                    <Divider dashed>{getComponentLangData().developmentTools}</Divider>
                    <ul>
                        <li onClick={() => _openNewWindow()}><Icon type="link"/>&nbsp;<a>{getComponentLangData().openNewWindow}</a></li>
                    </ul>
                    {
                        props.dataFormId ? <div>
                            <Divider dashed>{getComponentLangData().accordingToTheTemplate}</Divider>
                            <ul>
                                <li onClick={() => _openNewTab(props.dataFormId)}>
                                    <AutoTooltip placement="bottom" title={props.dataFormId}>
                                        <div>
                                            <Icon type="Icon-Btn-Edit" />&nbsp;
                                            <a>{props.dataFormId}</a>
                                        </div>
                                    </AutoTooltip>
                                </li>
                                {/* <li onClick={() => _openFlexNewTab('C10-10-22')}> */}
                                {/* <AutoTooltip placement="bottom" title={getComponentLangData().null}> */}
                                {/* <div> */}
                                {/* <Icon type="Icon-Btn-Edit"/>&nbsp; */}
                                {/* <a>getComponentLangData().null</a> */}
                                {/* </div> */}
                                {/* </AutoTooltip> */}
                                {/* </li> */}
                            </ul>
                        </div> : null
                    }
                    <Divider dashed>{getComponentLangData().icon}</Divider>
                    <ul>
                        <li onClick={_showCommonIcons}><Icon type="fa-image" /><a>{getComponentLangData().commonlyUsedICONS}</a></li>
                        <li onClick={_showIconsLibrary}><Icon type="fa-diamond" /><a>{getComponentLangData().iconLibrary}</a></li>
                    </ul>
                </div>
                <div class={`${_prefix}-develop-console-right`}>
                    <Divider dashed>{getComponentLangData().pageParameter}</Divider>
                    <div class={`${_prefix}-develop-console-right-border`}>
                        <pre class={`${_prefix}-develop-console-right-bash`}>
                            {JSON.stringify({
                              dataFormId: props.dataFormId,
                              url: props.tabItem && props.tabItem.url,
                              params: props.params || {}
                            }, null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
  )
}
</script>

<style lang="less">
    @import url('./style/index.less');
</style>
