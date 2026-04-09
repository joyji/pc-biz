<!--
 * @Author: xhan4
 * @Date: 2022-02-22 9:45:57
 * @LastEditTime: 2023-12-08 10:42:21
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:PersonalManager
-->
<template>
  <component :is='renderNavRight' />
</template>
<script setup lang='jsx'>
import { ConfigProvider, Switch, Form, Tabs, Modal, Select, List, Radio } from '@amix/components'
import {
  Divider,
  Password,
  Icon,
  LoginModal
} from "@amix/components"
import { colorFuncs, publisher, cache } from '@amix/tools'
import {
  lang,
  langType
} from '@/lib/i18n'
import { removeLevelMore, flatToTree } from '@/lib/menutransform'
// import Settings from "../../Common/Settings";
import defaultAvatarSrc from './Header/header.png'
import PersonImg from './Icon/person.png'
import emailPng from './style/email.svg'

import { useAppStore } from '@/stores/app'
// import defaultSettingSrc from './Icon/setting.png'
// import activeSettingSrc from './Icon/activeSetting.png'
// import defaultMessageSrc from './Icon/message.png'
// import activeMessageSrc from './Icon/activeMessage.png'
// import defaultSculpture from './Icon/sculpture.png'
// import activeSculpture from './Icon/activeSculpture.png'
import authorizeInfo from '../../../../appframe/Common/Authorize';
import { nextTick,h } from 'vue'
import ExportTask from './ExportTask.vue'
const { colorHex, colorHSL } = colorFuncs

const {_prefix, baseUrl, surface, brand} = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const downloadUrl = `${baseUrl}/common/FileOperateController/downloadFileByFileId`
const TabPane = Tabs.TabPane
_this.tags = null;
_this.tag = null;
const props = defineProps({
  form: Object
})

const user = cache.getUser();
const store = useAppStore()
const attrs = useAttrs()
const state = reactive({
  dropDownState: 'top',
  dropDownBox: 'none',
  dropPersonalState: 'top',
  dropPersonalBox: 'none',
  visible: false,
  bellState: false,
  plusState: false,
  passVisiable: false,
  msgAni: null,
  msgData: [],
  infoShow: false,
  dropRun: '',
  activeId: [],
  avatarSrc: cache.getUser().avatar
    ? `${downloadUrl}/${cache.getUser().avatar}`
    : defaultAvatarSrc,
  messageList: [],
  messageItemType: 'ReminderLetter',
  intervalDays: '1',
  size: 10,
  index: 0,
  wetherRead: '',
  loading: false,
  id: Math.uuid(),
  isAcrossData: false,
  isLoginModal: _this.$profile.OpenLoginModal ?? false, // 是否需要弹窗
  unReadMessageCount: 0,
  messageItemTypeCountMap: new Map(),
  messageItemTypeRangeMap: new Map(),
  // sculptureSrc: defaultSculpture,
  showSculpture: false,
  // MessageSrc: defaultMessageSrc,
  showMessage: '',
  // settingSrc: defaultSettingSrc,
  showSetting: false,
  showLogout:false,
})

onMounted(() => {
  const tagA = document.querySelectorAll(`.${_prefix}-personal-box`)
  const tagB = document.querySelectorAll(
    `.${_prefix}-personal-operation-container`
  )
  if (tagA.length > 0 || tagB.length > 0) {
    _this.tag = tagA[tagA.length - 1]
    _this.tags = tagB[tagB.length - 1]
    window.addEventListener('click', _executeCA)
    // window.addEventListener('mouseover', _executeCB)
  }
  window.addEventListener('click', _excuteMsg, true);
  if (cache.getItem('_isShowLoginModal')) {
    state.isAcrossData = true
  } else {
    cache.setItem('_isShowLoginModal', 'false')
    state.isAcrossData = false
  }
  //是否显示退出按钮
  showLogout()
  getAllMessages()
  publisher.listen('changeValue', getAllMessages)
  publisher.listen('avatarSrcListen', onAvatarSuccess)
  // _this.$rest.get('/dict/getDictByCode/MessageItemType',{},{},'config').then((res) => {
  //   let data = {}
  //       if(res.code==='00000000'){
  //           data = res.data
  //       }
  //   // aboutRead(data.items);
  // })
})
const showLogout = ()=>{
  _this.$rest.post('/param/getParamDTO',{
        paramCode:'SystemConfig'
    },undefined,'config').then(res=>{
      if(res.code==='00000000'){
        state.showLogout = res.data.itemMap.HideUserExitButton.value=='N'

      }
    })
}
onBeforeUnmount(() => {
  window.removeEventListener('click', _executeCA)
  // window.removeEventListener('mouseover', _executeCB)
  publisher.remove('changeValue', getAllMessages)
  publisher.listen('avatarSrcListen', onAvatarSuccess)
})
const aboutRead = (params) => {
  const promiseArr = params.map((param) => {
    return _this.$rest.get(`/common/msgReceiver/pageListByIntervalDays/${param.code}/1/0/10`,{},{},'config');
  })
  Promise.all(promiseArr).then((res) => {
    state.messageList = res.map((res, index) => {
      state.messageItemTypeRangeMap.set(params[index].code, '1');
      return {
        tab: `${params[index].name}`, key: `${params[index].code}`, content: res,
      }
    })
  })
}

const restructureMsgData = (value) => {
  return value.map((items, index) => ({ ...items, isShow: index < 1 }))
}

const onAvatarError = () => {
  state.avatarSrc = defaultAvatarSrc
}

const onAvatarSuccess = () => {
  state.avatarSrc = cache.getUser().avatar
    ? `${downloadUrl}/${cache.getUser().avatar}`
    : defaultAvatarSrc
}
const _excuteMsg = (e) => {
  const msgDom = _this.msgInstance?.compareDocumentPosition(e.target)
  if (state.msgAni && msgDom !== 20 && msgDom !== 0) {
    state.msgAni = false;
    state.showMessage = false;
    // state.MessageSrc = defaultMessageSrc
    nextTick(() => {
      state.activeId.length > 0 && deleteReadMessage()
    })
  }
}
const _executeCA = (e) => {
  if (
    state.dropDownBox !== 'none' &&
    _this.tag &&
    _this.tag.compareDocumentPosition(e.target) < 20
  ) {
    _closeDropDown(1)
  }
  if (state.dropDownBox === 'none') {
    _closePersonalBox()
  }
}
// const _executeCB = (e) => {
//   if (state.plusState && _this.tags && _this.tags.compareDocumentPosition(e.target) !== 20) {
//     _closeDropDown(2);
//   }
// }

// content: h('div', {}, [
//       h('p', 'some messages...some messages...'),
//       h('p', 'some messages...some messages...'),
//     ]),
//TODO:首页对接下载进度
const _viewDownload = () => {
  _this.$openModal(<ExportTask/>, {
    title:"数据导出任务",
    width:'80%'
  });
}



const _authFlow = () => {
  _this.$flexTabs.open('流程委托', 'Common/Authorize');
}



//联系我们
const _getContactUs = () => {
  _this.$rest.get(`/navigation/getContactUs`, {}, {},'config')
      .then(res => {
        if (res) {
          let msg=[];
            res.data.forEach((item,idx)=>{
              msg.push(<div>{item.value}</div>)
            })
            _this.$Modal.info({
              title:'联系我们',
              content: h('div',{},msg),
              width:480
            })
            
        } else {
            _this.$Message.error(langData.base.appframe.common.saveFailed)
        }
      })
      .catch(error => {
          // 处理异常
      })
}


const _dropPersonalBox = (e) => {
  if (state.dropPersonalState === 'down') {
    state.dropPersonalState = 'top';
    state.dropPersonalBox = 'none';
    state.showSculpture = false
  } else {
    state.dropPersonalState = 'down';
    state.dropPersonalBox = 'block';
    // state.sculptureSrc = activeSculpture;
    // state.settingSrc = defaultSettingSrc;
    // state.MessageSrc = defaultMessageSrc;
    state.showSculpture = true;
    state.showSetting = false;
    state.showMessage = false;
    state.dropDownBox = 'none';
  }
  e.stopImmediatePropagation();
}
const _closePersonalBox = (e) => {
  state.dropPersonalState = 'top';
  state.dropPersonalBox = 'none';
  // state.sculptureSrc = defaultSculpture;
  state.showSculpture = false;
}

const _closeDropDown = (num) => {
  if (num === 1) {
    state.dropDownState = 'top'
    state.dropDownBox = 'none'
    // state.settingSrc = defaultSettingSrc
    state.showSetting = false
  } else if (num === 2) {
    state.plusState = false
  }
}
const _dropDownBox = (e) => {
  if (state.dropDownState === 'down') {
    state.dropDownState = 'top'
    state.dropDownBox = 'none'
    // state.settingSrc = defaultSettingSrc
    state.showSetting = false
  } else {
    state.dropDownState = 'down'
    state.dropDownBox = 'block'
    state.plusState = false
    // state.settingSrc = activeSettingSrc
    // state.sculptureSrc = defaultSculpture
    // state.MessageSrc = defaultMessageSrc
    state.showSetting = true
    state.showSculpture = false
    state.showMessage = false
    state.dropPersonalBox = 'none'
  }
  e.stopImmediatePropagation()
}
const _changeTheme = (value) => {
  const configMenuWidth = parseInt(surface.defaultOptions.menuWidth) + 12
  const menuId = JSON.parse(cache.getItem('menuId'))
  let menuType
  if (value === 2) {
    menuType = 'navTree'
    store.menuWidth = !store.navTreeCollapse ? 61 : (configMenuWidth || 195)
  } else if (value === 3) {
    menuType = 'megaTree'
    if (menuId && menuId.length > 1) {
      const childData = removeLevelMore(flatToTree(store.menuList).data).filter(item => item.id === menuId[0])
      const childArray = childData[0].children

      store.treeData = childArray || []
      store.treeState = childArray ? '' : 'none'
      store.menuWidth = childArray ? configMenuWidth || 196 : 15
    } else {
      store.menuWidth = 15
    }
  } else {
    menuType = 'megaMenu'
    store.menuWidth = 15
  }
  store.menuType = menuType

  // _this.flexTabsInstance.goToTab && _this.flexTabsInstance.goToTab(menuId[menuId.length - 1]);

  _this.$rest.post('/auth/user/my/saveBehavior', { id: cache.getItem('layoutId'), objectId: menuType, objectType: 'MySkinLayout' },{},'config')
}

const _logOut = () => {
  _this.$rest.postForWeb(
    '/logout',
    {},
    {
      headers: {
        'X-Requested-With': 'XMLHttpRequest'
      }
    },'config'
  )
    .then(async() => {
      // cache.setUser({});
      // cache.setSessionId("");
      // cache.setItem("menuId", []);
      // cache.removeItem("_isShowLoginModal");
      cache.clear()
      if(process.env.NODE_ENV == 'production'&&process.env.INJECT&&process.env.INJECT.vueAppEnv){
				let env = process.env.INJECT.vueAppEnv
				if(env){
					let globalConfig = await import(`../../../../global.${env}.json`)
					window.location.replace(globalConfig.logoutUrl)
				}
			}else{
        window.location.reload()
      }
    })
    .catch((err) => {
      // Modal.error({
      //   title: langData.base.appframe.personalmanager.exitError,
      //   content: JSON.stringify(err)
      // })
    })
}
const _singlePage = (value) => {
  const result = value ? 'spa' : 'tabs'
  _this.$rest.post('/auth/user/my/saveBehavior', {
    id: cache.getItem('pageId'),
    objectId: result,
    objectType: 'MyPageType'
  },{},'config')
  cache.setItem('pageType', result)
  store.pageType = result
}
const handleResetPass = () => {
  _closeDropDown(1)
  state.passVisiable = true
}
const hidePassModal = (flag) => {
  if (flag) {
    handlePassSubmit()
  } else {
    props.form.resetFields()
    state.passVisiable = false
  }
}
const handlePassSubmit = () => {
  const { validateFields, resetFields } = props.form
  validateFields((err, param) => {
    if (!err) {
      const resetData = {
        oldPwd: param.originPass,
        newPwd: param.newPass
      }
      _this.$rest.post(
        '/account/userModifyPwd',
        {},
        {
          data: _this.$utils.param(resetData, true),
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest'
          }
        }
      )
        .then(() => {
          state.passVisiable = false
          resetFields()
          cache.setUser({})
          cache.setSessionId('')
          cache.setItem('menuId', [])
          window.location.reload()
        })
        .catch((err) => {
          if (err) {
            if (err.message.length > 8) {
              props.form.setFields({
                newPass: {
                  value: param.newPass,
                  errors: [new Error(err.message)]
                }
              })
            } else {
              // 原密码错误
              props.form.setFields({
                originPass: {
                  value: param.originPass,
                  errors: [new Error(err.message)]
                }
              })
            }
          }
        })
    }
  })
}

const getAuthorizeList = (personalObj) => {
  _this.$flexTabs.open(langData.base.appframe.personalmanager.setting, 'Common/Settings', {
    record: personalObj
  });
  state.dropDownState = 'top'
  state.dropDownBox = 'none'
}

const informationTabPane = (prefix, personalObj) => {
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 14, offset: 1 },
    colon: false
  }
  return (
    <div class={`${prefix}-tabPane1`}>
      <div class={`${prefix}-tabPane1-portrait`}>
        <img
          class={`${prefix}-tabPane1-portrait-icon`}
          src={state.avatarSrc}
          onError={onAvatarError}
        />
      </div>
      <div class={`${prefix}-tabPane1-register`}>
        <div class={`${prefix}-tabPane1-register-item`}>
          <span class={`${prefix}-tabPane1-register-item-name`}>
            姓名：
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            {personalObj.name}
          </span>
        </div>
        <div class={`${prefix}-tabPane1-register-item`}>
          <span class={`${prefix}-tabPane1-register-item-name`}>
            用户名：
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            {personalObj.code}
          </span>
        </div>
        <div class={`${prefix}-tabPane1-register-item`}>
          <span class={`${prefix}-tabPane1-register-item-name`}>
            部门：
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            {personalObj.orgName}
          </span>
        </div>
        <div class={`${prefix}-tabPane1-register-item`}>
          <span className={`${prefix}-tabPane1-register-item-name`}>
            岗位：
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            {personalObj.job.jobName}
          </span>
        </div>
        <div class={`${prefix}-tabPane1-register-item`}>
          <span className={`${prefix}-tabPane1-register-item-name`}>
            {langData.base.appframe.personalmanager.email}
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            {personalObj.email}
          </span>
        </div>
        <div
          class={`${prefix}-tabPane1-register-item`}
          style={{ display: _this.$profile.codeInternationalization ? '' : 'none' }}
        >
          <span class={`${prefix}-tabPane1-register-item-name`}>
            {langData.base.appframe.personalmanager.language}
          </span>
          <span class={`${prefix}-tabPane1-register-item-value`}>
            <Select
              options={langType.map((item) => {
                return {
                  code: item.lang,
                  name: item.name
                }
              })}
              value={lang}
              style={{
                width: '70%',
                zIndex: '11111'
              }}
              onChange={handleChange}
            ></Select>
          </span>
        </div>
      </div>
      <div class={`${prefix}-tabPane1-button`}>
        <Button onClick={_logOut} type={''}>
          退出登录
        </Button>
      </div>
    </div>
  )
}
const handleChange = (value) => {
  const params = { language: value }
  // 只有登录时可切换
  _this.$rest.post(
    '/i18n/switchLanguage',
    {},
    {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    }
  ).then(() => {
    cache.setItem('lang', value)
    window.lang.type = value
    document.title = title[value]
    type = value
    window.location.reload()
  })
}
const navSwitchTabPane = (prefix, layoutStyle) => {
  const bgColor = store.themeColor
  let navTree = 'three'
  let megaTree = 'two'
  let megaMenu = 'one'
  if (layoutStyle === 'megaTree') {
    megaTree = 'twod'
  } else if (layoutStyle === 'megaMenu') {
    megaMenu = 'oned'
  } else if (layoutStyle === 'navTree') {
    navTree = 'threed'
  }
  return (
    <div class={`${prefix}-tabPane2`}>
      <div
        class={`${prefix}-tabPane2-${megaMenu}`}
        onClick={() => _changeTheme(1)}
      >
        <div class={`${prefix}-tabPane2-${megaMenu}-nav1`}>
          <div
            class={`${prefix}-tabPane2-${megaMenu}-nav1-top`}
            style={{
              background: layoutStyle === 'megaMenu' ? bgColor : '#D4D6D8'
            }}
          />
        </div>
        <div class={`${prefix}-tabPane2-${megaMenu}-text`}>
          {langData.base.appframe.personalmanager.topNavigation}
        </div>
      </div>
      <div
        class={`${prefix}-tabPane2-${megaTree}`}
        onClick={() => _changeTheme(3)}
      >
        <div class={`${prefix}-tabPane2-${megaTree}-nav1`}>
          <div
            class={`${prefix}-tabPane2-${megaTree}-nav1-top`}
            style={{
              background: layoutStyle === 'megaTree' ? bgColor : '#D4D6D8'
            }}
          />
          <div
            class={`${prefix}-tabPane2-${megaTree}-nav1-left`}
            style={{
              background: layoutStyle === 'megaTree' ? bgColor : '#D4D6D8'
            }}
          />
        </div>
        <div class={`${prefix}-tabPane2-${megaTree}-text`}>
          {langData.base.appframe.personalmanager.topAndSideNavigation}
        </div>
      </div>
      <div
        class={`${prefix}-tabPane2-${navTree}`}
        onClick={() => _changeTheme(2)}
      >
        <div class={`${prefix}-tabPane2-${navTree}-nav1`}>
          <div
            class={`${prefix}-tabPane2-${navTree}-nav1-left`}
            style={{
              background: layoutStyle === 'navTree' ? bgColor : '#D4D6D8'
            }}
          />
        </div>
        <div class={`${prefix}-tabPane2-${navTree}-text`}>
          {langData.base.appframe.personalmanager.sideNavigation}
        </div>
      </div>
      {surface.switcher.enableOpenModel
        ? (
          <div class={`${prefix}-tabPane2-singlePage`}>
            <span>
              {langData.base.appframe.personalmanager.singlePageApplication}
            </span>
            <Switch
              defaultChecked={store.pageType !== 'tabs'}
              checkedChildren={langData.base.appframe.personalmanager.open}
              unCheckedChildren={langData.base.appframe.personalmanager.close}
              onChange={_singlePage}
            />
          </div>
        )
        : (
          ''
        )}
    </div>
  )
}
const _getColorItem = (value) => {
  value = value.toLowerCase()
  switch (value) {
    case '#333333':
      return 'item1';
    case '#003399':
      return 'item2';
    case '#3256e8':
      return 'item3';
    case '#00a1e9':
      return 'item4';
    case '#016937':
      return 'item5';
    case '#1FD286':
      return 'item6';
    case '#eda617':
      return 'item7';
    case '#f05a23':
      return 'item8';
    case '#c8161e':
      return 'item9';
    case '#ffffff':
      return 'item10';
    case '#181818':
      return 'item11';
    case '#c1b299':
      return 'item12';
  }
}
const _handleThemeColor = (value, type) => {
  // debugger
  const element = document.querySelector(`.${_prefix}-theme-container-box-${value}`);
  const computedStyle = getComputedStyle(element);
  const getBgColor = computedStyle.backgroundColor;
  const data = {
    '@primary-bg': store.themeBgColor,
    '@primary-color': store.themeColor
  }
  if (type === 'allBgColor') {
    data['@primary-bg'] = getBgColor
  } else {
    data['@primary-color'] = getBgColor
  }
  ConfigProvider.config({
    theme: {
      primaryColor: data['@primary-color'],
      primaryBg: data['@primary-bg']
    }
  })
  const color = colorHSL(colorHex(getBgColor));
  document.documentElement.style.setProperty('--themeColor', data['@primary-color']);
  document.documentElement.style.setProperty('--hoverColor',color[1]);
  document.documentElement.style.setProperty('--selectedColor',color[4]);
  _changeThemeColor(getBgColor, value, type);
  $(`.ro-theme-container-box-${value}>span`).css('display','block').parents('.ro-theme-container-box')
    .siblings().find('span').css('display','none');
}
const _changeThemeColor = (a, b, type) => {
  const menuColor = colorRGB2Hex(a)
  const data = {
    id: cache.getItem('colorId'),
    objectType: 'MySkinColor'
  }
  if (type === 'allBgColor') {
    store.themeBgColor = menuColor
    store.themeBgColorB = b
    data.objectId = `${store.themeColor}&${store.themeColorB}&${menuColor}&${b}`
  } else {
    store.themeColor = menuColor
    store.themeColorB = b

    data.objectId = `${menuColor}&${b}&${store.themeBgColor}&${store.themeBgColorB}`
  }
  _this.$rest.post('/auth/user/my/saveBehavior', data,{},'config')
}
const colorRGB2Hex = (color) => {
  const rgb = color.split(',')
  const r = parseInt(rgb[0].split('(')[1])
  const g = parseInt(rgb[1])
  const b = parseInt(rgb[2].split(')')[0])
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
}
const switchBackgroundColor = (prefix) => {
  const currentColor = _getColorItem(store.themeBgColor)
  // 白色 黑色 莫兰迪
  const colors = [{ k: 'item10' }, { k: 'item11' }, { k: 'item12' }]
  return (
    <div class={`${prefix}-theme-container`}>
      {colors.map((item) => (
        <div key={item.k} class={`${prefix}-theme-container-box`}>
          <div
            class={`${prefix}-theme-container-box-item ${prefix}-theme-container-box-${item.k}`}
            onClick={() => _handleThemeColor(item.k, 'allBgColor')}
          >currentColor
            <span
              style={{ display: currentColor === item.k ? '' : 'none' }}
              class={`${prefix}-theme-container-box-${item.k}-selected`}
            />
          </div>
          {/* <div class={`${prefix}-theme-container-box-text`}>{items.key}</div> */}
        </div>
      ))}
    </div>
  )
}
const switchThemeColor = (prefix) => {
  const item = _getColorItem(store.themeColor)
  const itemArr = [
    { key: 'A', value: 'item1' },
    { key: 'B', value: 'item2' },
    { key: 'C', value: 'item3' },
    { key: 'D', value: 'item4' },
    { key: 'E', value: 'item5' },
    { key: 'F', value: 'item6' },
    { key: 'G', value: 'item7' },
    { key: 'H', value: 'item8' },
    { key: 'I', value: 'item9' }
  ]
  return (
    <div class={`${prefix}-theme-container`} style={{ width: '240px', height: '240px', padding: '0px', marginLeft: '53px' }}>
      {itemArr.map(items =>
        <div key={items.key} class={`${prefix}-theme-container-box`} style={{ margin: '0px', width: '72px', height: '72px' }}>
          <div class={`${prefix}-theme-container-box-item ${prefix}-theme-container-box-${items.value}`} onClick={() => _handleThemeColor(items.value)} style={{ height: '100%', width: '100%', borderRadius: '2px' }}>
            <span style={{ display: item === items.value ? '' : 'none', background: `${items.value}` }} class={`${prefix}-theme-container-box-${items.value}-selected`} />
          </div>
          {/* <div class={`${prefix}-theme-container-box-text`}>{items.key}</div> */}
        </div>
      )}
    </div>
  );
}
const _rock = (e) => {
  e.stopPropagation()
  state.msgAni = state.msgAni === null ? true : !state.msgAni
  state.dropDownState = 'top'
  state.dropDownBox = 'none'
  // state.MessageSrc = activeMessageSrc;
  // state.sculptureSrc = defaultSculpture;
  // state.settingSrc = defaultSettingSrc;
  state.showMessage = true;
  state.showSculpture = false;
  state.showSetting = false;
  state.dropPersonalBox = 'none';
  state.dropDownBox = 'none';
  nextTick(() => {
    state.activeId.length > 0 && deleteReadMessage()
  })
}
const getAllMessages = () => {
  refreshUnMessageCount();
}
const deleteReadMessage = () => {
  _this.$rest.post('/common/message/readClickedMessages', {
    receiverIds: state.activeId
  }).then((ret) => {
    ret && getAllMessages()
  })
}
const hiddenClick = (e) => {
  e.stopPropagation()
}
const handleBrefs = (e) => {
  e.stopPropagation()
  const ids = []
  state.msgData = state.msgData.map((item) => {
    if (item.id === e.target.id) {
      !state.activeId.includes(item.id) && ids.push(item.id)
      return { ...item, isShow: !item.isShow }
    }
    if (item.isShow && item.id !== e.target.id) {
      return { ...item, isShow: false }
    }
    return item
  })
  state.dropRun = 'run'
  state.activeId = state.activeId.concat(ids)
}
const _overPlus = (e) => {
  state.plusState = true
  state.dropDownBox = 'none'
  state.dropDownState = 'top'
  e.stopImmediatePropagation()
}
const _outPlus = (e) => {
  state.plusState = false
  e.stopImmediatePropagation()
}
const handlePlusOver = (e, id) => {
  const idObj = document.getElementById(id).style
  idObj.background = store.themeColor || '#001529'
  idObj.color = '#fff'
}
const handlePlusOut = (e, id) => {
  const idObj = document.getElementById(id).style
  idObj.background = ''
  idObj.color = '#001529'
}
const _setLayoutSkin = (prefix, personalObj, layoutStyle) => {
  const { EnableCustomizeLayout, EnableCustomizeSkin } = surface.switcher
  const dataSource = ['快捷键设置', '授权设置']
  if (!EnableCustomizeLayout && EnableCustomizeSkin) {
    return (
      <Tabs defaultActiveKey="3" class={`${prefix}-personal-box-tab`} centered onClick={hiddenClick}>
        <TabPane tab={langData.base.appframe.personalmanager.skin} key="3" class={`${prefix}-personal-box-tab-tabPane`}>
          {switchThemeColor(prefix)}
        </TabPane>
        <TabPane tab="设置" key="4" class={`${prefix}-personal-box-tab-tabPane`}>
          <List
            class={`${prefix}-personal-box-tab-tabPane-list`}
            dataSource={dataSource}
            bordered={false}
            renderItem={(item) => (
              <List.Item
                actions={[<div onClick={() => { getAuthorizeList(personalObj) }}><Icon type='Icon-Tree-Fold3-Nomal'></Icon></div>]}

              >
                {item}
              </List.Item>
            )}
          />
        </TabPane>
      </Tabs>
    );
  } else if (EnableCustomizeLayout && !EnableCustomizeSkin) {
    return (
      <Tabs defaultActiveKey="2" class={`${prefix}-personal-box-tab`} centered onClick={hiddenClick}>
        <TabPane tab={langData.base.appframe.personalmanager.layoutStyle} key="2" class={`${prefix}-personal-box-tab-tabPane`}>
          {navSwitchTabPane(prefix, layoutStyle)}
        </TabPane>
      </Tabs>
    );
  } else if (!EnableCustomizeLayout && !EnableCustomizeSkin) {
    return (
      <Tabs defaultActiveKey="1" class={`${prefix}-personal-box-tab`} centered onClick={hiddenClick}>
      </Tabs>
    );
  } else {
    return (
      <Tabs defaultActiveKey="2" class={`${prefix}-personal-box-tab`} type='line' centered onClick={hiddenClick}>
        <TabPane tab={langData.base.appframe.personalmanager.layoutStyle} key="2" class={`${prefix}-personal-box-tab-tabPane`}>
          {navSwitchTabPane(prefix, layoutStyle)}
        </TabPane>
        <TabPane tab={langData.base.appframe.personalmanager.skin} key="3" class={`${prefix}-personal-box-tab-tabPane`}>
          {switchThemeColor(prefix)}
        </TabPane>
        <TabPane tab="设置" key="4" class={`${prefix}-personal-box-tab-tabPane`}>
          <List
            class={`${prefix}-personal-box-tab-tabPane-list`}
            dataSource={dataSource}
            bordered={false}
            renderItem={({item}) => {
              return <List.Item
                actions={[<div><Icon type='Icon-Tree-Fold3-Nomal'></Icon></div>]}
                onClick={() => { getAuthorizeList(personalObj) }}
              >
                {item}
              </List.Item>
            }}
          />
        </TabPane>
      </Tabs>
    );
  }
}
const getRightRadius = (num) => {
  let result = { style: { right: '-5px',cursor:'pointer' }, value: num }
  if (num === 0) {
    result = { style: { display: 'none' }, value: '' }
  } else if (num > 0 && num <= 9) {
    result = { style: { right: '-5px',cursor:'pointer' }, value: num }
  } else if (num > 9 && num <= 99) {
    result = { style: { right: '-15px',cursor:'pointer' }, value: num }
  } else if (num > 99) {
    result = { style: { right: '-22px',cursor:'pointer' }, value: '99+' }
  }
  return result
}
const openSendMessageTab = () => {
  _this.$flexTabs.open('发送站内信', 'Person/Message');
}
const openReceiveMessageTab = () => {
  _this.$flexTabs.open('查看站内信', 'Person/Message/MessageReceiverList');
}
const onChange = (value, key) => {// 切换消息时间区间
  const monthIntervalDay = _this.$dayjs().diff(_this.$dayjs().subtract(1, 'month'), 'day');
  state.messageItemTypeRangeMap.set(key, value);
  state.intervalDays = value === 'month' ? monthIntervalDay : value;
  state.loading = true;
  state.index = 0;
  refreshUnMessageCount()
  _this.$rest.get(`/common/msgReceiver/pageListByIntervalDays/${key}/${state.intervalDays}/${state.index}/${state.size}`,{},{},'config').then((res) => {
    const result = state.messageList.map(item => {
      if (item.key === key) {
        return { ...item, content: res };
      }
      return item
    });
    state.loading = false;
    state.messageList = result;
  })
}
const setReaded = (params) => {
  const receiverId = params.id
  const status = params.haveRead
  if (status === 'N') {
    _this.$rest.post(`/common/message/readMessage/${receiverId}`).then((res) => {
      params.haveRead = 'Y';
      refreshUnMessageCount();
    })
  }
}
const refreshUnMessageCount = () => {
  // _this.$rest.get('/common/msgReceiver/count/unreadMessages',{},{},'config').then((res) => {
  //   state.unReadMessageCount = res;
  // });
  // _this.$rest.get('/common/msgReceiver/selectMessageItemTypeCountList',{},{},'config').then((res) => {
  //   const messageItemTypeCountMap = new Map();
  //   res.forEach((item) => {
  //     messageItemTypeCountMap.set(item.messageItemType, item);
  //   })
  //   state.messageItemTypeCountMap = messageItemTypeCountMap;
  // });
}
const _navRight = (prefix, menuType) => {
  const cusEn = surface.customizeEnable ? 'active' : 'inactive'
  const bell = state.bellState ? 'bellActive' : 'bellStop'
  const news = state.bellState ? 'active' : 'news'
  const personalObj = cache.getUser()
  const layoutStyle = menuType || 'navTree'
  const messages = state.msgData
  const narRightMargin = menuType === 'navTree' ? '10px' : '2px'
  const right = getRightRadius(state.unReadMessageCount)
  const fullOrg = user?.org?.fullName?.split('/')?.filter(item => !!item) || [];
  let org;
  if (fullOrg.length > 2) {
    org = fullOrg.slice(2).join('/')
  } else {
    org = user?.org?.fullName?.substring(1) 
  }
  // const nameWidth =
  //   document.getElementById('name') &&
  //   document.getElementById('name').clientWidth
  if (!brand.messageSummaryEnable && brand.quickCreateEnable) {
    return (
      <div style={{ minWidth: '159px', marginRight: '36px' }} class={`${prefix}-nav-right`}>
        <div class={`${prefix}-nav-right-items`}>
          <img
            class={`${prefix}-personal-portrait ${prefix}-personal-noselect ${prefix}-personal-noselect`}
            src={state.avatarSrc}
            onError={onAvatarError}
            onClick={_dropDownBox} />
          <span class={`${prefix}-navRight-text-name`} onClick={_dropDownBox}>{personalObj.name}</span>
          <span class={`${prefix}-personal-${dropDownState}-dropDownBox`} onClick={_dropDownBox} />
          <div style={{ display: state.dropDownBox }} class={`${prefix}-personal-box ${prefix}-personal-${cusEn} ${prefix}-personal-two`}>
            {surface.customizeEnable ?
              _setLayoutSkin(prefix, personalObj, layoutStyle)
              :
              informationTabPane(prefix, personalObj)
            }
          </div>
        </div>
        <Divider type='vertical' />
        <div class={`${prefix}-right-items`}>
          <div class={`${prefix}-personal-operation`}
            onMouseover={_overPlus}
            onMouseout={_outPlus}
          >
            <span
              class={`${prefix}-personal-operation-plus`}
            />
            <span style={{ display: state.plusState ? '' : 'none' }} class={`${prefix}-personal-operation-plusBlock`} />
            <div style={{ display: state.plusState ? '' : 'none' }} class={`${prefix}-personal-operation-container`}>
              <div
                onClick={() => { openSendMessageTab() }}
                onMouseover={(e) => handlePlusOver(e, `${prefix}-personal-mail`)}
                onMouseout={(e) => handlePlusOut(e, `${prefix}-personal-mail`)}
                class={`${prefix}-personal-operation-container-text`}
                id={`${prefix}-personal-mail`}
                style={state.txtStyle}
              >
                <Icon type='mail' />
                <span>{langData.base.appframe.personalmanager.sendMail}</span>
              </div>
              <div
                onClick={() => { openReceiveMessageTab() }}
                onMouseover={(e) => handlePlusOver(e, `${prefix}-personal-thumb`)}
                onMouseout={(e) => handlePlusOut(e, `${prefix}-personal-thumb`)}
                class={`${prefix}-personal-operation-container-text`}
                id={`${prefix}-personal-thumb`}
              >
                <Icon type='fa-thumb-tack' />
                <span>{'查看站内信'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (!brand.quickCreateEnable && brand.messageSummaryEnable) {
    return (
      <div style={{ minWidth: '211px', marginRight: menuType === 'navTree' ? '0' : '-7px' }} class={`${prefix}-nav-right`}>
        <div class={`${prefix}-nav-right-items`}>
          <img
            class={`${prefix}-personal-portrait ${prefix}-personal-noselect ${prefix}-personal-noselect`}
            src={state.avatarSrc}
            onError={onAvatarError}
            onClick={_dropDownBox} />                     <span class={`${prefix}-navRight-text-name`} onClick={_dropDownBox}>{personalObj.name}</span>
          <span class={`${prefix}-personal-${dropDownState}-dropDownBox`} onClick={_dropDownBox} />
          <div style={{ display: state.dropDownBox }} class={`${prefix}-personal-box ${prefix}-personal-${cusEn} ${prefix}-personal-two`}>
            {surface.customizeEnable ?
              _setLayoutSkin(prefix, personalObj, layoutStyle)
              :
              informationTabPane(prefix, personalObj)
            }
          </div>
        </div>
        <Divider type='vertical' />
        <span ref={instance => _this.msgInstance = instance} onClick={_rock} style={{ position: 'relative' }}>
          <span class={`${prefix}-personal-information-prompt ${prefix}-navRight-text`}>{langData.base.appframe.personalmanager.messageCenter}</span>
          <span class={`${prefix}-personal-information`}>
            <Icon class={`${prefix}-information-${bell}`} type={'roic-email'} />
            <span style={right.style} class={`${prefix}-personal-information-prompt-${news}`}>
              <span style={{ display: state.bellState ? 'none' : '', height: menuType === 'navTree' ? '18px' : '19px' }} class={`${prefix}-personal-information-prompt-news-nums`}>{right.value}</span>
            </span>
          </span>
          <span class={`${prefix}-msglist ${prefix}-msglist${state.msgAni}`} onClick={hiddenClick}>
            <span class={`${prefix}-msglist-main`}>
              {
                messages.length > 0 ?
                  messages.map((items, index) => <span id={items.id + index} key={items.id} class={`${prefix}-msglist-main-block`}>
                    <span id={items.id} class={`${prefix}-msglist-main-block-origin`} onClick={handleBrefs}>
                      <span id={items.id}>{langData.base.appframe.common[items.title]}</span>
                      <Icon class={`${prefix}-msglist-main-block-origin-icon${dropRun}${items.isShow}`} type='down' />
                    </span>
                    <span class={`${prefix}-msglist-main-block-content ${prefix}-msglist-main-block-content${items.isShow}`}>
                      <span class={`${prefix}-msglist-main-block-content-bref`}>{items.content}</span>
                      <span style={{ display: items.linkUrl ? 'block' : 'none' }} onClick={(e) => handleDetailInfo(e, items)} class={`${prefix}-msglist-main-block-content-modal`}>详情 </span>
                    </span>
                  </span>)
                  :
                  <span class={`${prefix}-msglist-main-nothing`}>{langData.base.appframe.personalmanager.noNewMessage}</span>
              }
            </span>
            <span onClick={handleAllMsg} class={`${prefix}-msglist-allmsg`}>{langData.base.appframe.personalmanager.openHasRead}</span>
          </span>
        </span>
      </div>
    );
  } else if (!brand.messageSummaryEnable && !brand.quickCreateEnable) {
    return (
      <div class={`${prefix}-nav-right ${prefix}-nav-rightLast`}>
        <div class={`${prefix}-nav-right-items`}>
          <img
            class={`${prefix}-personal-portrait ${prefix}-personal-noselect`}
            src={state.avatarSrc}
            onError={onAvatarError}
            onClick={_dropDownBox} />                    <span class={`${prefix}-navRight-text-name`} onClick={_dropDownBox}>{personalObj.name}</span>
          <span class={`${prefix}-personal-${dropDownState}-dropDownBox`} onClick={_dropDownBox} />
          <div style={{ display: state.dropDownBox }} class={`${prefix}-personal-box ${prefix}-personal-${cusEn} ${prefix}-personal-last`}>
            {surface.customizeEnable ?
              _setLayoutSkin(prefix, personalObj, layoutStyle)
              :
              informationTabPane(prefix, personalObj)
            }
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div class={`${prefix}-nav-right`} style={{ marginRight: '0px'}}>
        <div className={`${prefix}-nav-right-icon`}>
          <a-tooltip title="导出中心">
            <Icon type="gy-download" onClick={_viewDownload}/>
          </a-tooltip>
        </div>
        <div className={`${prefix}-nav-right-icon`}>
          <a-tooltip title="委托">
            <Icon type="gy-entrust" onClick={_authFlow}/>
          </a-tooltip>
        </div>
        <div className={`${prefix}-nav-right-icon`}>
          <a-tooltip title="联系我们">
            <Icon type="gy-contact" onClick={_getContactUs}/>
          </a-tooltip>
        </div>
        <div
            class={`${prefix}-nav-right-userInfo`}
            onClick={_dropPersonalBox}
            style={{
              display: 'flex',
              marginRight: '6px',
              cursor: 'pointer',
              height: '20px'
            }}
        >
          <img src={PersonImg}/>
          <Icon type={state.dropPersonalBox==='none'?'gy-drop-down':'gy-pull-up'} style={{width:'12px',marginLeft:'5px'}}/>
          <div
              style={{ display: state.dropPersonalBox, position: 'absolute', right: '12px', top: '53px' }}
              class={`${prefix}-personal-box ${prefix}-personal-${cusEn} ${prefix}-personal-three`}
              onClick={hiddenClick}
          >
            <div style={{padding: '24px 24px 16px 24px', borderBottom: '1px solid #F0F0F0', display: 'flex', alignItem: 'center'}}>
              <img src={PersonImg} style={{height: '40px'}}/>
              <div style={{fontSize: '14px', marginLeft: '12px', color: 'rgba(0, 0, 0, 0.4)', textAlign: 'left', width: '100%'}}>
                <div><strong style={{color: '#000'}}>{user.name}</strong>{`（${user.code}）`}</div>
                <div style={{marginTop: '4px'}}>{user.job?.jobName ? `${org}/${user.job.jobName}` : org}
                  {state.showLogout?<span style={{float: 'right'}}>
                    {user.email && <Tooltip title={user.email} placement='bottomRight'>
                      <img src={emailPng}/>
                    </Tooltip>}
                    
                  </span>:<div style={{paddingTop:'2px'}}>{user.email}</div>}</div>
              </div>
            </div>
            
          { state.showLogout&& <div style={{padding: '24px', display: 'flex', fontSize: '14px'}} onClick={_logOut}>
              <Icon type='gy-export' class='gy-export'/>
              退出登录
            </div>}
          </div>
        </div>

      </div>
    );
  }
}
const handleAllMsg = (e) => {
  e.stopPropagation()
  state.msgAni = false
  openReadedMsg(false)
}
const switchMenu = (e, currentId) => {
  if (currentId === 'sculpture') {
    if (state.sculptureSrc) {
      setTimeout(() => {
        // state.sculptureSrc = defaultSculpture;
        state.showSculpture = false
        state.dropPersonalState = 'top'
      }, 0);
      return
    }
  }
  if (currentId === 'message') {
    if (state.showMessage) {
      setTimeout(() => {
        // state.MessageSrc = defaultMessageSrc
        state.showMessage = false
      }, 0);
    }
  }
  else {
    if (currentId === 'setting') {
      if (state.showSetting) {
        setTimeout(() => {
          // state.settingSrc = defaultSettingSrc;
          state.showSetting = false
        }, 0);

      }
    }
  }
}

const openReadedMsg = (params) => {
  if (!params) {
    _this.$flexTabs.createTab(langData.base.appframe.app.history, 'Person/Messages')
  } else {
    _this.$flexTabs.createTab(langData.base.appframe.app.allUnread, 'Person/MessageMoreInfo')
  }
}

const openDetail = (title, link, param) => {
  _this.$flexTabs.createTab(title, link, JSON.parse(param))
}

const handleDetailInfo = (e, item) => {
  e.stopPropagation()
  state.msgAni = false
  openDetail(item.title, item.linkUrl, item.linkUrlParam)
}
const getAccountType = () => {
  const user = cache.getUser() || {}
  return user.accountType
}
const handleOnScroll = (e) => {
  const { scrollTop, scrollHeight, clientHeight } = e.target;
  const pageCount = state.messageList.find((item) => {
    return item.key === state.messageItemType;
  }).content.pageCount;
  if ((scrollHeight - scrollTop) > (clientHeight + 1) || state.index >= pageCount - 1) {
    return;
  }
  if (_this.loadNextPage) {
    return;
  }
  _this.loadNextPage = true;
  _this.$rest.get(`/common/msgReceiver/pageListByIntervalDays/${state.messageItemType}/${state.intervalDays}/${state.index + 1}/${state.size}`,{},{},'config').then((res) => {
    const result = state.messageList.map(item => {
      if (item.key === state.messageItemType) {
        return {
          ...item,
          content: {
            ...res,
            dataList: [...item.content.dataList, ...res.dataList]
          }
        };
      }
      return item
    });
    state.messageList = result
    state.index = state.index + 1
  }).finally(() => {
    _this.loadNextPage = false;
  })

}
const renderNavRight = () => {
  const accountType = getAccountType()
  // const flag = menuType !== 'navTree' ? 'white' : 'gray';
  // const flag = menuType !== 'navTree' ? 'white' : 'white';
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 14, offset: 1 },
    colon: false
  }
  return (
    <div>
      {_navRight(_prefix, store.menuType)}
      <Modal
        key='password'
        title={langData.base.appframe.personalmanager.changePassWord}
        open={state.passVisiable}
        onOk={() => hidePassModal(true)}
        onCancel={() => hidePassModal(false)}
        okText={langData.base.appframe.personalmanager.ok}
        cancelText={langData.base.appframe.personalmanager.cancel}
      >
        <Form key='resetPassword' onSubmit={handlePassSubmit}>
          <FormItem
            label={langData.base.appframe.personalmanager.oldPassword}
            style={{ display: 'flex' }}
            name='originPass'
            rules={[
              {
                required: true,
                message:
                  langData.base.appframe.personalmanager.inputOldPassword
              }
            ]}
          >
            <Password />
          </FormItem>
          <FormItem
            label={langData.base.appframe.personalmanager.newPassword}
            style={{ display: 'flex' }}
            name='newPass'
            dependencies={['originPass']}
            rules={[
              {
                required: true
              },
              ({ getFieldValue }) => ({
                validator: (rule, value) => {
                  const originPass = getFieldValue('originPass')
                  if (!value) {
                    return Promise.reject(
                      new Error(
                        langData.base.appframe.personalmanager.inputNewPassword
                      )
                    )
                  }
                  const length = accountType === 'Administrator' ? 14 : 8
                  const results = []
                  if (/\d+/g.test(value)) {
                    results.push('number')
                  }
                  if (/[a-z]+/g.test(value)) {
                    results.push('word')
                  }
                  if (/[A-Z]+/g.test(value)) {
                    results.push('upWord')
                  }
                  if (/[`~!@#$%^&*()_+<>?:"{},.\/;'[\]]+/g.test(value)) {
                    results.push('spword')
                  }
                  if (results.length < 3 || value.length < length) {
                    const error =
                      langData.base.appframe.personalmanager.newPasswordError.replace(
                        /\{(\w+)\}/g,
                        (match, word) => {
                          if (word === 'length') {
                            return length
                          }
                          return word
                        }
                      )
                    Promise.reject(new Error(error))
                  } else if (originPass === value) {
                    Promise.reject(
                      new Error(
                        langData.base.appframe.personalmanager.samePasswordError
                      )
                    )
                  }
                  return Promise.resolve()
                }
              })
            ]}
          >
            <Password />
          </FormItem>
          <FormItem
            label={langData.base.appframe.personalmanager.confirmPassword}
            style={{ display: 'flex' }}
            name='confirmPass'
            rules={[
              {
                required: true
              },
              ({ getFieldValue }) => ({
                validator: (rule, value) => {
                  if (value && value !== getFieldValue('newPass')) {
                    Promise.reject(
                      new Error(
                        langData.base.appframe.personalmanager.notSamePassword
                      )
                    )
                  } else if (!value) {
                    Promise.reject(
                      new Error(
                        langData.base.appframe.personalmanager.inputConfirmPassword
                      )
                    )
                  } else {
                    return Promise.resolve()
                  }
                }
              })
            ]}
          >
            <Password />
          </FormItem>
        </Form>
      </Modal>
      {state.isLoginModal &&
        !state.isAcrossData &&
        state.msgData.value.length > 0
        ? (
          <LoginModal
            notityData={state.msgData.value}
            getAllMessages={getAllMessages}
            {...props}
            {...attrs}
          ></LoginModal>
        )
        : null}
    </div>
  )
}
</script>
<style lang='less'>
@import url('./style/index.less');
.gy-export {
  transform: rotate(90deg);
  margin-right: 13px;
  color: #333;
}
</style>
