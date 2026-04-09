<!--
 * @Author: rhuang
 * @Date: 2022-03-08 16:07:13
 * @LastEditTime: 2023-12-08 10:20:11
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>

<script setup lang="jsx">
import { Spin } from "@amix/components"
import defaultAvatarSrc from './style/header.png'
import { Upload, message } from 'ant-design-vue'
import { RedoOutlined, BarsOutlined } from '@ant-design/icons-vue'
import { publisher } from '@amix/tools'

const { _prefix, surface, baseUrl } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;

const pageStyle = surface.defaultOptions.pageStyle
const downloadUrl = `${baseUrl}/common/FileOperateController/downloadFileByFileId`

const props = defineProps({
})
const state = reactive({
  loading: false,
  btnHover: false,
  roleArray: [],
  taskObj: 0,
  remind: 0,
  completeCount: 0,
  avatarSrc: (_this.$cache.getUser().avatar) ? `${downloadUrl}/${_this.$cache.getUser().avatar}` : defaultAvatarSrc,
  expand: true,
  averageTime: 0
})

onMounted(() => {
  _this.$rest.get(`/assets/getRole/${_this.$cache.getUser().id}`).then((roleArray) => {
    state.roleArray = roleArray
  })
  _this.$rest.get('/common/homeComponentController/getToDo').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : `${ret}`
    state.taskObj = ret
  })
  _this.$rest.get('/common/homeComponentController/getRemind').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : `${ret}`
    state.remind = ret
  })
  _this.$rest.get('/common/homeComponentController/getCompleted').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : `${ret}`
    state.completeCount = ret
  })
  _this.$rest.get('/common/homeComponentController/getThisWeekAverageProcessTime').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : ret
    state.averageTime = ret
    state.averageTime = ret
  })
})
const splitLayout = (value) => {
  if (value === 'N') { return [] }
  if (value.length > 1) {
    return ['H', 'A']
  }
  return [].concat(value)
}
const _getModel = (defaultConfig) => {
  let model = 'tabs'
  if (defaultConfig === 'SPA') {
    model = 'spa'
  } else if (defaultConfig === 'MultiTab') {
    model = 'tabs'
  } else if (defaultConfig === 'BrowserTab') {
    model = 'btab'
  }
  return model
}
const handleSetupClick = () => {
  _this.$rest.postForWeb('/logout', {}, {
    headers: {
      'X-Requested-With': 'XMLHttpRequest'
    }
  },'config').finally(async() => {
    _this.$cache.setUser({})
    _this.$cache.setSessionId('')
    _this.$cache.setItem('menuId', [])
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
}

const onAvatarError = () => {
  state.avatarSrc = defaultAvatarSrc
}

const onAvatarSuccess = () => {
  publisher.trigger('avatarSrcListen')
}

const avatarUploadChange = (info) => {
  if (info.file.status === 'done') {
    message.success(langData.base.app.common.uploadSuccessfully)
    state.avatarSrc = `${downloadUrl}/${info.file.response}`
    // 刷新本地浏览器缓存
    const cacheUser = _this.$cache.getUser()
    cacheUser.avatar = info.file.response
    _this.$cache.setUser(cacheUser)
  } else if (info.file.status === 'error') {
    message.error(langData.base.app.common.uploadFailed)
  }
}

const handleExpand = () => {
  state.expand = !state.expand
}

const refresh = () => {
  _this.$rest.get('/common/homeComponentController/getToDo').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : ret
    state.taskObj = ret
  })
  _this.$rest.get('/common/homeComponentController/getRemind').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : ret
    state.remind = ret
  })
  _this.$rest.get('/common/homeComponentController/getCompleted').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : ret
    state.completeCount = ret
  })

  _this.$rest.get('/common/homeComponentController/getThisWeekAverageProcessTime').then(ret => {
    ret = parseInt(ret) < 10 ? `0${ret}` : ret
    state.averageTime = ret
  })
}

const render = () => {
  const prefix = _prefix
  const { name, orgName, email, phone } = _this.$cache.getUser()
  const uploadProps = {
    action: `${baseUrl}/common/authUser/changeAvatar`,
    accept: 'image/*',
    onChange: avatarUploadChange,
    headers: {
      'X-SESSION-TOKEN': _this.$cache.getSessionId()
    },
    showUploadList: false
  }
  return (
        <div class={`${prefix}-personal`} style={{ overflow: 'hidden' }}>
            <Spin spinning={state.loading} >
                <div class={`${prefix}-personal-expand`}>
                    <span class={`${prefix}-personal-expand-refresh`} onClick={refresh}><RedoOutlined /></span>
                    <span class={`${prefix}-personal-expand-button`} onClick={handleExpand}><BarsOutlined /></span>
                    {/* 折叠部分 */}
                    <section style={{ display: state.expand ? 'none' : 'block', height: '100%' }}>
                        <div class={`${prefix}-personal-expand-small`}>
                            <div class={`${prefix}-personal-expand-small-left`}>
                                <img
                                    class={`${prefix}-personal-expand-small-left-user`}
                                    src={state.avatarSrc}
                                    onError={onAvatarError} />
                            </div>
                            <div class={`${prefix}-personal-expand-small-right`}>
                                <ul class={`${prefix}-personal-expand-small-right-list`}>
                                    <li class={`${prefix}-personal-expand-small-right-list-li`}>
                                        <span style={{ color: '#0FBDA0', marginRight: '6px' }}>•</span>
                                        <div class={`${prefix}-personal-expand-small-right-list-li-info`}>
                                            <span>
                                                {langData.base.appframe.common.toDO}&nbsp;&nbsp;-
                                            </span>
                                            <span>&nbsp;&nbsp;{state.taskObj}</span>&nbsp;
                                            <span>
                                                {langData.base.appframe.common.tasks}
                                            </span>
                                        </div>
                                    </li>
                                    <li class={`${prefix}-personal-expand-small-right-list-li`}>
                                        <span style={{ color: '#0FBDA0', marginRight: '6px' }}>•</span>
                                        <div class={`${prefix}-personal-expand-small-right-list-li-info`}>
                                            <span>
                                                {langData.base.app.common.todayRemind}&nbsp;&nbsp;-
                                            </span>
                                            <span>&nbsp;&nbsp;{state.remind}</span>&nbsp;
                                            <span>
                                                {langData.base.appframe.common.tasks}
                                            </span>
                                        </div>
                                    </li>
                                    <li class={`${prefix}-personal-expand-small-right-list-li`}>
                                        <span style={{ color: '#0FBDA0', marginRight: '6px' }}>•</span>
                                        <div class={`${prefix}-personal-expand-small-right-list-li-info`}>
                                            <span>
                                                {langData.base.app.common.thisWeekAverageProcess}&nbsp;&nbsp;-
                                            </span>
                                            <span>
                                                &nbsp;&nbsp;{state.averageTime}
                                            </span>&nbsp;
                                            <span>
                                                {langData.base.app.common.hours}
                                            </span>
                                        </div>
                                    </li>
                                    <li class={`${prefix}-personal-expand-small-right-list-li`}>
                                        <span style={{ color: '#0FBDA0', marginRight: '6px' }}>•</span>
                                        <div class={`${prefix}-personal-expand-small-right-list-li-info`}>
                                            <span>
                                                {langData.base.appframe.common.thisWeekCompletedTask}&nbsp;&nbsp;-
                                            </span>
                                            <span>&nbsp;&nbsp;{state.completeCount}</span>&nbsp;
                                            <span>
                                                {langData.base.appframe.common.tasks}
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </section>
                </div>
                {/* 展开部分 */}
                <section style={{ display: state.expand ? 'block' : 'none', height: '100%' }}>
                    <div class={`${prefix}-personal-container`}>
                        <div class={`${prefix}-personal-container-left`}>
                            <Upload {...uploadProps}>
                                <div class={`${prefix}-personal-container-left-userIcon`}>
                                    <img
                                        class={`${prefix}-personal-container-left-head`}
                                        src={state.avatarSrc}
                                        onError={onAvatarError}
                                        onLoad={onAvatarSuccess} />
                                </div>
                            </Upload>
                            <div class={`${prefix}-personal-container-left-name`}>{name}</div>
                        </div>
                        <div class={`${prefix}-personal-container-center`}>
                            <div class={`${prefix}-personal-container-center-content`}>
                                <span class={`${prefix}-personal-container-center-role`}>
                                    <span class={`${prefix}-personal-container-center-head`}>{langData.base.appframe.system.role}  </span>
                                    <span style={{ whiteSpace: 'pre-wrap' }}>{
                                        state.roleArray
                                          .filter(role => {
                                            return role.code !== 'admin'
                                          })
                                          .map(role => {
                                            return role.name
                                          })
                                          .join('，')
                                    }</span>
                                </span>
                                <span class={`${prefix}-personal-container-center-org`}>
                                    <span class={`${prefix}-personal-container-center-head`}>{langData.base.appframe.common.department}  </span>
                                    <span>{orgName}</span>
                                </span>
                            </div>
                        </div>

                        <div class={`${prefix}-personal-container-right`}>
                            <div class={`${prefix}-personal-container-right-box`}>
                                <span class={`${prefix}-personal-container-right-icon`}></span>
                                <div class={`${prefix}-personal-container-right-info`}>
                                    <p class={`${prefix}-personal-container-right-todo`}>{langData.base.appframe.common.toDO}</p>
                                    <div class={`${prefix}-personal-container-right-mode`}>{state.taskObj}</div>
                                    <span class={`${prefix}-personal-container-right-font`}>{langData.base.appframe.common.tasks}</span>
                                </div>
                                <div class={`${prefix}-personal-container-right-mask`}></div>
                            </div>
                        </div>

                        <div class={`${prefix}-personal-container-right`}>
                            <div class={`${prefix}-personal-container-right-box`}>
                                <span class={`${prefix}-personal-container-right-icon3`}></span>
                                <div class={`${prefix}-personal-container-right-info`}>
                                    <p class={`${prefix}-personal-container-right-todo`}>{langData.base.app.common.todayRemind}</p>
                                    <span class={`${prefix}-personal-container-right-mode`}>{state.remind}</span>
                                    <span class={`${prefix}-personal-container-right-font`}>{langData.base.appframe.common.tasks}</span>
                                </div>
                                <div class={`${prefix}-personal-container-right-mask`}></div>
                            </div>
                        </div>

                        <div class={`${prefix}-personal-container-right`}>
                            <div class={`${prefix}-personal-container-right-box`}>
                                <span class={`${prefix}-personal-container-right-icon2`}></span>
                                <div class={`${prefix}-personal-container-right-info`}>
                                    <p class={`${prefix}-personal-container-right-todo`}>
                                        {langData.base.app.common.thisWeekAverageProcess}
                                    </p>
                                    <div class={`${prefix}-personal-container-right-mode`}>
                                        {state.averageTime}
                                    </div>
                                    <span class={`${prefix}-personal-container-right-font`}>
                                        {langData.base.app.common.hours}
                                    </span>
                                </div>
                                <div class={`${prefix}-personal-container-right-mask`}></div>
                            </div>
                        </div>

                        <div class={`${prefix}-personal-container-right`}>
                            <div class={`${prefix}-personal-container-right-box`}>
                                <span class={`${prefix}-personal-container-right-icon`}></span>
                                <div class={`${prefix}-personal-container-right-info`}>
                                    <p class={`${prefix}-personal-container-right-todo`}>{langData.base.appframe.common.thisWeekCompletedTask}</p>
                                    <span class={`${prefix}-personal-container-right-mode`}>{state.completeCount}</span>
                                    <span class={`${prefix}-personal-container-right-font`}>{langData.base.appframe.common.tasks}</span>
                                </div>
                                <div class={`${prefix}-personal-container-right-mask`}></div>
                            </div>
                        </div>
                    </div>
                </section>
            </Spin>
        </div>
  )
}

</script>
<style lang='less'>
@import url('./style/index.less');
</style>
